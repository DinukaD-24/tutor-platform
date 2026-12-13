"use client";

import { useState, useMemo } from "react";
import SyllabusCard from "@/components/syllabus/SyllabusCard";
import { Search, Layers, RefreshCw, Sparkles } from "lucide-react";

export default function SyllabusBrowseClient({ syllabuses = [] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState("ALL");

  const handleClearAll = () => {
    setSearchQuery("");
    setSelectedSlug("ALL");
  };

  const filteredSyllabuses = useMemo(() => {
    return syllabuses.filter((s) => {
      if (selectedSlug !== "ALL" && s.slug !== selectedSlug) {
        return false;
      }

      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesName = (s.name || "").toLowerCase().includes(query);
        const matchesGrades = (s.grades || []).some(
          (g) =>
            (g.name || "").toLowerCase().includes(query) ||
            (g.subjects || []).some((sub) =>
              (sub.name || "").toLowerCase().includes(query)
            )
        );
        if (!matchesName && !matchesGrades) return false;
      }

      return true;
    });
  }, [syllabuses, searchQuery, selectedSlug]);

  return (
    <main className="min-h-screen bg-background text-dark py-24">
      <div className="max-w-7xl mx-auto px-6">
        {/* Page Hero */}
        <div className="max-w-3xl mb-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#0d8a6e] bg-[#e6f7f2] border border-[#b2e8d4]">
            <Sparkles size={14} /> Curriculum & Skill Directory
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-dark tracking-tight leading-tight">
            Explore Curriculums & Tuition Areas
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed">
            Choose a syllabus below — Local, Cambridge (CAIE), Edexcel / Pearson, or Other — to explore grades, subjects, and verified tutors.
          </p>
        </div>

        {/* Search + Filter Pills Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedSlug("ALL")}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                selectedSlug === "ALL"
                  ? "bg-[#0d8a6e] text-white shadow-md shadow-[#0d8a6e]/20"
                  : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
              }`}
            >
              All Syllabuses ({syllabuses.length})
            </button>

            {syllabuses.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSlug(s.slug)}
                className={`px-5 py-2.5 rounded-full text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                  selectedSlug === s.slug
                    ? "bg-[#0d8a6e] text-white shadow-md shadow-[#0d8a6e]/20"
                    : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search syllabus, grade, or subject..."
              className="w-full pl-9 pr-4 py-2.5 text-xs border border-gray-200 bg-white rounded-full focus:border-[#0d8a6e] focus:ring-4 focus:ring-[#0d8a6e]/10 outline-none transition-all"
            />
            <Search size={14} className="absolute left-3.5 top-3 text-gray-400" />
          </div>
        </div>

        {/* 4 Top-Level Syllabus Cards */}
        {filteredSyllabuses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto text-gray-400">
              <Layers size={24} />
            </div>
            <h3 className="font-bold text-dark text-base">No Matching Curriculums Found</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              No syllabuses, grades, or subjects match your search query.
            </p>
            <button
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0d8a6e] text-white font-bold text-xs rounded-full shadow-md hover:bg-[#096d57] cursor-pointer transition-all"
            >
              <RefreshCw size={12} /> Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSyllabuses.map((syllabus) => (
              <SyllabusCard key={syllabus.id} syllabus={syllabus} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
