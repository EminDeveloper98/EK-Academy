import Image from 'next/image';
import { Star } from 'lucide-react';
import type { FeaturedReview } from '@/types';

interface ReviewsSectionProps {
  reviews: FeaturedReview[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section id="reviews" className="bg-slate-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Уроки, которые вам понравятся
          </h2>
          <p className="mt-4 text-lg text-slate-400">Реальные отзывы наших учеников</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <div className="flex gap-1">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                ))}
              </div>
              <p className="mt-4 leading-relaxed text-slate-300">
                &ldquo;{review.comment}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3">
                {review.student.user.avatar ? (
                  <Image
                    src={review.student.user.avatar}
                    alt=""
                    width={40}
                    height={40}
                    className="rounded-full"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold">
                    {review.student.user.firstName.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-medium">{review.student.user.firstName}</p>
                  <p className="text-sm text-slate-500">
                    Ученик {review.teacher.user.firstName} {review.teacher.user.lastName}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
