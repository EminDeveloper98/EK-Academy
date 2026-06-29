import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface TeachersQuery {
  page?: number;
  limit?: number;
  search?: string;
  languageId?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'rating' | 'price' | 'reviews';
  sortOrder?: 'asc' | 'desc';
  featured?: boolean;
}

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: TeachersQuery) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const skip = (page - 1) * limit;

    const where: Prisma.TeacherWhereInput = {
      isApproved: true,
      user: { isActive: true },
    };

    if (query.search) {
      where.OR = [
        { headline: { contains: query.search, mode: 'insensitive' } },
        { bio: { contains: query.search, mode: 'insensitive' } },
        { user: { firstName: { contains: query.search, mode: 'insensitive' } } },
        { user: { lastName: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    if (query.languageId) {
      where.languages = { some: { languageId: query.languageId } };
    }

    if (query.categoryId) {
      where.categories = { some: { categoryId: query.categoryId } };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.hourlyRate = {};
      if (query.minPrice !== undefined) where.hourlyRate.gte = query.minPrice;
      if (query.maxPrice !== undefined) where.hourlyRate.lte = query.maxPrice;
    }

    if (query.featured) {
      where.isFeatured = true;
    }

    let orderBy: Prisma.TeacherOrderByWithRelationInput = { rating: 'desc' };
    if (query.sortBy === 'price') {
      orderBy = { hourlyRate: query.sortOrder || 'asc' };
    } else if (query.sortBy === 'reviews') {
      orderBy = { reviewCount: query.sortOrder || 'desc' };
    } else if (query.sortBy === 'rating') {
      orderBy = { rating: query.sortOrder || 'desc' };
    }

    const [teachers, total] = await Promise.all([
      this.prisma.teacher.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          languages: { include: { language: true } },
          categories: { include: { category: true } },
        },
      }),
      this.prisma.teacher.count({ where }),
    ]);

    return {
      teachers: teachers.map((t) => this.mapTeacherListItem(t)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findFeatured(limit = 6) {
    const teachers = await this.prisma.teacher.findMany({
      where: { isApproved: true, isFeatured: true, user: { isActive: true } },
      take: limit,
      orderBy: { rating: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, avatar: true } },
        languages: { include: { language: true } },
        categories: { include: { category: true } },
      },
    });

    return teachers.map((t) => this.mapTeacherListItem(t));
  }

  async findBySlug(slug: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
            createdAt: true,
          },
        },
        languages: { include: { language: true } },
        categories: { include: { category: true } },
        educations: true,
        certificates: true,
        experiences: true,
        schedules: { where: { isActive: true } },
        reviews: {
          where: { isVisible: true },
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            student: {
              include: {
                user: { select: { firstName: true, lastName: true, avatar: true } },
              },
            },
          },
        },
      },
    });

    if (!teacher || !teacher.isApproved) {
      throw new NotFoundException('Teacher not found');
    }

    return this.mapTeacherDetail(teacher);
  }

  async getStats() {
    const [totalTeachers, totalLessons] = await Promise.all([
      this.prisma.teacher.count({ where: { isApproved: true } }),
      this.prisma.lesson.count(),
    ]);

    const avgRating = await this.prisma.teacher.aggregate({
      where: { isApproved: true },
      _avg: { rating: true },
    });

    const totalReviews = await this.prisma.review.count({ where: { isVisible: true } });

    return {
      totalTeachers,
      totalLessons,
      averageRating: avgRating._avg.rating || 0,
      totalReviews,
    };
  }

  private mapTeacherListItem(teacher: {
    id: string;
    slug: string;
    headline: string | null;
    hourlyRate: Prisma.Decimal;
    rating: number;
    reviewCount: number;
    lessonCount: number;
    studentCount: number;
    experienceYears: number;
    isFeatured: boolean;
    user: { firstName: string; lastName: string; avatar: string | null };
    languages: { language: { id: string; name: string; code: string; flag: string | null } }[];
    categories: { category: { id: string; name: string; slug: string } }[];
  }) {
    return {
      id: teacher.id,
      slug: teacher.slug,
      name: `${teacher.user.firstName} ${teacher.user.lastName}`,
      avatar: teacher.user.avatar,
      headline: teacher.headline,
      hourlyRate: Number(teacher.hourlyRate),
      rating: teacher.rating,
      reviewCount: teacher.reviewCount,
      lessonCount: teacher.lessonCount,
      studentCount: teacher.studentCount,
      experienceYears: teacher.experienceYears,
      isFeatured: teacher.isFeatured,
      languages: teacher.languages.map((l) => l.language),
      categories: teacher.categories.map((c) => c.category),
    };
  }

  private mapTeacherDetail(teacher: {
    id: string;
    slug: string;
    headline: string | null;
    bio: string | null;
    videoUrl: string | null;
    hourlyRate: Prisma.Decimal;
    rating: number;
    reviewCount: number;
    lessonCount: number;
    studentCount: number;
    experienceYears: number;
    isFeatured: boolean;
    user: { firstName: string; lastName: string; avatar: string | null; createdAt: Date };
    languages: { language: { id: string; name: string; code: string; flag: string | null }; level: string }[];
    categories: { category: { id: string; name: string; slug: string } }[];
    educations: { id: string; institution: string; degree: string; field: string | null; startYear: number | null; endYear: number | null }[];
    certificates: { id: string; name: string; issuer: string | null; year: number | null }[];
    experiences: { id: string; title: string; company: string | null; description: string | null; startYear: number | null; endYear: number | null }[];
    schedules: { id: string; dayOfWeek: number; startTime: string; endTime: string }[];
    reviews: {
      id: string;
      rating: number;
      comment: string | null;
      createdAt: Date;
      student: { user: { firstName: string; lastName: string; avatar: string | null } };
    }[];
  }) {
    return {
      ...this.mapTeacherListItem(teacher),
      bio: teacher.bio,
      videoUrl: teacher.videoUrl,
      memberSince: teacher.user.createdAt,
      educations: teacher.educations,
      certificates: teacher.certificates,
      experiences: teacher.experiences,
      schedules: teacher.schedules,
      reviews: teacher.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        studentName: `${r.student.user.firstName} ${r.student.user.lastName.charAt(0)}.`,
        studentAvatar: r.student.user.avatar,
      })),
    };
  }
}
