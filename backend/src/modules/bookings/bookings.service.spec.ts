import { ConflictException } from '@nestjs/common';
import { BookingStatus, LessonStatus } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingsService } from './bookings.service';

const createTransaction = () => ({
  $executeRaw: vi.fn().mockResolvedValue(1),
  booking: {
    create: vi.fn(),
    findFirst: vi.fn().mockResolvedValue(null),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  lesson: {
    create: vi.fn(),
    findFirst: vi.fn().mockResolvedValue(null),
    updateMany: vi.fn(),
  },
  notification: {
    create: vi.fn().mockResolvedValue({ id: 'notification-1' }),
  },
});

describe('BookingsService', () => {
  const transaction = createTransaction();
  const prisma = {
    student: { findUnique: vi.fn() },
    teacher: { findUnique: vi.fn() },
    booking: { findMany: vi.fn() },
    $transaction: vi.fn(async (callback: (tx: typeof transaction) => Promise<unknown>) =>
      callback(transaction),
    ),
  };
  const service = new BookingsService(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.clearAllMocks();
    transaction.booking.findFirst.mockResolvedValue(null);
    transaction.lesson.findFirst.mockResolvedValue(null);
    transaction.notification.create.mockResolvedValue({ id: 'notification-1' });
    prisma.$transaction.mockImplementation(async (callback) => callback(transaction));
  });

  it('rejects a booking when the teacher already has an overlapping pending booking', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    prisma.teacher.findUnique.mockResolvedValue({
      id: 'teacher-1',
      userId: 'teacher-user-1',
      isApproved: true,
    });
    transaction.booking.findFirst.mockResolvedValue({ id: 'existing-booking' });

    await expect(
      service.create('student-user-1', {
        teacherId: 'teacher-1',
        startTime: '2099-01-01T10:00:00.000Z',
        endTime: '2099-01-01T11:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(transaction.booking.create).not.toHaveBeenCalled();
    expect(transaction.$executeRaw).toHaveBeenCalledOnce();
  });

  it('creates a booking and notification within one locked transaction', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: 'student-1' });
    prisma.teacher.findUnique.mockResolvedValue({
      id: 'teacher-1',
      userId: 'teacher-user-1',
      isApproved: true,
    });
    transaction.booking.create.mockResolvedValue({ id: 'booking-1' });

    const result = await service.create('student-user-1', {
      teacherId: 'teacher-1',
      startTime: '2099-01-01T10:00:00.000Z',
      endTime: '2099-01-01T11:00:00.000Z',
    });

    expect(result).toEqual({ id: 'booking-1' });
    expect(transaction.booking.create).toHaveBeenCalledOnce();
    expect(transaction.notification.create).toHaveBeenCalledOnce();
  });

  it('creates the lesson and confirms the booking atomically', async () => {
    prisma.teacher.findUnique.mockResolvedValue({
      id: 'teacher-1',
      hourlyRate: 35,
    });
    transaction.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      teacherId: 'teacher-1',
      studentId: 'student-1',
      startTime: new Date('2099-01-01T10:00:00.000Z'),
      endTime: new Date('2099-01-01T11:00:00.000Z'),
      status: BookingStatus.PENDING,
      lessonId: null,
    });
    transaction.lesson.create.mockResolvedValue({ id: 'lesson-1' });
    transaction.booking.update.mockResolvedValue({
      id: 'booking-1',
      status: BookingStatus.CONFIRMED,
      lessonId: 'lesson-1',
    });

    const result = await service.updateStatus('booking-1', 'teacher-user-1', 'CONFIRMED');

    expect(result).toMatchObject({ status: BookingStatus.CONFIRMED, lessonId: 'lesson-1' });
    expect(transaction.lesson.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: LessonStatus.SCHEDULED }),
      }),
    );
    expect(transaction.booking.update).toHaveBeenCalledOnce();
  });

  it('cancels the booking and its linked scheduled lesson together', async () => {
    prisma.teacher.findUnique.mockResolvedValue({ id: 'teacher-1', hourlyRate: 35 });
    transaction.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      teacherId: 'teacher-1',
      studentId: 'student-1',
      startTime: new Date('2099-01-01T10:00:00.000Z'),
      endTime: new Date('2099-01-01T11:00:00.000Z'),
      status: BookingStatus.CONFIRMED,
      lessonId: 'lesson-1',
      lesson: { id: 'lesson-1', status: LessonStatus.SCHEDULED },
    });
    transaction.booking.update.mockResolvedValue({
      id: 'booking-1',
      status: BookingStatus.CANCELLED,
    });

    await service.updateStatus('booking-1', 'teacher-user-1', 'CANCELLED');

    expect(transaction.lesson.updateMany).toHaveBeenCalledWith({
      where: { id: 'lesson-1', status: LessonStatus.SCHEDULED },
      data: { status: LessonStatus.CANCELLED },
    });
    expect(transaction.booking.update).toHaveBeenCalledOnce();
  });
});
