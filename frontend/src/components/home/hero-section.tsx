'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, Search, ShieldCheck, Video } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    router.push(search ? `/teachers?search=${encodeURIComponent(search)}` : '/teachers');
  };

  return (
    <section className="surface-grid relative overflow-hidden border-b border-[var(--border)]">
      <div className="absolute left-[65%] top-[-220px] h-[480px] w-[480px] rounded-full bg-brand-100/50 blur-3xl dark:bg-brand-950/30" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Личное онлайн-обучение языкам
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[64px]">
            Учите язык с преподавателем, который вас понимает.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Сравните опытных репетиторов, выберите удобное время и развивайте уверенность на
            целенаправленных индивидуальных занятиях.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-xl flex-col gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] p-2 shadow-lg shadow-slate-900/5 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск по языку или репетитору"
                className="border-0 pl-10 shadow-none focus:ring-0"
              />
            </div>
            <Button type="submit" size="lg" className="sm:min-w-40">
              Найти репетитора <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Проверенные профили
            </span>
            <span className="flex items-center gap-2">
              <Video className="h-4 w-4 text-brand-600" />
              Живые онлайн-уроки
            </span>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <div className="premium-card ml-auto aspect-[4/4.4] w-full max-w-[460px] overflow-hidden rounded-2xl bg-[var(--card)] p-5">
            <div className="relative h-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900">
              <div className="absolute inset-0 surface-grid opacity-70" />
              <div className="absolute left-6 top-6 w-[72%] rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Урок сегодня
                </p>
                <p className="mt-3 text-xl font-bold">Практика разговорной речи</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    EK
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Ваш репетитор по языку</p>
                    <p className="text-xs text-slate-500">Онлайн · 60 мин</p>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-6 right-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xl">
                <p className="text-xs text-slate-500">Следующее занятие</p>
                <p className="mt-1 font-bold">Выберите время</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
