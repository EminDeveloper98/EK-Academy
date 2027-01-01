import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatar: string | null;
}

@Injectable()
export class AuthService {
  private refreshLocks = new Map<string, Promise<unknown>>();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const role = Role.STUDENT;

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role,
        student: { create: {} },
      },
    });

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.role,
      user.refreshTokenVersion + 1,
    );
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.mapUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.role,
      user.refreshTokenVersion + 1,
    );
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.mapUser(user),
      ...tokens,
    };
  }

  async refreshTokens(refreshToken: string) {
    let payload: { sub: string; email: string; role: Role; refreshTokenVersion?: number };

    try {
      payload = this.jwtService.verify<{ sub: string; email: string; role: Role; refreshTokenVersion?: number }>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const previous = this.refreshLocks.get(payload.sub) ?? Promise.resolve();
    const operation = async (): Promise<AuthTokens> => {
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive || !user.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      if ((payload.refreshTokenVersion ?? 0) !== user.refreshTokenVersion) {
        throw new UnauthorizedException('Refresh token has been revoked');
      }

      const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
      if (!isValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const nextVersion = user.refreshTokenVersion + 1;
      const tokens = await this.generateTokens(user.id, user.email, user.role, nextVersion);
      await this.updateRefreshToken(user.id, tokens.refreshToken);
      return tokens;
    };

    const lock = previous.then(operation, operation);
    this.refreshLocks.set(payload.sub, lock);

    try {
      return await lock;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    } finally {
      if (this.refreshLocks.get(payload.sub) === lock) {
        this.refreshLocks.delete(payload.sub);
      }
    }
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null, refreshTokenVersion: { increment: 1 } },
    });
    return { message: 'Logged out successfully' };
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        avatar: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.mapUser(user);
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: Role,
    refreshTokenVersion: number,
  ): Promise<AuthTokens> {
    const payload = { sub: userId, email, role };
    const refreshPayload = { ...payload, refreshTokenVersion };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
        expiresIn: (this.config.get<string>('JWT_EXPIRES_IN') ||
          '15m') as `${number}${'s' | 'm' | 'h' | 'd'}`,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: (this.config.get<string>('JWT_REFRESH_EXPIRES_IN') ||
          '7d') as `${number}${'s' | 'm' | 'h' | 'd'}`,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const hashed = await bcrypt.hash(refreshToken, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashed, refreshTokenVersion: { increment: 1 } },
    });
  }

  private mapUser(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    avatar: string | null;
  }): AuthUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      avatar: user.avatar,
    };
  }
}
