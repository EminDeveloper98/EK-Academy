import { describe, expect, it, vi } from 'vitest';
import { LessonStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { StudentService } from './student.service';

describe('StudentService', () => {
  it('returns lessons scoped to the authenticated student and requested status', async () => {
    const prisma = {
      student: { findUnique: vi.fn().mockResolvedValue({ id: 'student-1' }) },
      lesson: { findMany: vi.fn().mockResolvedValue([{ id: 'lesson-1' }]) },
    };

    const service = new StudentService(prisma as unknown as PrismaService);
    await service.getLessons('student-user-1', LessonStatus.COMPLETED);

    expect(prisma.lesson.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { studentId: 'student-1', status: LessonStatus.COMPLETED },
      }),
    );
  });
});
