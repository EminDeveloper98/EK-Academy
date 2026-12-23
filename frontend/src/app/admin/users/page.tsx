'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { adminApi } from '@/api/dashboard.api';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminApi.getUsers(search || undefined),
  });
  const users = data?.users ?? [];

  return (
    <DashboardLayout role="ADMIN">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Administration</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Users</h1>
        <p className="mt-1 text-sm text-slate-500">Manage platform accounts.</p>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>All users</CardTitle>
          <div className="relative hidden w-64 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search users"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {isLoading ? (
            <div className="h-40 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : isError ? (
            <p className="text-sm text-red-600">Unable to load users.</p>
          ) : users && users.length > 0 ? (
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-sm text-slate-500">No users found.</div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
