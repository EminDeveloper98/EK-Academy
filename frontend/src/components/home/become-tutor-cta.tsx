import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function BecomeTutorCta() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-teal-400 to-emerald-500">
          <div className="grid items-center gap-8 p-8 md:grid-cols-2 md:p-12 lg:p-16">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Станьте преподавателем
              </h2>
              <p className="mt-4 text-lg text-slate-800">
                Делитесь знаниями, находите новых учеников и зарабатывайте на своём опыте.
              </p>
              <ul className="mt-6 space-y-2 text-slate-800">
                <li>• Находите новых учеников</li>
                <li>• Развивайте свой бизнес</li>
                <li>• Получайте оплату безопасно</li>
              </ul>
              <Link href="/register?role=TEACHER" className="mt-8 inline-block">
                <Button className="bg-slate-900 text-white hover:bg-slate-800">
                  Стать преподавателем
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="hidden items-center justify-center md:flex">
              <div className="h-64 w-64 rounded-full bg-white/20 backdrop-blur-sm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
