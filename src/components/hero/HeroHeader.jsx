import Link from "next/link";
import { ArrowRight, Search, ShieldCheck, MessageSquarePlus } from "lucide-react";

export default function HeroHeader() {
  return (
    <div className="space-y-5 text-left max-w-3xl">
      <div className="space-y-3.5">
        {/* Clean Eyebrow */}
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          <ShieldCheck size={14} className="shrink-0" />
          Verified Sri Lankan Tutors · Free Sample Lessons
        </p>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.12] text-dark tracking-tight">
          Find the right tutor for{" "}
          <span className="text-primary">O/L, A/L, Edexcel &amp; Cambridge.</span>
        </h1>

        {/* Concrete Value Prop */}
        <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-2xl">
          Compare verified educators across Sri Lanka, watch free sample lesson videos before you commit, and connect directly for online or physical classes in English, Sinhala, or Tamil.
        </p>
      </div>

      {/* Clear 2-CTA Hierarchy + Subtle Browse Link */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link
          href="/tutors"
          className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl shadow-xs transition-colors text-sm"
        >
          <Search size={15} />
          Find a Tutor
        </Link>

        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 hover:border-primary/50 hover:text-primary text-dark font-semibold rounded-xl transition-colors text-sm"
        >
          <MessageSquarePlus size={15} className="text-primary" />
          Post a Tuition Request
        </Link>

        <Link
          href="/syllabus"
          className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-gray-600 hover:text-primary transition-colors"
        >
          Browse Syllabuses
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
