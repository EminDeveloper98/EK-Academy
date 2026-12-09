import Link from 'next/link';
import Image from 'next/image';
import { Star, ChevronRight, Users, BookOpen } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import type { TeacherListItem } from '@/types';

export function TeacherCard({ teacher }: { teacher: TeacherListItem }) {
  return (
    <Link href={`/teachers/${teacher.slug}`} className="group block">
      <article className="premium-card h-full overflow-hidden rounded-xl">
        <div className="p-5">
          <div className="flex items-start gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              {teacher.avatar ? (
                <Image
                  src={teacher.avatar}
                  alt={teacher.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand-50 text-xl font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  {teacher.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-bold tracking-tight">{teacher.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">
                    {teacher.headline || 'Language tutor'}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-600" />
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                  {teacher.rating.toFixed(1)}
                </span>
                <span className="text-slate-400">({teacher.reviewCount})</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {teacher.languages.slice(0, 3).map((language) => (
              <span
                key={language.id}
                className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {language.flag} {language.name}
              </span>
            ))}
          </div>

          <div className="mt-5 flex items-end justify-between border-t border-[var(--border)] pt-4">
            <div>
              <p className="text-lg font-bold">
                {formatPrice(teacher.hourlyRate)}
                <span className="text-sm font-normal text-slate-500"> / hour</span>
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {teacher.studentCount}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {teacher.lessonCount}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
