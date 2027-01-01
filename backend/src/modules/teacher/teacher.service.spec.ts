import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { LessonStatus } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { TeacherDashboardService } from './teacher.service';

describe('TeacherDashboardService', () => {
  const transaction = {
    schedule: {
      deleteMany: vi.fn().mockResolvedValue({ count: 2 }),
      createMany: vi.fn().mockResolvedValue({ count: 2 }),
    },
  };

  const prisma = {
    teacher: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    schedule: {
      findMany: vi.fn().mockResolvedValue([]),
    },
    lesson: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(async (callback: (tx: typeof transaction) => Promise<unknown>) =>
      callback(transaction),
    ),
  };

  const service = new TeacherDashboardService(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('replaces schedule atomically', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });

    await service.updateSchedule('teacher-user-1', [
      { dayOfWeek: 1, startTime: '09:00', endTime: '12:00' },
      { dayOfWeek: 1, startTime: '13:00', endTime: '17:00' },
    ]);

    expect(prisma.$transaction).toHaveBeenCalledOnce();
    expect(transaction.schedule.deleteMany).toHaveBeenCalledWith({
      where: { teacherId: 'teacher-1' },
    });
    expect(transaction.schedule.createMany).toHaveBeenCalledOnce();
  });

  it('rejects overlapping schedule intervals', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });

    await expect(
      service.updateSchedule('teacher-user-1', [
        { dayOfWeek: 1, startTime: '09:00', endTime: '13:00' },
        { dayOfWeek: 1, startTime: '12:30', endTime: '17:00' },
      ]),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns only lessons owned by the authenticated teacher', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    prisma.lesson.findMany.mockResolvedValue([{ id: 'lesson-1', teacherId: 'teacher-1' }]);

    const result = await service.getLessons('teacher-user-1');

    expect(result).toEqual([{ id: 'lesson-1', teacherId: 'teacher-1' }]);
    expect(prisma.lesson.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { teacherId: 'teacher-1' } }),
    );
  });

  it('rejects lesson status changes for another teacher', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      teacherId: 'teacher-2',
      status: LessonStatus.SCHEDULED,
      endTime: new Date('2020-01-01T00:00:00.000Z'),
    });

    await expect(
      service.updateLessonStatus('teacher-user-1', 'lesson-1', LessonStatus.COMPLETED),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects changing a terminal lesson status', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      teacherId: 'teacher-1',
      status: LessonStatus.COMPLETED,
      endTime: new Date('2020-01-01T00:00:00.000Z'),
    });

    await expect(
      service.updateLessonStatus('teacher-user-1', 'lesson-1', LessonStatus.CANCELLED),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('completes a scheduled lesson owned by the teacher', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      teacherId: 'teacher-1',
      status: LessonStatus.SCHEDULED,
      endTime: new Date('2020-01-01T00:00:00.000Z'),
    });
    prisma.lesson.update.mockResolvedValue({ id: 'lesson-1', status: LessonStatus.COMPLETED });

    const result = await service.updateLessonStatus(
      'teacher-user-1',
      'lesson-1',
      LessonStatus.COMPLETED,
    );

    expect(result).toEqual({ id: 'lesson-1', status: LessonStatus.COMPLETED });
  });

  it('rejects reversed schedule intervals', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });

    await expect(
      service.updateSchedule('teacher-user-1', [
        { dayOfWeek: 1, startTime: '17:00', endTime: '09:00' },
      ]),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
