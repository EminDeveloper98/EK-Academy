'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi } from '@/api/student.api';

interface FavoriteItem {
  id: string;
  teacher: {
    id: string;
    slug: string;
    rating: number;
    hourlyRate: number;
    user: { firstName: string; lastName: string; avatar: string | null };
  };
}

export default function StudentFavoritesPage() {
  const queryClient = useQueryClient();
  const favoritesQuery = useQuery({
    queryKey: ['student-favorites'],
    queryFn: studentApi.getFavorites,
  });
  const removal = useMutation({
    mutationFn: (teacherId: string) => studentApi.removeFavorite(teacherId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['student-favorites'] });
      await queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
    },
  });

  const favorites = (favoritesQuery.data ?? []) as FavoriteItem[];

  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Saved teachers</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Favorites</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>Favorite tutors</CardTitle>
        </CardHeader>
        <CardContent>
          {favoritesQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : favorites.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center">
              <Heart className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 font-semibold">No favorite tutors yet</p>
              <Link href="/teachers" className="mt-5 inline-block">
                <Button>Browse tutors</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((favorite) => (
                <article key={favorite.id} className="rounded-lg border border-[var(--border)] p-4">
                  <p className="font-semibold">
                    {favorite.teacher.user.firstName} {favorite.teacher.user.lastName}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Rating {favorite.teacher.rating.toFixed(1)}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <Link
                      href={`/teachers/${favorite.teacher.slug}`}
                      className="text-sm font-semibold text-brand-600"
                    >
                      View profile
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={removal.isPending}
                      onClick={() => removal.mutate(favorite.teacher.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
