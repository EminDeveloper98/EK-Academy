'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar, BookOpen, Heart, Bell, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi } from '@/api/dashboard.api';
import { formatDateTime } from '@/lib/utils';

export default function StudentDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: studentApi.getDashboard,
  });

  if (isLoading)
    return (
      <DashboardLayout role="STUDENT">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      </DashboardLayout>
    );

  if (isError || !data)
    return (
      <DashboardLayout role="STUDENT">
        <Card>
          <CardContent>
            <p className="text-red-600">Unable to load your dashboard.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );

  const stats = [
    { label: 'Total lessons', value: data.stats.totalLessons, icon: BookOpen },
    { label: 'Completed', value: data.stats.completedLessons, icon: Calendar },
    { label: 'Upcoming', value: data.stats.upcomingCount, icon: Clock },
    { label: 'Favorites', value: data.stats.favoritesCount, icon: Heart },
  ];

  return (
    <DashboardLayout role="STUDENT">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">
            Student workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            Good to see you, {data.profile.firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here’s what is happening with your learning.
          </p>
        </div>
        <Link href="/teachers">
          <Button>
            Find a tutor <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="premium-card">
            <CardContent className="flex items-center gap-4 py-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
        <Card className="premium-card">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming lessons</CardTitle>
              <p className="mt-1 text-sm text-slate-500">Your next scheduled sessions</p>
            </div>
            <Calendar className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            {data.upcomingLessons.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border)] py-10 text-center">
                <Calendar className="mx-auto h-7 w-7 text-slate-300" />
                <p className="mt-3 font-medium">No upcoming lessons</p>
                <Link
                  href="/teachers"
                  className="mt-2 inline-block text-sm font-semibold text-brand-600"
                >
                  Browse tutors
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data.upcomingLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{lesson.title || 'Language lesson'}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {lesson.teacher.name} · {formatDateTime(lesson.startTime)}
                      </p>
                    </div>
                    <Link
                      href={`/teachers/${lesson.teacher.slug}`}
                      className="ml-3 text-sm font-semibold text-brand-600"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="premium-card">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Notifications</CardTitle>
              <p className="mt-1 text-sm text-slate-500">Recent updates</p>
            </div>
            <Bell className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            {data.notifications.length === 0 ? (
              <div className="rounded-lg bg-slate-50 py-8 text-center text-sm text-slate-500 dark:bg-slate-900">
                You’re all caught up
              </div>
            ) : (
              <div className="space-y-3">
                {data.notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification.id}
                    className="rounded-lg border border-[var(--border)] p-3"
                  >
                    <p className="text-sm font-semibold">{notification.title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{notification.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
