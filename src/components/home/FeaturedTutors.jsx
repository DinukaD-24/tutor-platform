import { getFeaturedTutors } from "@/utils/getData";
import TutorCard from "@/components/tutor/TutorCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui";

export default async function FeaturedTutors() {
    const tutors = await getFeaturedTutors(8).catch(() => []);

    return (
        <section className="bg-background py-16 lg:py-20 border-b border-gray-200/70">
            <div className="max-w-7xl mx-auto px-6">
                <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="space-y-2 max-w-xl">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                            Verified Educators
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">
                            Featured Tutors
                        </h2>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            University graduates, school teachers, and subject specialists reviewed by our team before going live.
                        </p>
                    </div>
                    <Link
                        href="/tutors"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors shrink-0"
                    >
                        View all tutors
                        <ArrowRight size={15} />
                    </Link>
                </FadeIn>

                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {tutors.map((tutor) => (
                        <StaggerItem key={tutor.id}>
                            <TutorCard tutor={tutor} />
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </div>
        </section>
    );
}
