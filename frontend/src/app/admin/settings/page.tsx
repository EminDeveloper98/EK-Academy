'use client';

import { ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminSettingsPage() {
  return (
    <DashboardLayout role="ADMIN">
      <div><p className="text-sm font-medium text-brand-600 dark:text-brand-300">System</p><h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1></div>
      <Card className="premium-card mt-8 max-w-2xl"><CardHeader><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><ShieldCheck className="h-5 w-5" /></div><CardTitle className="mt-4">Administrative security</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-slate-500">Administrative role changes and account deactivation are protected by server-side authorization. Use the Users and Teachers pages for managed account operations.</p></CardContent></Card>
    </DashboardLayout>
  );
}
