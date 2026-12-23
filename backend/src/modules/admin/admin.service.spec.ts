import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
      findMany: vi.fn(),
    },
  };
  const service = new AdminService(prisma as unknown as PrismaService);

  it('rejects an administrator deactivating themselves', async () => {
    await expect(service.deleteUser('admin-1', 'admin-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects demoting the final active administrator', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'admin-1', role: Role.ADMIN, isActive: true });
    prisma.user.count.mockResolvedValue(1);

    await expect(
      service.updateUser('admin-1', { role: Role.STUDENT }, 'admin-2'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns not found for an unknown review during moderation', async () => {
    const transaction = {
      review: { findUnique: vi.fn().mockResolvedValue(null) },
    };
    const transactionPrisma = {
      $transaction: vi.fn(async (callback: (tx: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
      ),
    };
    const transactionService = new AdminService(transactionPrisma as unknown as PrismaService);

    await expect(
      transactionService.toggleReviewVisibility('missing-review'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('soft-deactivates a non-self target user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-2', role: Role.STUDENT, isActive: true });
    prisma.user.update.mockResolvedValue({ id: 'user-2', isActive: false });

    const result = await service.deleteUser('user-2', 'admin-1');

    expect(result).toEqual({ message: 'User deactivated' });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-2' },
      data: { isActive: false, refreshToken: null },
    });
  });
});
