import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { HeroSection } from '@/components/home/hero-section';
import { StatsSection } from '@/components/home/stats-section';
import { LanguagesSection } from '@/components/home/languages-section';
import { FeaturedTeachers } from '@/components/home/featured-teachers';
import { HowItWorksSection } from '@/components/home/how-it-works';
import { ReviewsSection } from '@/components/home/reviews-section';
import { BecomeTutorCta } from '@/components/home/become-tutor-cta';
import { FaqSection } from '@/components/home/faq-section';
import { teachersApi } from '@/api/teachers.api';
import { languagesApi, reviewsApi } from '@/api/catalog.api';

async function getHomeData() {
  try {
    const [stats, languages, teachers, reviews] = await Promise.all([
      teachersApi.getStats(),
      languagesApi.getAll(),
      teachersApi.getFeatured(6),
      reviewsApi.getFeatured(6),
    ]);
    return { stats, languages, teachers, reviews };
  } catch {
    return {
      stats: { totalTeachers: 0, totalLessons: 0, averageRating: 0, totalReviews: 0 },
      languages: [],
      teachers: [],
      reviews: [],
    };
  }
}

export default async function HomePage() {
  const { stats, languages, teachers, reviews } = await getHomeData();

  return (
    <div className="bg-mesh min-h-screen dark:bg-slate-950">
      <Header />
      <main>
        <HeroSection />
        <StatsSection stats={stats} />
        {languages.length > 0 && <LanguagesSection languages={languages} />}
        {teachers.length > 0 && <FeaturedTeachers teachers={teachers} />}
        <HowItWorksSection />
        {reviews.length > 0 && <ReviewsSection reviews={reviews} />}
        <BecomeTutorCta />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
