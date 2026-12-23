'use client';

import Link from 'next/link';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function TeacherSettingsPage() {
  return (
    <DashboardLayout role="TEACHER">
      <div><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Account</p><h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1></div>
      <Card className="premium-card mt-8 max-w-2xl"><CardHeader><CardTitle>Teaching account</CardTitle></CardHeader><CardContent className="space-y-4">
        <p className="text-sm text-slate-500">Manage your public profile and recurring availability.</p>
        <div className="flex flex-wrap gap-3"><Link href="/teacher/profile"><Button>Edit profile</Button></Link><Link href="/teacher/schedule"><Button variant="secondary">Edit schedule</Button></Link></div>
      </CardContent></Card>
    </DashboardLayout>
  );
}
