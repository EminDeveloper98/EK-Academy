import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const [
      totalUsers,
      totalTeachers,
      totalStudents,
      totalLessons,
      totalBookings,
      totalReviews,
      pendingTeachers,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.teacher.count(),
      this.prisma.student.count(),
      this.prisma.lesson.count(),
      this.prisma.booking.count(),
      this.prisma.review.count(),
      this.prisma.teacher.count({ where: { isApproved: false } }),
    ]);

    const recentUsers = await this.prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return {
      stats: {
        totalUsers,
        totalTeachers,
        totalStudents,
        totalLessons,
        totalBookings,
        totalReviews,
        pendingTeachers,
      },
      recentUsers,
    };
  }

  async getUsers(search?: string, role?: string) {
    const where: {
      OR?: { email?: { contains: string; mode: 'insensitive' }; firstName?: { contains: string; mode: 'insensitive' }; lastName?: { contains: string; mode: 'insensitive' } }[];
      role?: 'STUDENT' | 'TEACHER' | 'ADMIN';
    } = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role && ['STUDENT', 'TEACHER', 'ADMIN'].includes(role)) {
      where.role = role as 'STUDENT' | 'TEACHER' | 'ADMIN';
    }

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUser(userId: string, data: { isActive?: boolean; role?: 'STUDENT' | 'TEACHER' | 'ADMIN' }) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });
  }

  async deleteUser(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    return { message: 'User deleted' };
  }

  async getTeachers(approved?: boolean) {
    const where = approved !== undefined ? { isApproved: approved } : {};

    return this.prisma.teacher.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
            isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approveTeacher(teacherId: string) {
    return this.prisma.teacher.update({
      where: { id: teacherId },
      data: { isApproved: true },
    });
  }

  async getReviews() {
    return this.prisma.review.findMany({
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        student: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleReviewVisibility(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) return null;

    return this.prisma.review.update({
      where: { id: reviewId },
      data: { isVisible: !review.isVisible },
    });
  }
}
