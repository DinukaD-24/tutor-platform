import HeroSection          from "@/components/home/HeroSection";
import StatisticsSection    from "@/components/home/StatisticsSection";
import FeaturedSubjects     from "@/components/home/FeaturedSubjects";
import FeaturedTutors       from "@/components/home/FeaturedTutors";
import HowItWorksSection    from "@/components/home/HowItWorksSection";
import TestimonialsSection  from "@/components/home/TestimonialsSection";
import { getSiteStats, getTopReviews, getApprovedPlatformReviews } from "@/utils/getData";

export const dynamic = "force-dynamic";

export default async function Home() {
    const [stats, reviews, platformReviews] = await Promise.all([
        getSiteStats().catch(() => null),
        getTopReviews(6).catch(() => []),
        getApprovedPlatformReviews(6).catch(() => []),
    ]);

    return (
        <div className="min-h-screen bg-background text-dark">
            <HeroSection />
            <StatisticsSection dynamicStats={stats} />
            <FeaturedSubjects />
            <FeaturedTutors />
            <HowItWorksSection />
            <TestimonialsSection dbReviews={reviews} platformReviews={platformReviews} />
        </div>
    );
}

