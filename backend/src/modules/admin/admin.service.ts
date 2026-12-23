import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { GetAdminTeachersDto, GetAdminUsersDto, UpdateAdminUserDto } from './dto/admin.dto';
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

  async getUsers(dto: GetAdminUsersDto) {
    const search = dto.search;
    const role = dto.role;
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;
    const where: {
      OR?: {
        email?: { contains: string; mode: 'insensitive' };
        firstName?: { contains: string; mode: 'insensitive' };
        lastName?: { contains: string; mode: 'insensitive' };
      }[];
      role?: Role;
      isActive?: boolean;
    } = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role) where.role = role;
    if (dto.isActive !== undefined) where.isActive = dto.isActive;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateUser(userId: string, data: UpdateAdminUserDto, actorId: string) {
    if (!data.isActive && data.isActive !== false && !data.role) {
      throw new BadRequestException('At least one update field is required');
    }

    if (userId === actorId) {
      if (data.role && data.role !== Role.ADMIN) {
        throw new BadRequestException('Administrators cannot demote themselves');
      }
      if (data.isActive === false) {
        throw new BadRequestException('Administrators cannot deactivate themselves');
      }
    }

    const target = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new NotFoundException('User not found');

    if (target.role === Role.ADMIN && data.role && data.role !== Role.ADMIN) {
      const activeAdmins = await this.prisma.user.count({
        where: { role: Role.ADMIN, isActive: true },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException('The final active administrator cannot be demoted');
      }
    }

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

  async deleteUser(userId: string, actorId: string) {
    if (userId === actorId) {
      throw new BadRequestException('Administrators cannot deactivate themselves');
    }

    const target = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new NotFoundException('User not found');

    if (target.role === Role.ADMIN) {
      const activeAdmins = await this.prisma.user.count({
        where: { role: Role.ADMIN, isActive: true },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException('The final active administrator cannot be deactivated');
      }
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false, refreshToken: null },
    });
    return { message: 'User deactivated' };
  }

  async getTeachers(dto: GetAdminTeachersDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;
    const where = dto.approved !== undefined ? { isApproved: dto.approved } : {};

    const [teachers, total] = await Promise.all([
      this.prisma.teacher.findMany({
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.teacher.count({ where }),
    ]);

    return {
      teachers,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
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
    return this.prisma.$transaction(async (transaction) => {
      const review = await transaction.review.findUnique({ where: { id: reviewId } });
      if (!review) throw new NotFoundException('Review not found');

      const updated = await transaction.review.update({
        where: { id: reviewId },
        data: { isVisible: !review.isVisible },
      });

      const stats = await transaction.review.aggregate({
        where: { teacherId: review.teacherId, isVisible: true },
        _avg: { rating: true },
        _count: true,
      });

      await transaction.teacher.update({
        where: { id: review.teacherId },
        data: {
          rating: stats._avg.rating || 0,
          reviewCount: stats._count,
        },
      });

      return updated;
    });
  }
}
