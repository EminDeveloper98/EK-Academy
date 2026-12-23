import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { LessonStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) {
      throw new ForbiddenException('Only students can leave reviews');
    }

    return this.prisma.$transaction(async (transaction) => {
      const teacher = await transaction.teacher.findUnique({ where: { id: dto.teacherId } });
      if (!teacher) throw new NotFoundException('Teacher not found');

      if (dto.lessonId) {
        const lesson = await transaction.lesson.findUnique({ where: { id: dto.lessonId } });
        if (!lesson) throw new NotFoundException('Lesson not found');
        if (lesson.studentId !== student.id || lesson.teacherId !== dto.teacherId) {
          throw new ForbiddenException('Lesson does not belong to this student and teacher');
        }
        if (lesson.status !== LessonStatus.COMPLETED) {
          throw new BadRequestException('Only completed lessons can be reviewed');
        }

        const existing = await transaction.review.findUnique({ where: { lessonId: dto.lessonId } });
        if (existing) throw new ConflictException('A review already exists for this lesson');
      }

      const review = await transaction.review.create({
        data: {
          teacherId: dto.teacherId,
          studentId: student.id,
          rating: dto.rating,
          comment: dto.comment,
          lessonId: dto.lessonId,
        },
      });

      await this.updateTeacherRatingInTransaction(transaction, dto.teacherId);
      return review;
    });
  }

  async findByStudent(userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) return [];

    return this.prisma.review.findMany({
      where: { studentId: student.id },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(reviewId: string, userId: string, dto: UpdateReviewDto) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException('Only students can update reviews');

    return this.prisma.$transaction(async (transaction) => {
      const review = await transaction.review.findUnique({ where: { id: reviewId } });
      if (!review || review.studentId !== student.id) {
        throw new NotFoundException('Review not found');
      }

      const updated = await transaction.review.update({
        where: { id: reviewId },
        data: dto,
      });

      await this.updateTeacherRatingInTransaction(transaction, review.teacherId);
      return updated;
    });
  }

  async delete(reviewId: string, userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException('Only students can delete reviews');

    return this.prisma.$transaction(async (transaction) => {
      const review = await transaction.review.findUnique({ where: { id: reviewId } });
      if (!review || review.studentId !== student.id) {
        throw new NotFoundException('Review not found');
      }

      await transaction.review.delete({ where: { id: reviewId } });
      await this.updateTeacherRatingInTransaction(transaction, review.teacherId);
      return { message: 'Review deleted' };
    });
  }

  async getFeatured(limit = 6) {
    return this.prisma.review.findMany({
      where: { isVisible: true, comment: { not: null } },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });
  }

  private async updateTeacherRatingInTransaction(
    transaction: Prisma.TransactionClient,
    teacherId: string,
  ) {
    const stats = await transaction.review.aggregate({
      where: { teacherId, isVisible: true },
      _avg: { rating: true },
      _count: true,
    });

    await transaction.teacher.update({
      where: { id: teacherId },
      data: {
        rating: stats._avg.rating || 0,
        reviewCount: stats._count,
      },
    });
  }
}
