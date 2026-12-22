import { getFeaturedSubjects } from "@/utils/getFeaturedSubjects";
import SubjectCard from "../syllabus/SubjectCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui";

export default async function FeaturedSubjects() {
    const subjects = await getFeaturedSubjects(8).catch(() => []);

    return (
        <section className="bg-white py-16 lg:py-20 border-y border-gray-200/70">
            <div className="max-w-7xl mx-auto px-6">
                <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="space-y-2 max-w-xl">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                            Syllabuses &amp; Subjects
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">
                            Browse by Subject
                        </h2>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Pick a subject from Local, Edexcel, or Cambridge curricula to see lesson topics and tutors who teach it.
                        </p>
                    </div>
                    <Link
                        href="/syllabus"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors shrink-0"
                    >
                        View all subjects
                        <ArrowRight size={15} />
                    </Link>
                </FadeIn>

                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {subjects.map((subject) => (
                        <StaggerItem key={`${subject.syllabusSlug}-${subject.gradeSlug}-${subject.slug}`}>
                            <SubjectCard subject={subject} />
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </div>
        </section>
    );
}
