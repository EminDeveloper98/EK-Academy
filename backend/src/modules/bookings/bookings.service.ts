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

    if (startTime >= endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    if (startTime <= new Date()) {
      throw new BadRequestException('Cannot book lessons in the past');
    }

    return this.prisma.$transaction(async (transaction) => {
      await this.lockTeacherSchedule(transaction, dto.teacherId);
      await this.assertNoConflict(transaction, dto.teacherId, startTime, endTime);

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

      if (
        status === 'CONFIRMED' &&
        (booking.status !== BookingStatus.PENDING || booking.lessonId !== null)
      ) {
        throw new ConflictException('Only pending bookings can be changed');
      }

      if (status === 'CONFIRMED') {
        await this.assertNoConflict(
          transaction,
          teacher.id,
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

  private async lockTeacherSchedule(transaction: Prisma.TransactionClient, teacherId: string) {
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${teacherId}))`;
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
