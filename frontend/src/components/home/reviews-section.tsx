import Image from 'next/image';
import { Star } from 'lucide-react';
import type { FeaturedReview } from '@/types';

export function ReviewsSection({ reviews }: { reviews: FeaturedReview[] }) {
  return (
    <section
      id="reviews"
      className="border-y border-slate-800 bg-slate-950 py-16 text-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-brand-300">Student feedback</p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Learning experiences from the community
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <div className="flex gap-1">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                ))}
              </div>
              {review.comment && (
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  &ldquo;{review.comment}&rdquo;
                </p>
              )}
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
                  <p className="text-sm font-semibold">{review.student.user.firstName}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Lesson with {review.teacher.user.firstName} {review.teacher.user.lastName}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
