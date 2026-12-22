import HeroHeader from "../hero/HeroHeader";
import PopularVideosCard from "../hero/PopularVideosCard";
import NewlyJoinedTutorsCard from "../hero/NewlyJoinedTutorsCard";
import PaidTutorAdsCard from "../hero/PaidTutorAdsCard";
import { getPopularVideos, getNewlyJoinedTutors, getPaidTutorAds } from "@/utils/getData";

export default async function HeroSection() {
    const [popularVideos, newTutors, paidAds] = await Promise.all([
        getPopularVideos(3).catch(() => []),
        getNewlyJoinedTutors(6).catch(() => []),
        getPaidTutorAds().catch(() => [])
    ]);

    return (
        <section className="relative py-8 md:py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    
                    {/* Left Column (8 cols): Hero Header on top + 2 cards on bottom */}
                    <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-between space-y-6">
                        <HeroHeader />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
                            <PopularVideosCard videos={popularVideos} />
                            <NewlyJoinedTutorsCard tutors={newTutors} />
                        </div>
                    </div>

                    {/* Right Column (4 cols): Big Paid Tutor Ad Banner stretching top to bottom */}
                    <div className="lg:col-span-5 xl:col-span-4 flex flex-col">
                        <PaidTutorAdsCard ads={paidAds} />
                    </div>

                </div>
            </div>
        </section>
    );
}