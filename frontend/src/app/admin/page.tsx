'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, GraduationCap, BookOpen, Star } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminApi } from '@/api/dashboard.api';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
  });

  if (isLoading) {
    return (
      <DashboardLayout role="ADMIN">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </DashboardLayout>
    );
  }

  if (isError || !data) {
    return (
      <DashboardLayout role="ADMIN">
        <p className="text-red-500">Не удалось загрузить данные</p>
      </DashboardLayout>
    );
  }

  const stats = [
    { label: 'Пользователей', value: data.stats.totalUsers, icon: Users },
    { label: 'Преподавателей', value: data.stats.totalTeachers, icon: GraduationCap },
    { label: 'Учеников', value: data.stats.totalStudents, icon: Users },
    { label: 'Уроков', value: data.stats.totalLessons, icon: BookOpen },
    { label: 'Отзывов', value: data.stats.totalReviews, icon: Star },
    { label: 'На модерации', value: data.stats.pendingTeachers, icon: GraduationCap },
  ];

  return (
    <DashboardLayout role="ADMIN">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Панель администратора</h1>
        <p className="mt-1 text-slate-500">Управление платформой EK Academy</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                  <stat.icon className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Недавние пользователи</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="pb-3 text-left font-medium text-slate-500">Имя</th>
                    <th className="pb-3 text-left font-medium text-slate-500">Email</th>
                    <th className="pb-3 text-left font-medium text-slate-500">Роль</th>
                    <th className="pb-3 text-left font-medium text-slate-500">Дата</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentUsers.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-3 font-medium">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="py-3 text-slate-500">{user.email}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
