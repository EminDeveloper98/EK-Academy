import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { BookingStatus, LessonStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) {
      throw new ForbiddenException('Only students can create bookings');
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { id: dto.teacherId },
    });

    if (!teacher || !teacher.isApproved) {
      throw new NotFoundException('Teacher not found');
    }

    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new BadRequestException('Invalid booking date or time');
    }

    if (startTime >= endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    if (startTime <= new Date()) {
      throw new BadRequestException('Cannot book lessons in the past');
    }

    return this.prisma.$transaction(async (transaction) => {
      await this.lockBookingParticipants(transaction, dto.teacherId, student.id);
      await this.assertTeacherSchedule(transaction, teacher, startTime, endTime);
      await this.assertNoConflict(transaction, dto.teacherId, startTime, endTime);
      await this.assertStudentNoConflict(transaction, student.id, startTime, endTime);

      const booking = await transaction.booking.create({
        data: {
          teacherId: dto.teacherId,
          studentId: student.id,
          startTime,
          endTime,
          message: dto.message,
          status: BookingStatus.PENDING,
        },
        include: {
          teacher: {
            include: {
              user: { select: { firstName: true, lastName: true, avatar: true } },
            },
          },
        },
      });

      await transaction.notification.create({
        data: {
          userId: teacher.userId,
          type: 'LESSON',
          title: 'New booking request',
          message: 'You have a new lesson request',
          link: '/teacher/lessons',
        },
      });

      return booking;
    });
  }

  async findByUser(userId: string, role: Role) {
    if (role === Role.STUDENT) {
      const student = await this.prisma.student.findUnique({ where: { userId } });
      if (!student) return [];

      return this.prisma.booking.findMany({
        where: { studentId: student.id },
        include: {
          teacher: {
            include: {
              user: { select: { firstName: true, lastName: true, avatar: true } },
            },
          },
        },
        orderBy: { startTime: 'desc' },
      });
    }

    if (role === Role.TEACHER) {
      const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
      if (!teacher) return [];

      return this.prisma.booking.findMany({
        where: { teacherId: teacher.id },
        include: {
          student: {
            include: {
              user: { select: { firstName: true, lastName: true, avatar: true } },
            },
          },
        },
        orderBy: { startTime: 'desc' },
      });
    }

    return [];
  }

  async updateStatus(
    bookingId: string,
    userId: string,
    status: 'CONFIRMED' | 'CANCELLED' | 'REJECTED',
  ) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) {
      throw new ForbiddenException('Only teachers can update booking status');
    }

    return this.prisma.$transaction(async (transaction) => {
      await this.lockTeacherSchedule(transaction, teacher.id);
      const booking = await transaction.booking.findUnique({
        where: { id: bookingId },
        include: { lesson: true },
      });

      if (!booking || booking.teacherId !== teacher.id) {
        throw new NotFoundException('Booking not found');
      }

      await this.lockBookingParticipants(transaction, teacher.id, booking.studentId);

      if (
        status === 'CONFIRMED' &&
        (booking.status !== BookingStatus.PENDING || booking.lessonId !== null)
      ) {
        throw new ConflictException('Only pending bookings can be changed');
      }

      if (status === 'CONFIRMED') {
        await this.assertTeacherSchedule(transaction, teacher, booking.startTime, booking.endTime);
        await this.assertNoConflict(
          transaction,
          teacher.id,
          booking.startTime,
          booking.endTime,
          booking.id,
        );
        await this.assertStudentNoConflict(
          transaction,
          booking.studentId,
          booking.startTime,
          booking.endTime,
          booking.id,
        );

        const lesson = await transaction.lesson.create({
          data: {
            teacherId: booking.teacherId,
            studentId: booking.studentId,
            startTime: booking.startTime,
            endTime: booking.endTime,
            price: teacher.hourlyRate,
            status: LessonStatus.SCHEDULED,
          },
        });

        return transaction.booking.update({
          where: { id: bookingId, status: BookingStatus.PENDING },
          data: { status: BookingStatus.CONFIRMED, lessonId: lesson.id },
          include: { lesson: true },
        });
      }

      if (status === 'REJECTED') {
        if (booking.status !== BookingStatus.PENDING) {
          throw new ConflictException('Only pending bookings can be rejected');
        }
        return transaction.booking.update({
          where: { id: bookingId, status: BookingStatus.PENDING },
          data: { status: BookingStatus.REJECTED },
        });
      }

      if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.CONFIRMED) {
        throw new ConflictException('Only pending or confirmed bookings can be cancelled');
      }

      if (booking.lessonId) {
        await transaction.lesson.updateMany({
          where: { id: booking.lessonId, status: LessonStatus.SCHEDULED },
          data: { status: LessonStatus.CANCELLED },
        });
      }

      return transaction.booking.update({
        where: {
          id: bookingId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        },
        data: { status: BookingStatus.CANCELLED },
        include: { lesson: true },
      });
    });
  }

  async cancel(bookingId: string, userId: string, role: Role) {
    if (role === Role.TEACHER) {
      return this.updateStatus(bookingId, userId, 'CANCELLED');
    }

    if (role !== Role.STUDENT) {
      throw new ForbiddenException('Only students or teachers can cancel bookings');
    }

    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) {
      throw new ForbiddenException('Only students can cancel student bookings');
    }

    return this.prisma.$transaction(async (transaction) => {
      const booking = await transaction.booking.findUnique({
        where: { id: bookingId },
        include: { lesson: true },
      });

      if (!booking || booking.studentId !== student.id) {
        throw new NotFoundException('Booking not found');
      }
      if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.CONFIRMED) {
        throw new ConflictException('Only pending or confirmed bookings can be cancelled');
      }

      await this.lockBookingParticipants(transaction, booking.teacherId, booking.studentId);

      if (booking.lessonId) {
        await transaction.lesson.updateMany({
          where: { id: booking.lessonId, status: LessonStatus.SCHEDULED },
          data: { status: LessonStatus.CANCELLED },
        });
      }

      return transaction.booking.update({
        where: {
          id: bookingId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        },
        data: { status: BookingStatus.CANCELLED },
        include: { lesson: true },
      });
    });
  }

  private async lockTeacherSchedule(transaction: Prisma.TransactionClient, teacherId: string) {
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${teacherId}))`;
  }

  private async lockBookingParticipants(
    transaction: Prisma.TransactionClient,
    teacherId: string,
    studentId: string,
  ) {
    const firstKey = `teacher:${teacherId}`;
    const secondKey = `student:${studentId}`;
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${firstKey}))`;
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${secondKey}))`;
  }

  private async assertTeacherSchedule(
    transaction: Prisma.TransactionClient,
    teacher: { id: string; timezone: string },
    startTime: Date,
    endTime: Date,
  ) {
    const startLocal = this.getLocalScheduleParts(startTime, teacher.timezone);
    const endLocal = this.getLocalScheduleParts(endTime, teacher.timezone);

    if (startLocal.dayOfWeek !== endLocal.dayOfWeek) {
      throw new ConflictException('The booking must fit within one teacher-local schedule day');
    }

    const schedule = await transaction.schedule.findMany({
      where: {
        teacherId: teacher.id,
        dayOfWeek: startLocal.dayOfWeek,
        isActive: true,
        startTime: { lte: startLocal.time },
        endTime: { gte: endLocal.time },
      },
      select: { id: true },
    });

    if (schedule.length === 0) {
      throw new ConflictException('The teacher is not available at this time');
    }
  }

  private getLocalScheduleParts(date: Date, timezone: string) {
    let formatter: Intl.DateTimeFormat;
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
    } catch {
      throw new ConflictException('The teacher timezone is invalid');
    }
    const parts = formatter.formatToParts(date);
    const weekday = parts.find((part) => part.type === 'weekday')?.value ?? '';
    const hour = parts.find((part) => part.type === 'hour')?.value ?? '00';
    const minute = parts.find((part) => part.type === 'minute')?.value ?? '00';
    const dayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };

    return { dayOfWeek: dayMap[weekday] ?? -1, time: `${hour}:${minute}` };
  }

  private async assertStudentNoConflict(
    transaction: Prisma.TransactionClient,
    studentId: string,
    startTime: Date,
    endTime: Date,
    excludedBookingId?: string,
  ) {
    const [conflictingBooking, conflictingLesson] = await Promise.all([
      transaction.booking.findFirst({
        where: {
          studentId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
          ...(excludedBookingId ? { id: { not: excludedBookingId } } : {}),
        },
        select: { id: true },
      }),
      transaction.lesson.findFirst({
        where: {
          studentId,
          status: LessonStatus.SCHEDULED,
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        select: { id: true },
      }),
    ]);

    if (conflictingBooking || conflictingLesson) {
      throw new ConflictException('The student already has a lesson or booking at this time');
    }
  }

  private async assertNoConflict(
    transaction: Prisma.TransactionClient,
    teacherId: string,
    startTime: Date,
    endTime: Date,
    excludedBookingId?: string,
  ) {
    const [conflictingBooking, conflictingLesson] = await Promise.all([
      transaction.booking.findFirst({
        where: {
          teacherId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
          ...(excludedBookingId ? { id: { not: excludedBookingId } } : {}),
        },
        select: { id: true },
      }),
      transaction.lesson.findFirst({
        where: {
          teacherId,
          status: LessonStatus.SCHEDULED,
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        select: { id: true },
      }),
    ]);

    if (conflictingBooking || conflictingLesson) {
      throw new ConflictException('The teacher is already booked for this time');
    }
  }
}
