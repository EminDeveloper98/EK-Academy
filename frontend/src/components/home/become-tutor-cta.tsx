import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function BecomeTutorCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-slate-950">
          <div className="grid items-center gap-10 px-6 py-10 sm:px-10 md:grid-cols-[1fr_.75fr] md:px-12 lg:px-16">
            <div>
              <p className="text-sm font-semibold text-brand-300">Для опытных репетиторов</p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
                Превратите свой опыт в значимые уроки.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
                Создайте профессиональный профиль, управляйте своим расписанием и общайтесь с
                учениками, которые соответствуют вашим целям преподавания.
              </p>
              <Link href="/register?role=TEACHER" className="mt-7 inline-block">
                <Button size="lg">
                  Стать преподавателем
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm font-semibold text-slate-400">
                Рабочее пространство репетитора
              </p>
              {[
                'Профессиональный публичный профиль',
                'Гибкий график уроков',
                'Панель управления для каждой роли',
              ].map((item) => (
                <p key={item} className="mt-4 flex items-center gap-3 text-sm text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-950 text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
