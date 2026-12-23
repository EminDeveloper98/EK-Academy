'use client';

import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { bookingsApi } from '@/api/dashboard.api';

interface TeacherBooking { id: string; student?: { id: string; user: { firstName: string; lastName: string } } }

export default function TeacherStudentsPage() {
  const bookingsQuery = useQuery({ queryKey: ['teacher-students'], queryFn: bookingsApi.getAll });
  const bookings = (bookingsQuery.data ?? []) as TeacherBooking[];
  const students = Array.from(new Map(bookings.filter((booking) => booking.student).map((booking) => [booking.student!.id, booking.student!])).values());

  return (
    <DashboardLayout role="TEACHER">
      <div><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Learners</p><h1 className="mt-1 font-display text-3xl font-semibold">Students</h1></div>
      <Card className="premium-card mt-8"><CardHeader><CardTitle>Students with bookings</CardTitle></CardHeader><CardContent>
        {bookingsQuery.isLoading ? <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" /> : students.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center"><Users className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 font-semibold">No students with bookings yet</p></div>
        ) : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{students.map((student) => <article key={student.id} className="rounded-lg border border-[var(--border)] p-4"><p className="font-semibold">{student.user.firstName} {student.user.lastName}</p></article>)}</div>}
      </CardContent></Card>
    </DashboardLayout>
  );
}
