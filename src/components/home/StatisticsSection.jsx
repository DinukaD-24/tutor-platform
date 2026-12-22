import { StaggerContainer, StaggerItem } from "@/components/ui";
import { BookOpen, Users, GraduationCap, Globe } from "lucide-react";

export default function StatisticsSection({ dynamicStats }) {
    const stats = [
        {
            number: dynamicStats?.formatted?.subjects || "500+",
            label: "Subjects Covered",
            description: "National & International",
            icon: BookOpen,
        },
        {
            number: dynamicStats?.formatted?.tutors || "50+",
            label: "Verified Tutors",
            description: "Reviewed before listing",
            icon: Users,
        },
        {
            number: dynamicStats?.formatted?.students || "1,000+",
            label: "Active Students",
            description: "Across Sri Lanka",
            icon: GraduationCap,
        },
        {
            number: dynamicStats?.formatted?.syllabuses || "4",
            label: "Core Curricula",
            description: "Local, Edexcel, Cambridge & Skills",
            icon: Globe,
        },
    ];

    return (
        <section className="py-14 lg:py-16 bg-dark text-white">
            <div className="max-w-7xl mx-auto px-6">
                <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <StaggerItem key={stat.label}>
                                <div className="bg-white/[0.04] rounded-2xl border border-white/10 p-5 lg:p-6 flex flex-col justify-between h-full">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                            {stat.number}
                                        </span>
                                        <div className="w-9 h-9 rounded-xl bg-white/10 text-teal-300 flex items-center justify-center shrink-0">
                                            <Icon size={18} />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm">{stat.label}</p>
                                        <p className="text-gray-300 text-xs mt-0.5">{stat.description}</p>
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
