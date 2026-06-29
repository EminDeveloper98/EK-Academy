'use client';

import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentSettingsPage() {
  return (
    <DashboardLayout role="STUDENT">
      <Card>
        <CardHeader>
          <CardTitle>Настройки</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500">Управление профилем и безопасностью аккаунта</p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
