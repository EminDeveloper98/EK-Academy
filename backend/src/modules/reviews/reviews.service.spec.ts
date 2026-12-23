import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { LessonStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  const transaction = {
    teacher: { findUnique: vi.fn(), update: vi.fn() },
    lesson: { findUnique: vi.fn() },
    review: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      aggregate: vi.fn(),
    },
  };

  const prisma = {
    student: { findUnique: vi.fn() },
    review: { findMany: vi.fn(), aggregate: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
    teacher: { update: vi.fn() },
    $transaction: vi.fn(async (callback: (tx: typeof transaction) => Promise<unknown>) =>
      callback(transaction),
    ),
  };

  const service = new ReviewsService(prisma as unknown as PrismaService);

  it('rejects a review for a lesson that is not completed', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    transaction.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    transaction.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      studentId: 'student-1',
      teacherId: 'teacher-1',
      status: LessonStatus.SCHEDULED,
    });

    await expect(
      service.create('student-user-1', {
        teacherId: 'teacher-1',
        lessonId: 'lesson-1',
        rating: 5,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a review for another student lesson', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    transaction.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    transaction.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      studentId: 'student-2',
      teacherId: 'teacher-1',
      status: LessonStatus.COMPLETED,
    });

    await expect(
      service.create('student-user-1', {
        teacherId: 'teacher-1',
        lessonId: 'lesson-1',
        rating: 5,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects duplicate reviews for the same lesson', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    transaction.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    transaction.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      studentId: 'student-1',
      teacherId: 'teacher-1',
      status: LessonStatus.COMPLETED,
    });
    transaction.review.findUnique.mockResolvedValue({ id: 'existing-review' });

    await expect(
      service.create('student-user-1', {
        teacherId: 'teacher-1',
        lessonId: 'lesson-1',
        rating: 5,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('creates an eligible lesson review and recalculates its teacher rating transactionally', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    transaction.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    transaction.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      studentId: 'student-1',
      teacherId: 'teacher-1',
      status: LessonStatus.COMPLETED,
    });
    transaction.review.findUnique.mockResolvedValue(null);
    transaction.review.create.mockResolvedValue({ id: 'review-1', rating: 5 });
    transaction.review.aggregate.mockResolvedValue({ _avg: { rating: 5 }, _count: 1 });

    const review = await service.create('student-user-1', {
      teacherId: 'teacher-1',
      lessonId: 'lesson-1',
      rating: 5,
      comment: 'Excellent lesson',
    });

    expect(review).toMatchObject({ id: 'review-1', rating: 5 });
    expect(transaction.teacher.update).toHaveBeenCalledWith({
      where: { id: 'teacher-1' },
      data: { rating: 5, reviewCount: 1 },
    });
  });
});
