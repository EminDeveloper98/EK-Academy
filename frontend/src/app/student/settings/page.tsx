'use client';

import { ShieldCheck, UserRound } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentSettingsPage() {
  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Account</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Card className="premium-card">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              <UserRound className="h-5 w-5" />
            </div>
            <CardTitle className="mt-4">Profile</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm leading-6 text-slate-500">
              Your personal information is managed through your authenticated account.
            </p>
          </CardContent>
        </Card>
        <Card className="premium-card">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <CardTitle className="mt-4">Security</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm leading-6 text-slate-500">
              Account sessions and authentication are handled securely by EK Academy.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
