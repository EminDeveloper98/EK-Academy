'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi } from '@/api/dashboard.api';

export default function StudentLessonsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['student-lessons'],
    queryFn: () => studentApi.getLessons(),
  });
  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Обучение</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Мои уроки</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>История уроков</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : isError ? (
            <p className="text-sm text-red-600">Не удалось загрузить уроки.</p>
          ) : !data || data.length === 0 ? (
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
            <p className="text-sm text-slate-500">{data.length} записей уроков найдено.</p>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
