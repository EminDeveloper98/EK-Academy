import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StudentService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    const now = new Date();

    const [upcomingLessons, completedLessons, cancelledLessons, favorites, notifications, totalLessons] =
      await Promise.all([
        this.prisma.lesson.findMany({
          where: { studentId: student.id, status: 'SCHEDULED', startTime: { gte: now } },
          take: 5,
          orderBy: { startTime: 'asc' },
          include: {
            teacher: {
              include: {
                user: { select: { firstName: true, lastName: true, avatar: true } },
              },
            },
          },
        }),
        this.prisma.lesson.count({ where: { studentId: student.id, status: 'COMPLETED' } }),
        this.prisma.lesson.count({ where: { studentId: student.id, status: 'CANCELLED' } }),
        this.prisma.favorite.findMany({
          where: { studentId: student.id },
          take: 5,
          include: {
            teacher: {
              include: {
                user: { select: { firstName: true, lastName: true, avatar: true } },
              },
            },
          },
        }),
        this.prisma.notification.findMany({
          where: { userId, isRead: false },
          take: 10,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.lesson.count({ where: { studentId: student.id } }),
      ]);

    return {
      profile: {
        id: student.id,
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        email: student.user.email,
        avatar: student.user.avatar,
      },
      stats: {
        totalLessons,
        completedLessons,
        cancelledLessons,
        upcomingCount: upcomingLessons.length,
        favoritesCount: favorites.length,
      },
      upcomingLessons: upcomingLessons.map((l) => ({
        id: l.id,
        title: l.title,
        startTime: l.startTime,
        endTime: l.endTime,
        status: l.status,
        teacher: {
          name: `${l.teacher.user.firstName} ${l.teacher.user.lastName}`,
          avatar: l.teacher.user.avatar,
          slug: l.teacher.slug,
        },
      })),
      favorites: favorites.map((f) => ({
        id: f.id,
        teacher: {
          id: f.teacher.id,
          slug: f.teacher.slug,
          name: `${f.teacher.user.firstName} ${f.teacher.user.lastName}`,
          avatar: f.teacher.user.avatar,
          rating: f.teacher.rating,
          hourlyRate: Number(f.teacher.hourlyRate),
        },
      })),
      notifications,
    };
  }

  async getLessons(userId: string, status?: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new NotFoundException('Student not found');

    const where: { studentId: string; status?: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' } = {
      studentId: student.id,
    };

    if (status && ['SCHEDULED', 'COMPLETED', 'CANCELLED'].includes(status)) {
      where.status = status as 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
    }

    return this.prisma.lesson.findMany({
      where,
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
}
