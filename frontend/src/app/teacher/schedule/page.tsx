'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getErrorMessage } from '@/lib/api-client';
import { teacherApi } from '@/api/dashboard.api';

type ScheduleDraft = {
  key: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TeacherSchedulePage() {
  const queryClient = useQueryClient();
  const nextKey = useRef(0);
  const [schedules, setSchedules] = useState<ScheduleDraft[]>([]);
  const scheduleQuery = useQuery({
    queryKey: ['teacher-schedule'],
    queryFn: teacherApi.getSchedule,
  });

  useEffect(() => {
    if (!scheduleQuery.data) return;
    setSchedules(
      scheduleQuery.data.map((schedule) => ({
        key: schedule.id,
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      })),
    );
  }, [scheduleQuery.data]);

  const mutation = useMutation({
    mutationFn: () =>
      teacherApi.updateSchedule(
        schedules.map(({ dayOfWeek, startTime, endTime }) => ({
          dayOfWeek,
          startTime,
          endTime,
        })),
      ),
    onSuccess: async (data) => {
      queryClient.setQueryData(['teacher-schedule'], data);
      await queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] });
    },
  });

  const addInterval = () => {
    nextKey.current += 1;
    setSchedules((current) => [
      ...current,
      { key: `new-${nextKey.current}`, dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
    ]);
  };

  const updateInterval = (key: string, field: keyof Omit<ScheduleDraft, 'key'>, value: string) => {
    setSchedules((current) =>
      current.map((schedule) =>
        schedule.key === key
          ? { ...schedule, [field]: field === 'dayOfWeek' ? Number(value) : value }
          : schedule,
      ),
    );
  };

  return (
    <DashboardLayout role="TEACHER">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Availability</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Teaching schedule</h1>
        <p className="mt-2 text-sm text-slate-500">
          Set recurring weekly time windows. Timezone-aware booking matching is not configured yet.
        </p>
      </div>
      <Card className="premium-card mt-8 max-w-4xl">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Weekly availability</CardTitle>
          <Button type="button" variant="secondary" onClick={addInterval}>
            <CalendarPlus className="h-4 w-4" /> Add time
          </Button>
        </CardHeader>
        <CardContent>
          {scheduleQuery.isLoading ? (
            <div className="h-40 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : scheduleQuery.isError ? (
            <p role="alert" className="text-sm text-red-600">
              {getErrorMessage(scheduleQuery.error)}
            </p>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                mutation.mutate();
              }}
            >
              {schedules.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[var(--border)] p-8 text-center text-sm text-slate-500">
                  No availability set. Add a time window to get started.
                </p>
              ) : (
                <div className="space-y-3">
                  {schedules.map((schedule) => (
                    <div key={schedule.key} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                      <label className="space-y-1 text-sm font-medium">
                        Day
                        <select
                          value={schedule.dayOfWeek}
                          onChange={(event) =>
                            updateInterval(schedule.key, 'dayOfWeek', event.target.value)
                          }
                          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3"
                        >
                          {weekdays.map((day, index) => (
                            <option key={day} value={index}>
                              {day}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1 text-sm font-medium">
                        Starts
                        <input
                          type="time"
                          required
                          value={schedule.startTime}
                          onChange={(event) =>
                            updateInterval(schedule.key, 'startTime', event.target.value)
                          }
                          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3"
                        />
                      </label>
                      <label className="space-y-1 text-sm font-medium">
                        Ends
                        <input
                          type="time"
                          required
                          value={schedule.endTime}
                          onChange={(event) =>
                            updateInterval(schedule.key, 'endTime', event.target.value)
                          }
                          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3"
                        />
                      </label>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${weekdays[schedule.dayOfWeek]} availability`}
                          onClick={() =>
                            setSchedules((current) =>
                              current.filter((entry) => entry.key !== schedule.key),
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {mutation.isError && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {getErrorMessage(mutation.error)}
                </p>
              )}
              {mutation.isSuccess && (
                <p role="status" className="mt-4 text-sm text-emerald-700">
                  Schedule saved.
                </p>
              )}
              <Button type="submit" className="mt-6" disabled={mutation.isPending}>
                {mutation.isPending ? 'Saving…' : 'Save schedule'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
