'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, UserRound } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi } from '@/api/student.api';
import { formatDateTime, formatPrice } from '@/lib/utils';
import type { StudentLesson } from '@/types/student';

const statusOptions: Array<{ value: '' | StudentLesson['status']; label: string }> = [
  { value: '', label: 'Все уроки' },
  { value: 'SCHEDULED', label: 'Предстоящие' },
  { value: 'COMPLETED', label: 'Завершенные' },
  { value: 'CANCELLED', label: 'Отмененные' },
];

export default function StudentLessonsPage() {
  const [status, setStatus] = useState<'' | StudentLesson['status']>('');
  const lessonsQuery = useQuery({
    queryKey: ['student-lessons', status],
    queryFn: () => studentApi.getLessons(status || undefined),
  });

  return (
    <DashboardLayout role="STUDENT">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Обучение</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Мои уроки</h1>
        </div>
        <label className="text-sm font-medium">
          Статус
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as '' | StudentLesson['status'])}
            className="ml-2 h-10 rounded-md border border-[var(--border)] bg-[var(--card)] px-3"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>История уроков</CardTitle>
        </CardHeader>
        <CardContent>
          {lessonsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : lessonsQuery.isError ? (
            <p role="alert" className="text-sm text-red-600">
              Не удалось загрузить уроки.
            </p>
          ) : !lessonsQuery.data || lessonsQuery.data.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center">
              <Calendar className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 font-semibold">Уроков пока нет</p>
              <p className="mt-1 text-sm text-slate-500">
                Найдите репетитора и запишитесь на первое занятие.
              </p>
              <Link href="/teachers" className="mt-5 inline-block">
                <Button>Посмотреть репетиторов</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {lessonsQuery.data.map((lesson) => (
                <article
                  key={lesson.id}
                  className="grid gap-4 rounded-lg border border-[var(--border)] p-4 sm:grid-cols-[1fr_auto]"
                >
                  <div>
                    <p className="font-semibold">{lesson.title || 'Языковой урок'}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <UserRound className="h-4 w-4" />
                        {lesson.teacher.user.firstName} {lesson.teacher.user.lastName}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {formatDateTime(lesson.startTime)} · {formatDateTime(lesson.endTime)}
                      </span>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-sm font-semibold">
                      {formatPrice(Number(lesson.price ?? 0))}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">{lesson.status}</p>
                    <Link
                      href={`/teachers/${lesson.teacher.slug}`}
                      className="mt-2 inline-block text-sm font-semibold text-brand-600"
                    >
                      Профиль репетитора
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
