'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useState, Suspense } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { TeacherCard } from '@/components/teachers/teacher-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { teachersApi } from '@/api/teachers.api';
import { languagesApi, categoriesApi } from '@/api/catalog.api';

function TeachersContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [languageId, setLanguageId] = useState(searchParams.get('languageId') || '');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'reviews'>('rating');
  const [page, setPage] = useState(1);

  const { data: languages } = useQuery({
    queryKey: ['languages'],
    queryFn: languagesApi.getAll,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['teachers', { search, languageId, sortBy, page }],
    queryFn: () =>
      teachersApi.getAll({
        search: search || undefined,
        languageId: languageId || undefined,
        sortBy,
        sortOrder: sortBy === 'price' ? 'asc' : 'desc',
        page,
        limit: 12,
      }),
  });

  return (
      <main className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Найти репетитора
            </h1>
            <p className="mt-3 text-lg text-slate-500">
              {data?.pagination.total ?? '...'} преподавателей готовы помочь вам
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Поиск по имени или специализации..."
                className="pl-12"
              />
            </div>
            <select
              value={languageId}
              onChange={(e) => {
                setLanguageId(e.target.value);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">Все языки</option>
              {languages?.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rating' | 'price' | 'reviews')}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="rating">По рейтингу</option>
              <option value="price">По цене</option>
              <option value="reviews">По отзывам</option>
            </select>
          </div>

          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950">
              <p className="text-red-600 dark:text-red-400">
                Не удалось загрузить преподавателей. Убедитесь, что сервер запущен.
              </p>
            </div>
          )}

          {data && data.teachers.length === 0 && (
            <div className="rounded-2xl border border-slate-200 p-12 text-center dark:border-slate-800">
              <SlidersHorizontal className="mx-auto h-12 w-12 text-slate-300" />
              <p className="mt-4 text-lg font-medium text-slate-600">Преподаватели не найдены</p>
              <p className="mt-2 text-slate-500">Попробуйте изменить параметры поиска</p>
            </div>
          )}

          {data && data.teachers.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.teachers.map((teacher) => (
                  <TeacherCard key={teacher.id} teacher={teacher} />
                ))}
              </div>

              {data.pagination.totalPages > 1 && (
                <div className="mt-10 flex justify-center gap-2">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Назад
                  </Button>
                  <span className="flex items-center px-4 text-sm text-slate-500">
                    {page} / {data.pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page === data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Далее
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
  );
}

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-mesh dark:bg-slate-950">
      <Header />
      <Suspense fallback={<div className="py-20 text-center">Загрузка...</div>}>
        <TeachersContent />
      </Suspense>
      <Footer />
    </div>
  );
}
