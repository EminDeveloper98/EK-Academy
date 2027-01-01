'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage } from '@/lib/api-client';
import { teacherApi } from '@/api/dashboard.api';

const profileSchema = z.object({
  headline: z.string().max(120),
  bio: z.string().max(5000),
  videoUrl: z.union([z.literal(''), z.string().url()]),
  hourlyRate: z.coerce.number().min(0).max(10000),
  timezone: z.string().min(1).max(100),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function TeacherProfilePage() {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ['teacher-profile'],
    queryFn: teacherApi.getProfile,
  });
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { headline: '', bio: '', videoUrl: '', hourlyRate: 0, timezone: 'UTC' },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    form.reset({
      headline: profileQuery.data.headline ?? '',
      bio: profileQuery.data.bio ?? '',
      videoUrl: profileQuery.data.videoUrl ?? '',
      hourlyRate: profileQuery.data.hourlyRate,
      timezone: profileQuery.data.timezone ?? 'UTC',
    });
  }, [profileQuery.data, form]);

  const mutation = useMutation({
    mutationFn: (data: ProfileFormData) =>
      teacherApi.updateProfile({
        ...data,
        videoUrl: data.videoUrl || null,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher-profile'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] }),
      ]);
    },
  });

  return (
    <DashboardLayout role="TEACHER">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Public profile</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Edit your teaching profile</h1>
      </div>
      <Card className="premium-card mt-8 max-w-3xl">
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
        </CardHeader>
        <CardContent>
          {profileQuery.isLoading ? (
            <div className="h-72 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : profileQuery.isError ? (
            <p role="alert" className="text-sm text-red-600">
              {getErrorMessage(profileQuery.error)}
            </p>
          ) : (
            <form
              onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
              className="space-y-5"
            >
              <div>
                <Label htmlFor="headline">Headline</Label>
                <Input
                  id="headline"
                  maxLength={120}
                  className="mt-2"
                  {...form.register('headline')}
                />
                {form.formState.errors.headline && (
                  <p className="mt-1 text-sm text-red-600">
                    {form.formState.errors.headline.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="bio">Biography</Label>
                <textarea
                  id="bio"
                  rows={6}
                  maxLength={5000}
                  className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
                  {...form.register('bio')}
                />
                {form.formState.errors.bio && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.bio.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="videoUrl">Introduction video URL</Label>
                <Input id="videoUrl" type="url" className="mt-2" {...form.register('videoUrl')} />
                {form.formState.errors.videoUrl && (
                  <p className="mt-1 text-sm text-red-600">Enter a valid URL.</p>
                )}
              </div>
              <div>
                <Label htmlFor="hourlyRate">Hourly rate</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  min="0"
                  max="10000"
                  step="0.01"
                  className="mt-2"
                  {...form.register('hourlyRate')}
                />
                {form.formState.errors.hourlyRate && (
                  <p className="mt-1 text-sm text-red-600">
                    Rate must be between 0 and 10000 with at most two decimals.
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="timezone">IANA timezone</Label>
                <Input
                  id="timezone"
                  placeholder="Europe/Berlin"
                  className="mt-2"
                  {...form.register('timezone')}
                />
                {form.formState.errors.timezone && (
                  <p className="mt-1 text-sm text-red-600">Enter a valid timezone name.</p>
                )}
              </div>
              {mutation.isError && (
                <p role="alert" className="text-sm text-red-600">
                  {getErrorMessage(mutation.error)}
                </p>
              )}
              {mutation.isSuccess && (
                <p role="status" className="text-sm text-emerald-700">
                  Profile saved.
                </p>
              )}
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Saving…' : 'Save profile'}
              </Button>
              <p className="text-xs text-slate-500">
                {profileQuery.data?.isApproved
                  ? 'Your profile is approved.'
                  : 'Your profile is awaiting approval.'}
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
