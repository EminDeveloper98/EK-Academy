'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/dashboard.api';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AdminReview {
  id: string;
  rating: number;
  comment: string | null;
  isVisible: boolean;
  teacher: { user: { firstName: string; lastName: string } };
  student: { user: { firstName: string; lastName: string } };
}

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const reviewsQuery = useQuery({ queryKey: ['admin-reviews'], queryFn: adminApi.getReviews });
  const toggle = useMutation({
    mutationFn: (id: string) => adminApi.toggleReview(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
  const reviews = (reviewsQuery.data ?? []) as AdminReview[];
  return (
    <DashboardLayout role="ADMIN">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Moderation</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Reviews</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader>
          <CardTitle>Submitted reviews</CardTitle>
        </CardHeader>
        <CardContent>
          {reviewsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : reviews.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No reviews found.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <article key={review.id} className="rounded-lg border border-[var(--border)] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">
                        {review.student.user.firstName} {review.student.user.lastName} →{' '}
                        {review.teacher.user.firstName} {review.teacher.user.lastName}
                      </p>
                      <p className="mt-1 text-sm text-amber-600">{'★'.repeat(review.rating)}</p>
                      {review.comment && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          {review.comment}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={toggle.isPending}
                      onClick={() => toggle.mutate(review.id)}
                    >
                      {review.isVisible ? 'Hide' : 'Restore'}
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
