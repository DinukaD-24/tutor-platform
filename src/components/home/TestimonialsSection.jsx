import { Star } from "lucide-react";
import Link from "next/link";
import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui";

function StarRating({ rating }) {
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    size={14}
                    className={i < rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}
                />
            ))}
        </div>
    );
}

export default function TestimonialsSection({ dbReviews = [], platformReviews = [] }) {
    const combined = [...platformReviews, ...dbReviews].slice(0, 6);
    if (combined.length === 0) {
        return null;
    }

    const hasPlatformReviews = platformReviews.length > 0;

    return (
        <section className="py-16 lg:py-20 bg-background border-t border-gray-200/70">
            <div className="max-w-7xl mx-auto px-6">
                <FadeIn className="max-w-xl mb-10 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        {hasPlatformReviews ? "Community Reviews" : "Student Reviews"}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">
                        {hasPlatformReviews ? "What students and tutors say" : "What students say"}
                    </h2>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        {hasPlatformReviews
                            ? "Verified feedback from students and tutors using TutorHub.LK."
                            : "Verified feedback from students learning with tutors on TutorHub.LK."}
                    </p>
                </FadeIn>

                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {combined.map((t) => {
                        const isPlatform = t.source === "platform";
                        return (
                            <StaggerItem key={t.id}>
                                <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs flex flex-col justify-between gap-5 h-full">
                                    <div className="space-y-3">
                                        <StarRating rating={t.rating} />
                                        <p className="text-gray-700 text-sm leading-relaxed">
                                            &ldquo;{t.comment}&rdquo;
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                                        <div className="w-9 h-9 rounded-full bg-primary-soft text-primary font-bold text-xs flex items-center justify-center shrink-0 border border-primary/15">
                                            {t.avatar}
                                        </div>
                                        <div className="min-w-0">
                                            <strong className="block text-sm text-dark font-semibold truncate">
                                                {t.student}
                                            </strong>
                                            <span className="text-xs text-gray-500 truncate block">
                                                {t.grade}
                                            </span>
                                        </div>
                                        {isPlatform ? (
                                            <span className="ml-auto text-[11px] font-semibold text-primary bg-primary-soft px-2.5 py-0.5 rounded-md shrink-0">
                                                {t.role === "TUTOR" ? "Tutor" : "Student"}
                                            </span>
                                        ) : t.tutorSlug ? (
                                            <Link
                                                href={`/tutors/${t.tutorSlug}`}
                                                className="ml-auto text-[11px] font-semibold text-primary hover:text-primary-dark bg-primary-soft px-2.5 py-0.5 rounded-md shrink-0 transition-colors"
                                            >
                                                via {t.tutor}
                                            </Link>
                                        ) : (
                                            <span className="ml-auto text-[11px] font-semibold text-primary bg-primary-soft px-2.5 py-0.5 rounded-md shrink-0">
                                                via {t.tutor}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </StaggerItem>
                        );
                    })}
                </StaggerContainer>
            </div>
        </section>
    );
}
