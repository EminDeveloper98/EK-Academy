import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) {
      throw new ForbiddenException('Only students can leave reviews');
    }

    const review = await this.prisma.review.create({
      data: {
        teacherId: dto.teacherId,
        studentId: student.id,
        rating: dto.rating,
        comment: dto.comment,
        lessonId: dto.lessonId,
      },
    });

    await this.updateTeacherRating(dto.teacherId);
    return review;
  }

  async findByStudent(userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) return [];

    return this.prisma.review.findMany({
      where: { studentId: student.id },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(reviewId: string, userId: string, dto: UpdateReviewDto) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException();

    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review || review.studentId !== student.id) {
      throw new NotFoundException('Review not found');
    }

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: dto,
    });

    await this.updateTeacherRating(review.teacherId);
    return updated;
  }

  async delete(reviewId: string, userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException();

    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review || review.studentId !== student.id) {
      throw new NotFoundException('Review not found');
    }

    await this.prisma.review.delete({ where: { id: reviewId } });
    await this.updateTeacherRating(review.teacherId);
    return { message: 'Review deleted' };
  }

  async getFeatured(limit = 6) {
    return this.prisma.review.findMany({
      where: { isVisible: true, comment: { not: null } },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });
  }

  private async updateTeacherRating(teacherId: string) {
    const stats = await this.prisma.review.aggregate({
      where: { teacherId, isVisible: true },
      _avg: { rating: true },
      _count: true,
    });

    await this.prisma.teacher.update({
      where: { id: teacherId },
      data: {
        rating: stats._avg.rating || 0,
        reviewCount: stats._count,
      },
    });
  }
}
