import { Injectable, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  async add(userId: string, teacherId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException('Only students can add favorites');

    const existing = await this.prisma.favorite.findUnique({
      where: { teacherId_studentId: { teacherId, studentId: student.id } },
    });

    if (existing) throw new ConflictException('Already in favorites');

    return this.prisma.favorite.create({
      data: { teacherId, studentId: student.id },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });
  }

  async remove(userId: string, teacherId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new ForbiddenException();

    await this.prisma.favorite.delete({
      where: { teacherId_studentId: { teacherId, studentId: student.id } },
    });

    return { message: 'Removed from favorites' };
  }

  async findAll(userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) return [];

    return this.prisma.favorite.findMany({
      where: { studentId: student.id },
      include: {
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
            languages: { include: { language: true } },
          },
        },
      },
    });
  }
}
