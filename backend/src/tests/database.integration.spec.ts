import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Role, BookingStatus, LessonStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from '../modules/bookings/bookings.service';
import { MessagesService } from '../modules/messages/messages.service';

const runDatabaseTests = process.env.RUN_DB_INTEGRATION_TESTS === 'true';

describe.runIf(runDatabaseTests)('PostgreSQL integration', () => {
  const prisma = new PrismaService();
  let teacherUserId: string;
  let studentUserId: string;
  let teacherId: string;
  let studentId: string;

  beforeAll(async () => {
    await prisma.$connect();

    await prisma.message.deleteMany();
    await prisma.conversationParticipant.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.review.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.schedule.deleteMany();
    await prisma.teacherLanguage.deleteMany();
    await prisma.teacherCategory.deleteMany();
    await prisma.teacher.deleteMany();
    await prisma.student.deleteMany();
    await prisma.user.deleteMany();

    const teacherUser = await prisma.user.create({
      data: {
        email: 'integration-teacher@example.test',
        password: 'hashed-password',
        firstName: 'Integration',
        lastName: 'Teacher',
        role: Role.TEACHER,
        isVerified: true,
        teacher: {
          create: {
            slug: 'integration-teacher',
            hourlyRate: 25,
            isApproved: true,
            timezone: 'Europe/Berlin',
          },
        },
      },
      include: { teacher: true },
    });

    const studentUser = await prisma.user.create({
      data: {
        email: 'integration-student@example.test',
        password: 'hashed-password',
        firstName: 'Integration',
        lastName: 'Student',
        role: Role.STUDENT,
        isVerified: true,
        student: { create: {} },
      },
      include: { student: true },
    });

    teacherUserId = teacherUser.id;
    studentUserId = studentUser.id;
    if (!teacherUser.teacher || !studentUser.student) {
      throw new Error('Test profiles were not created');
    }
    teacherId = teacherUser.teacher.id;
    studentId = studentUser.student.id;

    await prisma.schedule.createMany({
      data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
        teacherId,
        dayOfWeek,
        startTime: '09:00',
        endTime: '18:00',
        isActive: true,
      })),
    });
  }, 30_000);

  afterAll(async () => {
    await prisma.message.deleteMany();
    await prisma.conversationParticipant.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.review.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.schedule.deleteMany();
    await prisma.teacher.deleteMany();
    await prisma.student.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('allows only one concurrent booking for the same teacher slot', async () => {
    const bookings = new BookingsService(prisma);
    const startTime = new Date('2099-06-01T10:00:00.000Z');
    const endTime = new Date('2099-06-01T11:00:00.000Z');

    const attempts = await Promise.allSettled([
      bookings.create(studentUserId, {
        teacherId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      }),
      bookings.create(studentUserId, {
        teacherId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      }),
    ]);

    const fulfilled = attempts.filter((attempt) => attempt.status === 'fulfilled');
    const rejected = attempts.filter((attempt) => attempt.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const records = await prisma.booking.findMany({
      where: { teacherId, studentId, startTime, endTime },
    });
    expect(records).toHaveLength(1);
  });

  it('creates and confirms a booking atomically', async () => {
    const startTime = new Date('2099-06-02T10:00:00.000Z');
    const endTime = new Date('2099-06-02T11:00:00.000Z');

    const booking = await prisma.booking.create({
      data: {
        teacherId,
        studentId,
        startTime,
        endTime,
        status: BookingStatus.PENDING,
      },
    });

    const bookings = new BookingsService(prisma);
    const confirmed = await bookings.updateStatus(booking.id, teacherUserId, 'CONFIRMED');

    expect(confirmed.status).toBe(BookingStatus.CONFIRMED);
    const lesson = await prisma.lesson.findFirst({
      where: { teacherId, studentId, startTime, endTime },
    });
    expect(lesson?.status).toBe(LessonStatus.SCHEDULED);

    await expect(
      bookings.updateStatus(booking.id, teacherUserId, 'CONFIRMED'),
    ).rejects.toBeDefined();
  });

  it('creates exactly one conversation for a student and teacher pair', async () => {
    const messages = new MessagesService(prisma);

    await messages.sendMessage(studentUserId, teacherUserId, 'Hello teacher');
    await messages.sendMessage(studentUserId, teacherUserId, 'Second message');

    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          every: { userId: { in: [studentUserId, teacherUserId] } },
        },
      },
      include: { participants: true },
    });

    const exactPair = conversations.filter(
      (conversation) =>
        conversation.participants.length === 2 &&
        conversation.participants.every(
          (participant) =>
            participant.userId === studentUserId || participant.userId === teacherUserId,
        ),
    );

    expect(exactPair).toHaveLength(1);
  });
});
