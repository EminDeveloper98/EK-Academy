'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, Star, DollarSign, Calendar, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { teacherApi } from '@/api/dashboard.api';
import { formatPrice } from '@/lib/utils';

export default function TeacherDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['teacher-dashboard'],
    queryFn: teacherApi.getDashboard,
  });
  if (isLoading)
    return (
      <DashboardLayout role="TEACHER">
        <div className="h-72 animate-pulse rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-slate-900" />
      </DashboardLayout>
    );
  if (isError || !data)
    return (
      <DashboardLayout role="TEACHER">
        <Card>
          <CardContent>
            <p className="text-red-600">Unable to load your dashboard.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );

  const stats = [
    { label: 'Students', value: data.stats.studentCount, icon: Users },
    { label: 'Lessons', value: data.stats.lessonCount, icon: BookOpen },
    { label: 'Rating', value: data.stats.rating.toFixed(1), icon: Star },
    { label: 'Earnings', value: formatPrice(data.stats.totalEarnings), icon: DollarSign },
  ];

  return (
    <DashboardLayout role="TEACHER">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Tutor workspace</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            Welcome, {data.profile.firstName}
          </h1>
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            {data.profile.isApproved ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Approved profile
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                <AlertCircle className="h-3 w-3" />
                Pending approval
              </span>
            )}
          </div>
        </div>
        <Link href="/teacher/schedule">
          <Button variant="secondary">
            <Calendar className="h-4 w-4" />
            Manage schedule
          </Button>
        </Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="premium-card">
            <CardContent className="flex items-center gap-4 py-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="premium-card">
          <CardHeader>
            <CardTitle>Lesson activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <span className="text-sm text-slate-500">Completed lessons</span>
              <span className="font-bold">{data.stats.completedLessons}</span>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <span className="text-sm text-slate-500">Pending bookings</span>
              <span className="font-bold">{data.stats.pendingBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Student reviews</span>
              <span className="font-bold">{data.stats.reviewCount}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="premium-card">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link
              href="/teacher/profile"
              className="flex h-11 items-center justify-between rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
            >
              Edit public profile
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              href="/teacher/schedule"
              className="flex h-11 items-center justify-between rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
            >
              Update availability
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              href="/teacher/lessons"
              className="flex h-11 items-center justify-between rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
            >
              Review lessons
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
