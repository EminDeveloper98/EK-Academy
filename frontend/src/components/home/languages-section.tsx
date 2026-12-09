import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Language } from '@/types';

export function LanguagesSection({ languages }: { languages: Language[] }) {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
            Explore the marketplace
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose a language
          </h2>
          <p className="mt-3 text-slate-500">
            Discover tutors available for the language you want to learn.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((language) => (
            <Link
              key={language.id}
              href={`/teachers?languageId=${language.id}`}
              className="premium-card group flex items-center gap-4 rounded-xl p-5"
            >
              <span className="text-3xl">{language.flag}</span>
              <div className="flex-1">
                <h3 className="font-bold">{language.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{language.teacherCount} tutors</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-600" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
