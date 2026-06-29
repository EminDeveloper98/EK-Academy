'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, Star, DollarSign } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { teacherApi } from '@/api/dashboard.api';
import { formatPrice } from '@/lib/utils';

export default function TeacherDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['teacher-dashboard'],
    queryFn: teacherApi.getDashboard,
  });

  if (isLoading) {
    return (
      <DashboardLayout role="TEACHER">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </DashboardLayout>
    );
  }

  if (isError || !data) {
    return (
      <DashboardLayout role="TEACHER">
        <p className="text-red-500">Не удалось загрузить данные</p>
      </DashboardLayout>
    );
  }

  const stats = [
    { label: 'Учеников', value: data.stats.studentCount, icon: Users },
    { label: 'Уроков', value: data.stats.lessonCount, icon: BookOpen },
    { label: 'Рейтинг', value: data.stats.rating.toFixed(1), icon: Star },
    { label: 'Доход', value: formatPrice(data.stats.totalEarnings), icon: DollarSign },
  ];

  return (
    <DashboardLayout role="TEACHER">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Кабинет преподавателя
        </h1>
        <p className="mt-1 text-slate-500">
          {data.profile.firstName} {data.profile.lastName}
          {!data.profile.isApproved && (
            <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
              Ожидает подтверждения
            </span>
          )}
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950">
                  <stat.icon className="h-6 w-6 text-teal-600" />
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
              <CardTitle>Статистика</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Завершённых уроков</span>
                <span className="font-medium">{data.stats.completedLessons}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ожидающих бронирований</span>
                <span className="font-medium">{data.stats.pendingBookings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Отзывов</span>
                <span className="font-medium">{data.stats.reviewCount}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Быстрые действия</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <a href="/teacher/schedule" className="block text-brand-600 hover:underline">
                → Управление расписанием
              </a>
              <a href="/teacher/profile" className="block text-brand-600 hover:underline">
                → Редактировать профиль
              </a>
              <a href="/teacher/lessons" className="block text-brand-600 hover:underline">
                → Просмотреть уроки
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
