import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { MessagesService } from './messages.service';

describe('MessagesService', () => {
  const transaction = {
    $executeRaw: vi.fn().mockResolvedValue(1),
    $queryRaw: vi.fn().mockResolvedValue([]),
    conversation: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    message: { create: vi.fn() },
    notification: { create: vi.fn() },
  };

  const prisma = {
    conversationParticipant: { findFirst: vi.fn(), findMany: vi.fn() },
    message: { findMany: vi.fn(), updateMany: vi.fn() },
    user: { findFirst: vi.fn() },
    $transaction: vi.fn(async (callback: (tx: typeof transaction) => Promise<unknown>) =>
      callback(transaction),
    ),
  };

  const service = new MessagesService(prisma as unknown as PrismaService);

  it('rejects self-messages', async () => {
    await expect(service.sendMessage('user-1', 'user-1', 'Hello')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects nonexistent recipients', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    await expect(service.sendMessage('user-1', 'missing-user', 'Hello')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects empty message content', async () => {
    await expect(service.sendMessage('user-1', 'user-2', '   ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('enforces conversation membership for message reads', async () => {
    prisma.conversationParticipant.findFirst.mockResolvedValue(null);
    await expect(service.getMessages('conversation-1', 'user-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('paginates messages for a conversation member', async () => {
    prisma.conversationParticipant.findFirst.mockResolvedValue({ id: 'participant-1' });
    prisma.message.findMany.mockResolvedValue([{ id: 'message-1' }]);

    const result = await service.getMessages('conversation-1', 'user-1', 25, 10);

    expect(result).toEqual([{ id: 'message-1' }]);
    expect(prisma.message.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 25, skip: 10 }),
    );
  });

  it('creates a message in a transaction and updates the conversation', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 'user-2', isActive: true });
    transaction.conversation.findMany.mockResolvedValue([
      {
        id: 'conversation-1',
        participants: [{ userId: 'user-1' }, { userId: 'user-2' }],
      },
    ]);
    transaction.message.create.mockResolvedValue({ id: 'message-1', content: 'Hello' });
    transaction.conversation.update.mockResolvedValue({ id: 'conversation-1' });
    transaction.notification.create.mockResolvedValue({ id: 'notification-1' });

    const result = await service.sendMessage('user-1', 'user-2', ' Hello ');

    expect(result).toMatchObject({ id: 'message-1' });
    expect(transaction.message.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ content: 'Hello' }),
      }),
    );
    expect(transaction.conversation.update).toHaveBeenCalledOnce();
  });
});
