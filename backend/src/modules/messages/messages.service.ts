import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getConversations(userId: string) {
    const participations = await this.prisma.conversationParticipant.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, firstName: true, lastName: true, avatar: true },
                },
              },
            },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
      orderBy: { conversation: { updatedAt: 'desc' } },
    });

    return participations.map((p) => {
      const otherParticipant = p.conversation.participants.find((part) => part.userId !== userId);
      return {
        id: p.conversation.id,
        participant: otherParticipant?.user,
        lastMessage: p.conversation.messages[0] || null,
        updatedAt: p.conversation.updatedAt,
      };
    });
  }

  async getMessages(conversationId: string, userId: string, limit = 50, skip = 0) {
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: { conversationId, userId },
    });

    if (!participant) {
      throw new ForbiddenException('Access denied');
    }

    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      skip,
      take: limit,
    });

    await this.prisma.message.updateMany({
      where: { conversationId, senderId: { not: userId }, isRead: false },
      data: { isRead: true },
    });

    return messages;
  }

  async sendMessage(senderId: string, recipientId: string, content: string) {
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      throw new BadRequestException('Message content cannot be empty');
    }
    if (trimmedContent.length > 5000) {
      throw new BadRequestException('Message content is too long');
    }
    if (senderId === recipientId) {
      throw new BadRequestException('You cannot send a message to yourself');
    }

    const recipientExists = await this.prisma.user.findFirst({
      where: { id: recipientId, isActive: true },
    });

    if (!recipientExists) {
      throw new NotFoundException('Recipient not found');
    }

    return this.prisma.$transaction(async (transaction) => {
      const pairKey = [senderId, recipientId].sort().join(':');
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${pairKey}))`;
      const existing = await this.findConversationInTransaction(transaction, senderId, recipientId);

      const conversation =
        existing ??
        (await transaction.conversation.create({
          data: {
            participants: {
              create: [{ userId: senderId }, { userId: recipientId }],
            },
          },
        }));

      const message = await transaction.message.create({
        data: { conversationId: conversation.id, senderId, content: trimmedContent },
        include: {
          sender: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
        },
      });

      await transaction.conversation.update({
        where: { id: conversation.id },
        data: { updatedAt: new Date() },
      });

      await transaction.notification.create({
        data: {
          userId: recipientId,
          type: 'MESSAGE',
          title: 'New message',
          message: trimmedContent.substring(0, 100),
          link: '/messages',
        },
      });

      return message;
    });
  }

  private async findConversation(userId1: string, userId2: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: {
          every: {
            userId: { in: [userId1, userId2] },
          },
        },
      },
      include: { participants: true },
    });

    return conversations.find((c) => c.participants.length === 2) || null;
  }

  private async findConversationInTransaction(
    transaction: Prisma.TransactionClient,
    userId1: string,
    userId2: string,
  ) {
    const conversations = await transaction.conversation.findMany({
      where: {
        participants: {
          every: {
            userId: { in: [userId1, userId2] },
          },
        },
      },
      include: { participants: true },
    });

    return (
      conversations.find(
        (conversation) =>
          conversation.participants.length === 2 &&
          conversation.participants.every(
            (participant) => participant.userId === userId1 || participant.userId === userId2,
          ),
      ) ?? null
    );
  }
}
