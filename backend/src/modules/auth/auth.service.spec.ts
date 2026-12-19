import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

vi.mock('bcrypt', () => ({
  hash: vi.fn(async (value: string) => `hashed:${value}`),
  compare: vi.fn(async (value: string, hash: string) => value === hash.replace('hashed:', '')),
}));

describe('AuthService security', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const jwt = {
    signAsync: vi.fn(async (_payload: unknown, options: { secret?: string }) =>
      options.secret === 'refresh-secret' ? 'refresh-token' : 'access-token',
    ),
    verify: vi.fn(() => ({ sub: 'user-1', email: 'user@example.com', role: Role.STUDENT })),
  };

  const config = {
    get: vi.fn((key: string) =>
      key === 'JWT_EXPIRES_IN' ? '15m' : key === 'JWT_REFRESH_EXPIRES_IN' ? '7d' : undefined,
    ),
    getOrThrow: vi.fn((key: string) => (key === 'JWT_SECRET' ? 'access-secret' : 'refresh-secret')),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('always creates STUDENT profiles through public registration', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'user-1',
      email: 'student@example.com',
      firstName: 'Test',
      lastName: 'Student',
      role: Role.STUDENT,
      avatar: null,
    });

    const service = new AuthService(
      prisma as unknown as PrismaService,
      jwt as unknown as JwtService,
      config as unknown as ConfigService,
    );

    await service.register({
      email: 'student@example.com',
      password: 'Password123!',
      firstName: 'Test',
      lastName: 'Student',
    });

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: Role.STUDENT,
          student: { create: {} },
        }),
      }),
    );
  });

  it('rejects refresh for inactive users', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      isActive: false,
      refreshToken: 'stored-hash',
    });

    const service = new AuthService(
      prisma as unknown as PrismaService,
      jwt as unknown as JwtService,
      config as unknown as ConfigService,
    );

    await expect(service.refreshTokens('refresh-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
