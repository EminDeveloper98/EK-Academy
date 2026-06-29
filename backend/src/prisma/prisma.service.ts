import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { ekPrisma: PrismaClient | undefined };

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });

    if (!globalForPrisma.ekPrisma) {
      globalForPrisma.ekPrisma = this;
    }
  }

  async onModuleInit() {
    if (globalForPrisma.ekPrisma !== this) {
      return;
    }
    await this.$connect();
  }

  async onModuleDestroy() {
    if (globalForPrisma.ekPrisma !== this) {
      return;
    }
    await this.$disconnect();
    globalForPrisma.ekPrisma = undefined;
  }
}
