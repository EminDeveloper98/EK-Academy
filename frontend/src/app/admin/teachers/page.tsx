'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/dashboard.api';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AdminTeacher {
  id: string;
  isApproved: boolean;
  headline: string | null;
  user: { firstName: string; lastName: string; email: string };
}

export default function AdminTeachersPage() {
  const queryClient = useQueryClient();
  const teachersQuery = useQuery({
    queryKey: ['admin-teachers'],
    queryFn: () => adminApi.getTeachers(),
  });
  const approval = useMutation({
    mutationFn: (teacherId: string) => adminApi.approveTeacher(teacherId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-teachers'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
  const result = teachersQuery.data as { teachers?: AdminTeacher[] } | undefined;
  const teachers = result?.teachers ?? [];

  return (
    <DashboardLayout role="ADMIN">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Moderation</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Teachers</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>Teacher applications</CardTitle>
        </CardHeader>
        <CardContent>
          {teachersQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : teachers.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No teacher applications found.
            </p>
          ) : (
            <div className="space-y-3">
              {teachers.map((teacher) => (
                <article
                  key={teacher.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border)] p-4"
                >
                  <div>
                    <p className="font-semibold">
                      {teacher.user.firstName} {teacher.user.lastName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{teacher.user.email}</p>
                  </div>
                  {teacher.isApproved ? (
                    <span className="text-sm font-semibold text-emerald-600">Approved</span>
                  ) : (
                    <Button
                      size="sm"
                      disabled={approval.isPending}
                      onClick={() => approval.mutate(teacher.id)}
                    >
                      Approve
                    </Button>
                  )}
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
