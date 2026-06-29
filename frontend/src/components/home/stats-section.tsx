import type { PlatformStats } from '@/types';

interface StatsSectionProps {
  stats: PlatformStats;
}

export function StatsSection({ stats }: StatsSectionProps) {
  const items = [
    { value: `${stats.totalTeachers}+`, label: 'Опытных преподавателей' },
    { value: `${stats.totalReviews}+`, label: 'Отзывов учеников' },
    { value: stats.averageRating.toFixed(1), label: 'Средний рейтинг', suffix: '★★★★★' },
    { value: `${stats.totalLessons}+`, label: 'Проведённых уроков' },
  ];

  return (
    <section className="border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
                {item.value}
                {item.suffix && (
                  <span className="ml-1 text-lg text-gold-400">{item.suffix}</span>
                )}
              </p>
              <p className="mt-2 text-sm text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
