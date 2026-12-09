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

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <Card className="premium-card overflow-hidden">
                <CardContent className="p-5 sm:p-8">
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                      {teacher.avatar ? (
                        <Image
                          src={teacher.avatar}
                          alt={teacher.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-50 text-3xl font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                          {teacher.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h1 className="font-display text-3xl font-semibold">{teacher.name}</h1>
                      <p className="mt-2 text-slate-500">{teacher.headline}</p>
                      <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        <span className="flex items-center gap-1 font-semibold">
                          <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
                          {teacher.rating.toFixed(1)}{' '}
                          <span className="font-normal text-slate-400">
                            ({teacher.reviewCount})
                          </span>
                        </span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Users className="h-4 w-4" />
                          {teacher.studentCount} students
                        </span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <BookOpen className="h-4 w-4" />
                          {teacher.lessonCount} lessons
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {teacher.languages.map((language) => (
                          <span
                            key={language.id}
                            className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                          >
                            {language.flag} {language.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {teacher.bio && (
                <Card className="premium-card">
                  <CardHeader>
                    <CardTitle>About</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="leading-7 text-slate-600 dark:text-slate-300">{teacher.bio}</p>
                  </CardContent>
                </Card>
              )}

              {(teacher.educations.length > 0 ||
                teacher.experiences.length > 0 ||
                teacher.certificates.length > 0) && (
                <Card className="premium-card">
                  <CardHeader>
                    <CardTitle>Experience and qualifications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-0">
                    {teacher.educations.length > 0 && (
                      <div>
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Education
                        </p>
                        {teacher.educations.map((item) => (
                          <div
                            key={item.id}
                            className="border-l-2 border-[var(--border)] pl-4 py-1"
                          >
                            <p className="font-semibold">
                              {item.degree} · {item.institution}
                            </p>
                            {item.field && (
                              <p className="mt-1 text-sm text-slate-500">{item.field}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {teacher.experiences.length > 0 && (
                      <div>
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Experience
                        </p>
                        {teacher.experiences.map((item) => (
                          <div
                            key={item.id}
                            className="border-l-2 border-[var(--border)] pl-4 py-1"
                          >
                            <p className="font-semibold">
                              {item.title}
                              {item.company ? ` · ${item.company}` : ''}
                            </p>
                            {item.description && (
                              <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {teacher.certificates.length > 0 && (
                      <div>
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Certificates
                        </p>
                        {teacher.certificates.map((item) => (
                          <p key={item.id} className="py-1 text-sm">
                            <span className="font-semibold">{item.name}</span>
                            {item.issuer ? ` · ${item.issuer}` : ''}
                          </p>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {teacher.reviews.length > 0 && (
                <Card className="premium-card">
                  <CardHeader>
                    <CardTitle>Student reviews</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5 pt-0">
                    {teacher.reviews.map((review) => (
                      <div
                        key={review.id}
                        className="border-b border-[var(--border)] pb-5 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                            ))}
                          </div>
                          <span className="text-xs text-slate-400">
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                            {review.comment}
                          </p>
                        )}
                        <p className="mt-2 text-xs font-semibold">{review.studentName}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            <aside className="space-y-5">
              <Card className="premium-card lg:sticky lg:top-24">
                <CardContent className="p-5">
                  <p className="text-3xl font-bold">
                    {formatPrice(teacher.hourlyRate)}
                    <span className="text-sm font-normal text-slate-500"> / hour</span>
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                    <Clock className="h-4 w-4" />
                    {teacher.experienceYears} years of experience
                  </p>
                  <Link href={`/login?redirect=/teachers/${slug}`}>
                    <Button className="mt-5 w-full" size="lg">
                      <Calendar className="h-4 w-4" />
                      Book a lesson
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {teacher.schedules.length > 0 && (
                <Card className="premium-card">
                  <CardHeader>
                    <CardTitle className="text-base">Availability</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-0">
                    {teacher.schedules.map((schedule) => (
                      <div key={schedule.id} className="flex justify-between text-sm">
                        <span className="font-medium">{DAYS[schedule.dayOfWeek]}</span>
                        <span className="text-slate-500">
                          {schedule.startTime} — {schedule.endTime}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
