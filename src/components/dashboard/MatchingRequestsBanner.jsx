"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bell, MapPin, Globe, ArrowRight, Sparkles } from "lucide-react";

export default function MatchingRequestsBanner() {
  const [requests, setRequests] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/tutor/matching-requests")
      .then((res) => (res.ok ? res.json() : { requests: [] }))
      .then((data) => {
        if (!cancelled) setRequests(data.requests || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded || requests.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-[#063d34] via-[#074a3f] to-[#032924] rounded-3xl p-6 text-white shadow-lg border border-teal-900/40 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#14e1be]/15 border border-[#14e1be]/30 flex items-center justify-center text-[#2eedc4] shrink-0">
            <Bell size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#2eedc4]">
                <Sparkles size={11} /> New Student Leads
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#14e1be]/20 text-[#2eedc4] text-[10px] font-black">
                {requests.length} {requests.length === 1 ? "Match" : "Matches"}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight">
              Open Tuition Requests Matching Your Profile
            </h2>
          </div>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0d8a6e] hover:bg-[#0b735c] text-white text-xs font-extrabold rounded-xl border border-[#2eedc4]/30 transition-all shrink-0"
        >
          View All on Explore
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="space-y-2.5">
        {requests.slice(0, 4).map((req) => (
          <div
            key={req.id}
            className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <strong className="text-sm font-black text-white">{req.subject}</strong>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-teal-100">
                  {req.syllabus} · {req.gradeOrAge}
                </span>
                {req.medium && req.medium !== "Any" && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#14e1be]/20 text-[#2eedc4]">
                    {req.medium} Medium
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-teal-100/80">
                <span className="inline-flex items-center gap-1">
                  <Globe size={11} /> {req.mode}
                </span>
                {req.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {req.location}
                  </span>
                )}
                <span>• Posted by {req.posterRole}</span>
              </div>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white text-[#063d34] hover:bg-emerald-50 text-xs font-black rounded-xl transition-all shrink-0"
            >
              Send Offer
              <ArrowRight size={13} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
