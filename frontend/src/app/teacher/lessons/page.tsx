'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { bookingsApi } from '@/api/dashboard.api';
import { formatDateTime } from '@/lib/utils';

interface TeacherBooking { id: string; startTime: string; endTime: string; status: 'PENDING'|'CONFIRMED'|'CANCELLED'; student?: { user: { firstName: string; lastName: string } } }

export default function TeacherLessonsPage() {
  const queryClient = useQueryClient();
  const bookingsQuery = useQuery({ queryKey: ['teacher-bookings'], queryFn: bookingsApi.getAll });
  const action = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'confirm'|'cancel' }) => action === 'confirm' ? bookingsApi.confirm(id) : bookingsApi.cancel(id),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['teacher-bookings'] }); await queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] }); },
  });
  const bookings = (bookingsQuery.data ?? []) as TeacherBooking[];

  return (
    <DashboardLayout role="TEACHER">
      <div><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Bookings</p><h1 className="mt-1 font-display text-3xl font-semibold">Lessons</h1></div>
      <Card className="premium-card mt-8">
        <CardHeader><CardTitle>Booking requests and lessons</CardTitle></CardHeader>
        <CardContent>
          {bookingsQuery.isLoading ? <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" /> : bookings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center"><Calendar className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 font-semibold">No bookings yet</p></div>
          ) : (
            <div className="space-y-3">{bookings.map((booking) => (
              <article key={booking.id} className="flex flex-col gap-4 rounded-lg border border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-semibold">{booking.student ? `${booking.student.user.firstName} ${booking.student.user.lastName}` : 'Student'}</p><p className="mt-1 text-sm text-slate-500">{formatDateTime(booking.startTime)} – {formatDateTime(booking.endTime)}</p><p className="mt-1 text-xs font-semibold">{booking.status}</p></div>
                {booking.status === 'PENDING' && <div className="flex gap-2"><Button size="sm" onClick={() => action.mutate({ id: booking.id, action: 'confirm' })}>Confirm</Button><Button size="sm" variant="secondary" onClick={() => action.mutate({ id: booking.id, action: 'cancel' })}>Reject</Button></div>}
                {booking.status === 'CONFIRMED' && <Button size="sm" variant="secondary" onClick={() => action.mutate({ id: booking.id, action: 'cancel' })}>Cancel</Button>}
              </article>
            ))}</div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
