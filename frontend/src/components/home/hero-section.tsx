'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    router.push(`/teachers${params}`);
  };

  return (
    <section className="relative overflow-hidden bg-hero">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              🎓 Образование нового поколения
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Учитесь быстрее с лучшим преподавателем
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-indigo-100">
              Индивидуальные уроки с проверенными репетиторами. Выберите язык, найдите идеального
              наставника и начните свой путь к свободному владению языком.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Какой язык хотите изучать?"
                  className="h-13 border-0 bg-white pl-12 text-base shadow-xl"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-13 bg-slate-900 text-white shadow-xl hover:bg-slate-800"
              >
                Найти репетитора
                <ArrowRight className="h-5 w-5" />
              </Button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative mx-auto w-full max-w-md">
              <div className="glass-card animate-float rounded-3xl p-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-500" />
                  <div>
                    <p className="font-bold text-slate-900">Sarah Johnson</p>
                    <p className="text-sm text-slate-500">English tutor · ⭐ 4.9</p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-center text-white">
                  <p className="text-sm text-slate-400">Следующий урок</p>
                  <p className="mt-1 text-lg font-bold">Сегодня, 15:00</p>
                </div>
              </div>
              <div className="absolute -right-4 -top-4 rounded-2xl bg-gold-400 px-4 py-2 text-sm font-bold text-slate-900 shadow-lg">
                +96% прогресс
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
