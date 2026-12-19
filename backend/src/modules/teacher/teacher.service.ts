import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { LessonStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateTeacherProfileDto } from './dto/update-teacher-profile.dto';
import { ScheduleIntervalDto } from './dto/update-teacher-schedule.dto';

@Injectable()
export class TeacherDashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: {
        id: true,
        slug: true,
        isApproved: true,
        rating: true,
        reviewCount: true,
        user: { select: { firstName: true, lastName: true, avatar: true } },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found');
    }

    const now = new Date();

    const [upcomingLessons, completedLessons, lessonCount, pendingBookings, students, reviews] =
      await Promise.all([
        this.prisma.lesson.findMany({
          where: { teacherId: teacher.id, status: 'SCHEDULED', startTime: { gte: now } },
          take: 5,
          orderBy: { startTime: 'asc' },
          include: {
            student: {
              include: {
                user: { select: { firstName: true, lastName: true, avatar: true } },
              },
            },
          },
        }),
        this.prisma.lesson.count({ where: { teacherId: teacher.id, status: 'COMPLETED' } }),
        this.prisma.lesson.count({
          where: { teacherId: teacher.id, status: { not: LessonStatus.CANCELLED } },
        }),
        this.prisma.booking.count({ where: { teacherId: teacher.id, status: 'PENDING' } }),
        this.prisma.lesson.findMany({
          where: {
            teacherId: teacher.id,
            status: { in: [LessonStatus.SCHEDULED, LessonStatus.COMPLETED] },
          },
          distinct: ['studentId'],
          select: { studentId: true },
        }),
        this.prisma.review.findMany({
          where: { teacherId: teacher.id, isVisible: true },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            student: {
              include: {
                user: { select: { firstName: true, lastName: true, avatar: true } },
              },
            },
          },
        }),
      ]);

    return {
      profile: {
        id: teacher.id,
        slug: teacher.slug,
        firstName: teacher.user.firstName,
        lastName: teacher.user.lastName,
        avatar: teacher.user.avatar,
        isApproved: teacher.isApproved,
      },
      stats: {
        studentCount: students.length,
        lessonCount,
        rating: teacher.rating,
        reviewCount: teacher.reviewCount,
        completedLessons,
        pendingBookings,
      },
      upcomingLessons,
      recentReviews: reviews,
    };
  }

  async getSchedule(userId: string) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    return this.prisma.schedule.findMany({
      where: { teacherId: teacher.id },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async getProfile(userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: {
        id: true,
        slug: true,
        headline: true,
        bio: true,
        videoUrl: true,
        hourlyRate: true,
        rating: true,
        reviewCount: true,
        isApproved: true,
        user: { select: { firstName: true, lastName: true, avatar: true } },
      },
    });

    if (!teacher) throw new NotFoundException('Teacher not found');
    return { ...teacher, hourlyRate: Number(teacher.hourlyRate) };
  }

  async updateSchedule(userId: string, schedules: ScheduleIntervalDto[]) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    this.validateSchedule(schedules);

    await this.prisma.$transaction(async (transaction) => {
      await transaction.schedule.deleteMany({ where: { teacherId: teacher.id } });
      if (schedules.length > 0) {
        await transaction.schedule.createMany({
          data: schedules.map((schedule) => ({
            teacherId: teacher.id,
            dayOfWeek: schedule.dayOfWeek,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
          })),
        });
      }
    });

    return this.getSchedule(userId);
  }

  async updateProfile(userId: string, data: UpdateTeacherProfileDto) {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one profile field must be provided');
    }

    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    await this.prisma.teacher.update({
      where: { id: teacher.id },
      data,
    });
    return this.getProfile(userId);
  }

  private validateSchedule(schedules: ScheduleIntervalDto[]) {
    const scheduleByDay = new Map<number, ScheduleIntervalDto[]>();
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    for (const schedule of schedules) {
      if (
        !Number.isInteger(schedule.dayOfWeek) ||
        schedule.dayOfWeek < 0 ||
        schedule.dayOfWeek > 6 ||
        !timePattern.test(schedule.startTime) ||
        !timePattern.test(schedule.endTime) ||
        schedule.startTime >= schedule.endTime
      ) {
        throw new BadRequestException('Schedule intervals must have valid day and time values');
      }

      const intervals = scheduleByDay.get(schedule.dayOfWeek) ?? [];
      intervals.push(schedule);
      scheduleByDay.set(schedule.dayOfWeek, intervals);
    }

    for (const intervals of scheduleByDay.values()) {
      intervals.sort((left, right) => left.startTime.localeCompare(right.startTime));
      for (let index = 1; index < intervals.length; index += 1) {
        if (intervals[index].startTime < intervals[index - 1].endTime) {
          throw new BadRequestException('Schedule intervals cannot overlap');
        }
      }
    }
  }
}
