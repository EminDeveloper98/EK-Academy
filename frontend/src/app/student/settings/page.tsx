'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usersApi } from '@/api/dashboard.api';
import { getErrorMessage } from '@/lib/api-client';

const profileSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  phone: z.string().max(30),
  avatar: z.union([z.literal(''), z.string().url()]),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function StudentSettingsPage() {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ['user-profile'],
    queryFn: usersApi.getProfile,
  });
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', avatar: '' },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    form.reset({
      firstName: String(profileQuery.data.firstName ?? ''),
      lastName: String(profileQuery.data.lastName ?? ''),
      phone: String(profileQuery.data.phone ?? ''),
      avatar: String(profileQuery.data.avatar ?? ''),
    });
  }, [profileQuery.data, form]);

  const mutation = useMutation({
    mutationFn: (data: ProfileFormData) =>
      usersApi.updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        ...(data.avatar ? { avatar: data.avatar } : {}),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      await queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
    },
  });

  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Account</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1>
      </div>
      <Card className="premium-card mt-8 max-w-2xl">
        <CardHeader>
          <CardTitle>Profile information</CardTitle>
        </CardHeader>
        <CardContent>
          {profileQuery.isLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : profileQuery.isError ? (
            <p role="alert" className="text-sm text-red-600">
              Unable to load profile.
            </p>
          ) : (
            <form
              onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" className="mt-2" {...form.register('firstName')} />
                </div>
                <div>
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" className="mt-2" {...form.register('lastName')} />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" className="mt-2" {...form.register('phone')} />
              </div>
              <div>
                <Label htmlFor="avatar">Avatar URL</Label>
                <Input id="avatar" type="url" className="mt-2" {...form.register('avatar')} />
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
                {mutation.isPending ? 'Saving…' : 'Save changes'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
