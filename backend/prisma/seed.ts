import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const nodeEnvironment = process.env.NODE_ENV ?? 'development';
  if (nodeEnvironment === 'production') {
    throw new Error('The demo seed is disabled in production');
  }

  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 12) {
    throw new Error('SEED_DEMO_PASSWORD must be set and contain at least 12 characters');
  }

  const password = await bcrypt.hash(demoPassword, 12);

  const languages = await Promise.all([
    prisma.language.upsert({
      where: { code: 'en' },
      update: {},
      create: { name: 'English', code: 'en', flag: '🇬🇧' },
    }),
    prisma.language.upsert({
      where: { code: 'es' },
      update: {},
      create: { name: 'Spanish', code: 'es', flag: '🇪🇸' },
    }),
    prisma.language.upsert({
      where: { code: 'fr' },
      update: {},
      create: { name: 'French', code: 'fr', flag: '🇫🇷' },
    }),
    prisma.language.upsert({
      where: { code: 'de' },
      update: {},
      create: { name: 'German', code: 'de', flag: '🇩🇪' },
    }),
    prisma.language.upsert({
      where: { code: 'ru' },
      update: {},
      create: { name: 'Russian', code: 'ru', flag: '🇷🇺' },
    }),
    prisma.language.upsert({
      where: { code: 'zh' },
      update: {},
      create: { name: 'Chinese', code: 'zh', flag: '🇨🇳' },
    }),
  ]);

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'languages' },
      update: {},
      create: {
        name: 'Languages',
        slug: 'languages',
        description: 'Learn languages with expert tutors',
        icon: 'languages',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'business' },
      update: {},
      create: {
        name: 'Business',
        slug: 'business',
        description: 'Professional and business skills',
        icon: 'briefcase',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'exam-prep' },
      update: {},
      create: {
        name: 'Exam Preparation',
        slug: 'exam-prep',
        description: 'IELTS, TOEFL, DELE and more',
        icon: 'graduation-cap',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'kids' },
      update: {},
      create: {
        name: 'Kids & Teens',
        slug: 'kids',
        description: 'Fun learning for young students',
        icon: 'smile',
      },
    }),
  ]);

  const country = await prisma.country.upsert({
    where: { code: 'US' },
    update: {},
    create: { name: 'United States', code: 'US' },
  });

  await prisma.city.upsert({
    where: { name_countryId: { name: 'New York', countryId: country.id } },
    update: {},
    create: { name: 'New York', countryId: country.id },
  });

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  if (!adminEmail) {
    throw new Error('SEED_ADMIN_EMAIL must be set for development seeding');
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password,
      firstName: 'Admin',
      lastName: 'EK Academy',
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  const studentEmail = process.env.SEED_STUDENT_EMAIL;
  if (!studentEmail) {
    throw new Error('SEED_STUDENT_EMAIL must be set for development seeding');
  }

  const studentUser = await prisma.user.upsert({
    where: { email: studentEmail },
    update: {},
    create: {
      email: studentEmail,
      password,
      firstName: 'Anna',
      lastName: 'Petrova',
      role: Role.STUDENT,
      isVerified: true,
      student: { create: { bio: 'Passionate language learner' } },
    },
  });

  const teachersData = [
    {
      email: 'sarah.johnson@ekacademy.com',
      firstName: 'Sarah',
      lastName: 'Johnson',
      slug: 'sarah-johnson',
      headline: 'Certified English tutor with 8+ years experience',
      bio: 'I help students achieve fluency through personalized conversation-based lessons. My approach combines grammar, vocabulary, and real-world practice.',
      hourlyRate: 35,
      rating: 4.9,
      reviewCount: 127,
      lessonCount: 890,
      studentCount: 156,
      experienceYears: 8,
      languageCodes: ['en'],
      categorySlugs: ['languages', 'business', 'exam-prep'],
    },
    {
      email: 'carlos.martinez@ekacademy.com',
      firstName: 'Carlos',
      lastName: 'Martinez',
      slug: 'carlos-martinez',
      headline: 'Native Spanish speaker — DELE exam specialist',
      bio: 'Born in Madrid, I specialize in helping students master Spanish for travel, work, and DELE certification. Fun and engaging lessons guaranteed.',
      hourlyRate: 28,
      rating: 4.8,
      reviewCount: 89,
      lessonCount: 620,
      studentCount: 98,
      experienceYears: 6,
      languageCodes: ['es'],
      categorySlugs: ['languages', 'exam-prep'],
    },
    {
      email: 'marie.dubois@ekacademy.com',
      firstName: 'Marie',
      lastName: 'Dubois',
      slug: 'marie-dubois',
      headline: 'French tutor — DELF/DALF preparation expert',
      bio: 'Parisian native with a passion for teaching French culture and language. I tailor each lesson to your goals and learning style.',
      hourlyRate: 32,
      rating: 5.0,
      reviewCount: 64,
      lessonCount: 450,
      studentCount: 72,
      experienceYears: 5,
      languageCodes: ['fr'],
      categorySlugs: ['languages', 'business'],
    },
    {
      email: 'alexander.weber@ekacademy.com',
      firstName: 'Alexander',
      lastName: 'Weber',
      slug: 'alexander-weber',
      headline: 'German for professionals and beginners',
      bio: 'Structured German lessons from A1 to C2. I focus on practical communication skills for work and daily life in German-speaking countries.',
      hourlyRate: 30,
      rating: 4.7,
      reviewCount: 45,
      lessonCount: 380,
      studentCount: 61,
      experienceYears: 7,
      languageCodes: ['de'],
      categorySlugs: ['languages', 'business'],
    },
    {
      email: 'elena.volkova@ekacademy.com',
      firstName: 'Elena',
      lastName: 'Volkova',
      slug: 'elena-volkova',
      headline: 'Russian language & culture expert',
      bio: 'Teaching Russian with modern methods and cultural immersion. Perfect for beginners and advanced learners alike.',
      hourlyRate: 25,
      rating: 4.9,
      reviewCount: 38,
      lessonCount: 290,
      studentCount: 48,
      experienceYears: 4,
      languageCodes: ['ru'],
      categorySlugs: ['languages', 'kids'],
    },
    {
      email: 'wei.zhang@ekacademy.com',
      firstName: 'Wei',
      lastName: 'Zhang',
      slug: 'wei-zhang',
      headline: 'Mandarin Chinese — HSK preparation',
      bio: 'Native Mandarin speaker helping students master tones, characters, and conversation. HSK 1-6 preparation available.',
      hourlyRate: 27,
      rating: 4.8,
      reviewCount: 52,
      lessonCount: 410,
      studentCount: 67,
      experienceYears: 5,
      languageCodes: ['zh'],
      categorySlugs: ['languages', 'exam-prep'],
    },
  ];

  for (const t of teachersData) {
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: {},
      create: {
        email: t.email,
        password,
        firstName: t.firstName,
        lastName: t.lastName,
        role: Role.TEACHER,
        isVerified: true,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${t.slug}`,
      },
    });

    const teacher = await prisma.teacher.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        slug: t.slug,
        headline: t.headline,
        bio: t.bio,
        hourlyRate: t.hourlyRate,
        rating: t.rating,
        reviewCount: t.reviewCount,
        lessonCount: t.lessonCount,
        studentCount: t.studentCount,
        experienceYears: t.experienceYears,
        isApproved: true,
        isFeatured: t.rating >= 4.8,
      },
    });

    for (const code of t.languageCodes) {
      const lang = languages.find((l) => l.code === code);
      if (lang) {
        await prisma.teacherLanguage.upsert({
          where: { teacherId_languageId: { teacherId: teacher.id, languageId: lang.id } },
          update: {},
          create: { teacherId: teacher.id, languageId: lang.id, level: 'NATIVE' },
        });
      }
    }

    for (const slug of t.categorySlugs) {
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        await prisma.teacherCategory.upsert({
          where: { teacherId_categoryId: { teacherId: teacher.id, categoryId: cat.id } },
          update: {},
          create: { teacherId: teacher.id, categoryId: cat.id },
        });
      }
    }

    await prisma.schedule.deleteMany({ where: { teacherId: teacher.id } });
    await prisma.schedule.createMany({
      data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
        teacherId: teacher.id,
        dayOfWeek,
        startTime: '09:00',
        endTime: '18:00',
      })),
    });

    await prisma.education.deleteMany({ where: { teacherId: teacher.id } });
    await prisma.education.create({
      data: {
        teacherId: teacher.id,
        institution: 'University',
        degree: 'Master',
        field: 'Linguistics',
        startYear: 2010,
        endYear: 2014,
      },
    });
  }

  const student = await prisma.student.findUnique({
    where: { userId: studentUser.id },
  });

  const sarah = await prisma.teacher.findUnique({ where: { slug: 'sarah-johnson' } });

  if (student && sarah) {
    const lessonStart = new Date();
    lessonStart.setDate(lessonStart.getDate() + 2);
    lessonStart.setHours(10, 0, 0, 0);
    const lessonEnd = new Date(lessonStart);
    lessonEnd.setHours(11, 0, 0, 0);

    const existingLesson = await prisma.lesson.findFirst({
      where: { teacherId: sarah.id, studentId: student.id, title: 'English Conversation' },
    });

    const lesson =
      existingLesson ??
      (await prisma.lesson.create({
        data: {
          teacherId: sarah.id,
          studentId: student.id,
          startTime: lessonStart,
          endTime: lessonEnd,
          status: 'SCHEDULED',
          price: sarah.hourlyRate,
          title: 'English Conversation',
        },
      }));

    await prisma.review.upsert({
      where: { lessonId: lesson.id },
      update: {},
      create: {
        teacherId: sarah.id,
        studentId: student.id,
        lessonId: lesson.id,
        rating: 5,
        comment:
          'Sarah is an amazing teacher! My English improved significantly in just a few weeks.',
      },
    });

    await prisma.favorite.upsert({
      where: { teacherId_studentId: { teacherId: sarah.id, studentId: student.id } },
      update: {},
      create: { teacherId: sarah.id, studentId: student.id },
    });

    await prisma.notification.deleteMany({
      where: { userId: studentUser.id, title: 'Upcoming lesson', link: '/student/lessons' },
    });
    await prisma.notification.create({
      data: {
        userId: studentUser.id,
        type: 'LESSON',
        title: 'Upcoming lesson',
        message: 'Your lesson with Sarah Johnson is in 2 days',
        link: '/student/lessons',
      },
    });
  }

  console.log('Seed completed successfully');
  console.log(`Demo admin: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
