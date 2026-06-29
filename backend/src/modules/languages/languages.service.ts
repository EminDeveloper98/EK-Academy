import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LanguagesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const languages = await this.prisma.language.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { teachers: true } },
      },
      orderBy: { name: 'asc' },
    });

    return languages.map((l) => ({
      id: l.id,
      name: l.name,
      code: l.code,
      flag: l.flag,
      teacherCount: l._count.teachers,
    }));
  }
}
