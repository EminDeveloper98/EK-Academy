import { BadRequestException } from '@nestjs/common';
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

  it('rejects reversed schedule intervals', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1' });

    await expect(
      service.updateSchedule('teacher-user-1', [
        { dayOfWeek: 1, startTime: '17:00', endTime: '09:00' },
      ]),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
