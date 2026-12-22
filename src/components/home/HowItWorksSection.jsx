import { BookOpen, UserCheck, PlayCircle, MessageSquare } from "lucide-react";
import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui";

export default function HowItWorksSection() {
    const steps = [
        {
            number: "01",
            title: "Choose Your Syllabus & Subject",
            desc: "Filter by Local O/L, Local A/L, Edexcel, Cambridge, or extra-curricular skills in English, Sinhala, or Tamil.",
            icon: BookOpen,
        },
        {
            number: "02",
            title: "Review Verified Profiles",
            desc: "Compare qualifications, teaching medium, online or physical availability, and real student reviews.",
            icon: UserCheck,
        },
        {
            number: "03",
            title: "Watch Sample Lessons Free",
            desc: "Preview a tutor’s teaching style through their uploaded lesson videos before reaching out.",
            icon: PlayCircle,
        },
        {
            number: "04",
            title: "Connect Directly",
            desc: "Send a direct enquiry to your chosen tutor — or post a Tuition Request and let matching tutors contact you.",
            icon: MessageSquare,
        },
    ];

    return (
        <section className="py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <FadeIn className="max-w-xl mb-10 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        How It Works
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">
                        From search to first class, without the guesswork
                    </h2>
                </FadeIn>

                <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {steps.map((step) => {
                        const Icon = step.icon;
                        return (
                            <StaggerItem key={step.number}>
                                <div className="bg-background rounded-2xl p-6 border border-gray-200/80 h-full flex flex-col justify-between space-y-5">
                                    <div className="flex items-center justify-between">
                                        <div className="w-10 h-10 rounded-xl bg-white border border-gray-200/80 text-primary flex items-center justify-center">
                                            <Icon size={19} />
                                        </div>
                                        <span className="text-xs font-mono font-semibold text-gray-400">
                                            {step.number}
                                        </span>
                                    </div>
                                    <div className="space-y-1.5">
                                        <h3 className="text-base font-bold text-dark tracking-tight">
                                            {step.title}
                                        </h3>
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            {step.desc}
                                        </p>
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
