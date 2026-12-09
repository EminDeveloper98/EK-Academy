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
import { languagesApi } from '@/api/catalog.api';

function TeachersContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [languageId, setLanguageId] = useState(searchParams.get('languageId') || '');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'reviews'>('rating');
  const [page, setPage] = useState(1);
  const { data: languages } = useQuery({ queryKey: ['languages'], queryFn: languagesApi.getAll });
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
    <main className="min-h-[70vh]">
      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
            Tutor marketplace
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Find your ideal tutor
          </h1>
          <p className="mt-3 max-w-2xl text-slate-500">
            {data?.pagination.total ?? 'Browse'} qualified tutors and compare their languages,
            experience, and rates.
          </p>

          <div className="mt-8 grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 lg:grid-cols-[1fr_220px_180px]">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search tutors"
                className="pl-10"
              />
            </div>
            <select
              value={languageId}
              onChange={(event) => {
                setLanguageId(event.target.value);
                setPage(1);
              }}
              className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 text-sm outline-none focus:border-brand-500"
            >
              <option value="">All languages</option>
              {languages?.map((language) => (
                <option key={language.id} value={language.id}>
                  {language.flag} {language.name}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as 'rating' | 'price' | 'reviews')}
              className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 text-sm outline-none focus:border-brand-500"
            >
              <option value="rating">Top rated</option>
              <option value="price">Lowest price</option>
              <option value="reviews">Most reviews</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-slate-900"
              />
            ))}
          </div>
        )}
        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            Tutors could not be loaded. Please ensure the API server is running.
          </div>
        )}
        {data && data.teachers.length === 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-16 text-center">
            <SlidersHorizontal className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-4 font-semibold">No tutors found</p>
            <p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p>
          </div>
        )}
        {data && data.teachers.length > 0 && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.teachers.map((teacher) => (
                <TeacherCard key={teacher.id} teacher={teacher} />
              ))}
            </div>
            {data.pagination.totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                <Button
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  Previous
                </Button>
                <span className="flex h-11 items-center px-3 text-sm text-slate-500">
                  {page} / {data.pagination.totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={page === data.pagination.totalPages}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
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
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <Suspense
        fallback={<div className="py-20 text-center text-slate-500">Loading tutors...</div>}
      >
        <TeachersContent />
      </Suspense>
      <Footer />
    </div>
  );
}
