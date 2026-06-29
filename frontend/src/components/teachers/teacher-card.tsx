import Link from 'next/link';
import Image from 'next/image';
import { Star, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import type { TeacherListItem } from '@/types';

interface TeacherCardProps {
  teacher: TeacherListItem;
}

export function TeacherCard({ teacher }: TeacherCardProps) {
  return (
    <Link href={`/teachers/${teacher.slug}`}>
      <Card className="group rich-card overflow-hidden transition-all duration-300 hover:-translate-y-1">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
              {teacher.avatar ? (
                <Image
                  src={teacher.avatar}
                  alt={teacher.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand-100 text-xl font-bold text-brand-600">
                  {teacher.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold text-slate-900 dark:text-white">{teacher.name}</h3>
              <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{teacher.headline}</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
                  <span className="text-sm font-semibold">{teacher.rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-slate-400">({teacher.reviewCount} отзывов)</span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-600" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {teacher.languages.slice(0, 3).map((lang) => (
              <span
                key={lang.id}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {lang.flag} {lang.name}
              </span>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {formatPrice(teacher.hourlyRate)}
              <span className="text-sm font-normal text-slate-500">/час</span>
            </span>
            <span className="text-xs text-slate-400">{teacher.studentCount} учеников</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
