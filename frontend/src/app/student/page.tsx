'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar, BookOpen, Heart, Bell } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { studentApi } from '@/api/dashboard.api';
import { formatDateTime } from '@/lib/utils';

export default function StudentDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: studentApi.getDashboard,
  });

  if (isLoading) {
    return (
      <DashboardLayout role="STUDENT">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  if (isError || !data) {
    return (
      <DashboardLayout role="STUDENT">
        <p className="text-red-500">Не удалось загрузить данные</p>
      </DashboardLayout>
    );
  }

  const stats = [
    { label: 'Всего уроков', value: data.stats.totalLessons, icon: BookOpen },
    { label: 'Завершено', value: data.stats.completedLessons, icon: Calendar },
    { label: 'Предстоящих', value: data.stats.upcomingCount, icon: Calendar },
    { label: 'Избранных', value: data.stats.favoritesCount, icon: Heart },
  ];

  return (
    <DashboardLayout role="STUDENT">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Привет, {data.profile.firstName}! 👋
        </h1>
        <p className="mt-1 text-slate-500">Ваш прогресс обучения</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
                  <stat.icon className="h-6 w-6 text-brand-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Ближайшие уроки</CardTitle>
            </CardHeader>
            <CardContent>
              {data.upcomingLessons.length === 0 ? (
                <p className="text-slate-500">Нет предстоящих уроков</p>
              ) : (
                <div className="space-y-4">
                  {data.upcomingLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                    >
                      <div>
                        <p className="font-medium">{lesson.teacher.name}</p>
                        <p className="text-sm text-slate-500">
                          {formatDateTime(lesson.startTime)}
                        </p>
                      </div>
                      <Link
                        href={`/teachers/${lesson.teacher.slug}`}
                        className="text-sm text-brand-600 hover:underline"
                      >
                        Профиль
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Уведомления</CardTitle>
              <Bell className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              {data.notifications.length === 0 ? (
                <p className="text-slate-500">Нет новых уведомлений</p>
              ) : (
                <div className="space-y-3">
                  {data.notifications.map((n) => (
                    <div key={n.id} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                      <p className="font-medium">{n.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
