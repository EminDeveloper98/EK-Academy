import type { PlatformStats } from '@/types';

export function StatsSection({ stats }: { stats: PlatformStats }) {
  const items = [
    { value: stats.totalTeachers, label: 'Verified tutors' },
    { value: stats.totalReviews, label: 'Student reviews' },
    { value: stats.averageRating ? stats.averageRating.toFixed(1) : '—', label: 'Average rating' },
    { value: stats.totalLessons, label: 'Lessons completed' },
  ];
  return (
    <section className="border-b border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={`py-8 text-center md:py-10 ${
              index > 0 ? 'border-l border-[var(--border)]' : ''
            }`}
          >
            <p className="text-2xl font-bold tracking-tight sm:text-3xl">{item.value}</p>
            <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
