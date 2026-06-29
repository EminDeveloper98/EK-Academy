import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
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

    if (startTime < new Date()) {
      throw new BadRequestException('Cannot book lessons in the past');
    }

    const booking = await this.prisma.booking.create({
      data: {
        teacherId: dto.teacherId,
        studentId: student.id,
        startTime,
        endTime,
        message: dto.message,
        status: 'PENDING',
      },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: teacher.userId,
        type: 'LESSON',
        title: 'New booking request',
        message: `You have a new lesson request`,
        link: '/teacher/lessons',
      },
    });

    return booking;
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

  async updateStatus(bookingId: string, userId: string, status: 'CONFIRMED' | 'CANCELLED') {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) {
      throw new ForbiddenException('Only teachers can update booking status');
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { student: true },
    });

    if (!booking || booking.teacherId !== teacher.id) {
      throw new NotFoundException('Booking not found');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    if (status === 'CONFIRMED') {
      const lesson = await this.prisma.lesson.create({
        data: {
          teacherId: booking.teacherId,
          studentId: booking.studentId,
          startTime: booking.startTime,
          endTime: booking.endTime,
          price: teacher.hourlyRate,
          status: 'SCHEDULED',
        },
      });

      await this.prisma.booking.update({
        where: { id: bookingId },
        data: { lessonId: lesson.id },
      });
    }

    return updated;
  }
}
