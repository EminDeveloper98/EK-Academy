import Link from 'next/link';
import { TeacherCard } from '@/components/teachers/teacher-card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import type { TeacherListItem } from '@/types';

interface FeaturedTeachersProps {
  teachers: TeacherListItem[];
}

export function FeaturedTeachers({ teachers }: FeaturedTeachersProps) {
  return (
    <section className="bg-surface-muted py-20 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Лучшие преподаватели
            </h2>
            <p className="mt-3 text-lg text-slate-500">
              Проверенные эксперты с высочайшими оценками
            </p>
          </div>
          <Link href="/teachers">
            <Button variant="outline">
              Все преподаватели
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <TeacherCard key={teacher.id} teacher={teacher} />
          ))}
        </div>
      </div>
    </section>
  );
}
