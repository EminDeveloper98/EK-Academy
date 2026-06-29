'use client';

import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentLessonsPage() {
  return (
    <DashboardLayout role="STUDENT">
      <Card>
        <CardHeader>
          <CardTitle>Мои уроки</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500">Здесь отображаются ваши уроки из API /student/lessons</p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
