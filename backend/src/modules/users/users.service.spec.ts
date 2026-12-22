import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  it('updates only the supplied profile fields', async () => {
    const prisma = {
      user: {
        update: vi.fn().mockResolvedValue({ id: 'user-1', firstName: 'Jane' }),
      },
    };

    const service = new UsersService(prisma as unknown as PrismaService);
    await service.updateProfile('user-1', { firstName: 'Jane' });

    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user-1' },
        data: { firstName: 'Jane' },
      }),
    );
  });
});
