import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TeacherDashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found');
    }

    const now = new Date();

    const [upcomingLessons, completedLessons, pendingBookings, students, reviews] =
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
        this.prisma.booking.count({ where: { teacherId: teacher.id, status: 'PENDING' } }),
        this.prisma.lesson.findMany({
          where: { teacherId: teacher.id },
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

    const completedWithPrice = await this.prisma.lesson.aggregate({
      where: { teacherId: teacher.id, status: 'COMPLETED' },
      _sum: { price: true },
    });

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
        lessonCount: teacher.lessonCount,
        rating: teacher.rating,
        reviewCount: teacher.reviewCount,
        completedLessons,
        pendingBookings,
        totalEarnings: Number(completedWithPrice._sum.price || 0),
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

  async updateSchedule(
    userId: string,
    schedules: { dayOfWeek: number; startTime: string; endTime: string }[],
  ) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    await this.prisma.schedule.deleteMany({ where: { teacherId: teacher.id } });

    await this.prisma.schedule.createMany({
      data: schedules.map((s) => ({
        teacherId: teacher.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    });

    return this.getSchedule(userId);
  }

  async updateProfile(
    userId: string,
    data: {
      headline?: string;
      bio?: string;
      videoUrl?: string;
      hourlyRate?: number;
    },
  ) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    return this.prisma.teacher.update({
      where: { id: teacher.id },
      data,
    });
  }
}
