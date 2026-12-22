'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { studentApi } from '@/api/student.api';
import { api } from '@/lib/api-client';

interface ReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  teacher: { slug: string; user: { firstName: string; lastName: string } };
}

export default function StudentReviewsPage() {
  const queryClient = useQueryClient();
  const reviewsQuery = useQuery({
    queryKey: ['student-reviews'],
    queryFn: studentApi.getReviews,
  });
  const deletion = useMutation({
    mutationFn: (reviewId: string) => api.delete(`/reviews/${reviewId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['student-reviews'] });
    },
  });
  const reviews = (reviewsQuery.data ?? []) as ReviewItem[];

  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Feedback</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">My reviews</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>Reviews you have written</CardTitle>
        </CardHeader>
        <CardContent>
          {reviewsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : reviews.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center">
              <Star className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 font-semibold">No reviews yet</p>
              <p className="mt-1 text-sm text-slate-500">
                You can review eligible completed lessons.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <article key={review.id} className="rounded-lg border border-[var(--border)] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">
                        {review.teacher.user.firstName} {review.teacher.user.lastName}
                      </p>
                      <p className="mt-1 text-sm text-amber-600">
                        {'★'.repeat(review.rating)}
                        {'☆'.repeat(5 - review.rating)}
                      </p>
                      {review.comment && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          {review.comment}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={deletion.isPending}
                      onClick={() => deletion.mutate(review.id)}
                    >
                      Delete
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
