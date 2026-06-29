import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Language } from '@/types';

interface LanguagesSectionProps {
  languages: Language[];
}

export function LanguagesSection({ languages }: LanguagesSectionProps) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Выберите язык обучения
          </h2>
          <p className="mt-4 text-lg text-slate-500">
            Более {languages.reduce((sum, l) => sum + l.teacherCount, 0)} преподавателей ждут вас
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((lang) => (
            <Link
              key={lang.id}
              href={`/teachers?languageId=${lang.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-brand-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
            >
              <span className="text-3xl">{lang.flag}</span>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white">{lang.name}</h3>
                <p className="text-sm text-slate-500">{lang.teacherCount} преподавателей</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-600" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
