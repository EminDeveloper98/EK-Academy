'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, GraduationCap, BookOpen, Star, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminApi } from '@/api/dashboard.api';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
  });
  if (isLoading)
    return (
      <DashboardLayout role="ADMIN">
        <div className="h-72 animate-pulse rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-slate-900" />
      </DashboardLayout>
    );
  if (isError || !data)
    return (
      <DashboardLayout role="ADMIN">
        <Card>
          <CardContent>
            <p className="text-red-600">Unable to load administration data.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );

  const stats = [
    { label: 'Users', value: data.stats.totalUsers, icon: Users },
    { label: 'Tutors', value: data.stats.totalTeachers, icon: GraduationCap },
    { label: 'Students', value: data.stats.totalStudents, icon: Users },
    { label: 'Lessons', value: data.stats.totalLessons, icon: BookOpen },
    { label: 'Reviews', value: data.stats.totalReviews, icon: Star },
    { label: 'Pending approval', value: data.stats.pendingTeachers, icon: AlertCircle },
  ];

  return (
    <DashboardLayout role="ADMIN">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Administration</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Platform overview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor platform activity and recent accounts.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="premium-card">
            <CardContent className="flex items-center gap-4 py-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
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
      <Card className="premium-card mt-6">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent users</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Newest platform accounts</p>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 font-semibold">Name</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.recentUsers.map((user) => (
                <tr key={user.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-4 font-semibold">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="py-4 text-slate-500">{user.email}</td>
                  <td className="py-4">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-slate-800">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className={user.isActive ? 'text-emerald-600' : 'text-amber-600'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 text-slate-500">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
