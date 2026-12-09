'use client';

import { Search, CalendarCheck, TrendingUp } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Search,
    title: 'Найдите репетитора',
    description: 'Сравните анкеты, языки, опыт, рейтинги и почасовые ставки.',
  },
  {
    number: '02',
    icon: CalendarCheck,
    title: 'Забронируйте удобный урок',
    description: 'Выберите свободное время и начните с индивидуального занятия.',
  },
  {
    number: '03',
    icon: TrendingUp,
    title: 'Достигайте устойчивого прогресса',
    description:
      'Продолжайте учиться последовательно и отслеживайте свои завершенные уроки и цели.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-[var(--border)] bg-[var(--card)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
            Просто по дизайну
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Как работает EK Academy
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.number} className="premium-card rounded-xl p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.18em] text-slate-400">
                  {step.number}
                </span>
                <step.icon className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="mt-8 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
