import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Star, Clock, Users, BookOpen, Calendar } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { teachersApi } from '@/api/teachers.api';
import { formatPrice, formatDate } from '@/lib/utils';

const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TeacherProfilePage({ params }: PageProps) {
  const { slug } = await params;

  let teacher;
  try {
    teacher = await teachersApi.getBySlug(slug);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-mesh dark:bg-slate-950">
      <Header />
      <main className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <Card className="rich-card overflow-hidden">
                <div className="p-8">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl">
                      {teacher.avatar ? (
                        <Image
                          src={teacher.avatar}
                          alt={teacher.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-100 text-3xl font-bold text-brand-600">
                          {teacher.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                        {teacher.name}
                      </h1>
                      <p className="mt-2 text-lg text-slate-500">{teacher.headline}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Star className="h-5 w-5 fill-gold-400 text-gold-400" />
                          <span className="font-bold">{teacher.rating.toFixed(1)}</span>
                          <span className="text-slate-400">({teacher.reviewCount} отзывов)</span>
                        </div>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Users className="h-4 w-4" />
                          {teacher.studentCount} учеников
                        </span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <BookOpen className="h-4 w-4" />
                          {teacher.lessonCount} уроков
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {teacher.languages.map((lang) => (
                          <span
                            key={lang.id}
                            className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                          >
                            {lang.flag} {lang.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {teacher.bio && (
                <Card>
                  <CardHeader>
                    <CardTitle>О преподавателе</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed text-slate-600 dark:text-slate-400">{teacher.bio}</p>
                  </CardContent>
                </Card>
              )}

              {teacher.reviews.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Отзывы</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {teacher.reviews.map((review) => (
                      <div key={review.id} className="border-b border-slate-100 pb-6 last:border-0 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                            ))}
                          </div>
                          <span className="text-sm text-slate-400">{formatDate(review.createdAt)}</span>
                        </div>
                        <p className="mt-2 text-slate-600 dark:text-slate-400">{review.comment}</p>
                        <p className="mt-2 text-sm font-medium">{review.studentName}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card className="sticky top-24 rich-card">
                <CardContent className="p-6">
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">
                    {formatPrice(teacher.hourlyRate)}
                    <span className="text-base font-normal text-slate-500">/час</span>
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-sm text-slate-500">
                    <Clock className="h-4 w-4" />
                    {teacher.experienceYears} лет опыта
                  </p>
                  <Link href={`/login?redirect=/teachers/${slug}`}>
                    <Button className="mt-6 w-full" size="lg">
                      <Calendar className="h-4 w-4" />
                      Забронировать урок
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {teacher.schedules.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Расписание</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {teacher.schedules.map((s) => (
                      <div key={s.id} className="flex justify-between text-sm">
                        <span className="font-medium">{DAYS[s.dayOfWeek]}</span>
                        <span className="text-slate-500">
                          {s.startTime} — {s.endTime}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
