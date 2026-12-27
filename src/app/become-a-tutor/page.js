"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Award, ShieldCheck, Zap, Send, CheckCircle, Users, BookOpen, TrendingUp, MapPin, Globe } from "lucide-react";
import { CANONICAL_SYLLABUSES, SYLLABUS_GRADES_MAP, getGradesForSyllabuses } from "@/constants/curriculum";

const SUBJECT_ALIASES = {
    maths: "Mathematics",
    math: "Mathematics",
    "combined maths": "Combined Mathematics",
    bio: "Biology",
    chem: "Chemistry",
    phys: "Physics",
    econ: "Economics",
    acc: "Accounting",
    accounts: "Accounting",
    bs: "Business Studies",
    ict: "ICT",
    it: "ICT",
    eng: "English",
    geo: "Geography",
    hist: "History",
    sci: "Science",
};

function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = a[i - 1] === b[j - 1]
                ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
    }
    return dp[m][n];
}

const benefits = [
    {
        icon: <Award size={20} />,
        title: "Build Your Brand",
        desc: "Get a premium verified educator profile visible to thousands of students actively searching for tutors in your subject area.",
    },
    {
        icon: <ShieldCheck size={20} />,
        title: "Earn Verified Status",
        desc: "Submit your qualifications and earn a Verified badge that increases your credibility and booking rate with students and parents.",
    },
    {
        icon: <Zap size={20} />,
        title: "Grow Organically",
        desc: "Be discovered through subject and topic pages — no ad spend required. Students come to you when they are already ready to learn.",
    },
    {
        icon: <TrendingUp size={20} />,
        title: "Track Your Impact",
        desc: "See how many students viewed your profile, which subjects drive interest, and how your reviews are growing over time.",
    },
];

const presetSyllabuses = CANONICAL_SYLLABUSES;

export default function BecomeATutorPage() {
    const [submitted, setSubmitted] = useState(false);
    const [liveStats, setLiveStats] = useState({ tutors: "50+", students: "1,000+", avgRating: "4.9" });
    const [curriculum, setCurriculum] = useState([]);

    useEffect(() => {
        fetch("/api/stats")
            .then(res => (res.ok ? res.json() : null))
            .then(data => {
                if (data?.formatted) {
                    setLiveStats({
                        tutors: data.formatted.tutors,
                        students: data.formatted.students,
                        avgRating: data.formatted.avgRating,
                    });
                }
            })
            .catch(err => console.error(err));

        fetch("/api/lessons")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setCurriculum(data);
            })
            .catch(err => console.error(err));
    }, []);

    const stats = [
        { value: liveStats.tutors,    label: "Tutors Onboarded" },
        { value: liveStats.students, label: "Active Students"  },
        { value: liveStats.avgRating,    label: "Avg. Tutor Rating" },
    ];

    const [form, setForm] = useState({
        name: "", email: "", phone: "", university: "",
        tutorType: "Private Tutor",
        experience: "", bio: "", location: "",
        teachingStyle: "", image: "",
        onlineAvailable: false, physicalAvailable: false,
    });

    const [subjectsList, setSubjectsList] = useState([]);
    const [subjectInput, setSubjectInput] = useState("");
    const [subjectSuggestion, setSubjectSuggestion] = useState(null); // { typed, matches: string[] }

    const [syllabusesList, setSyllabusesList] = useState([]);

    const [gradesList, setGradesList] = useState([]);
    const [gradeInput, setGradeInput] = useState("");

    const [mediumsList, setMediumsList] = useState([]);
    const [mediumInput, setMediumInput] = useState("");

    // All canonical DB subjects (deduplicated) for "Did you mean?" matching
    const allDbSubjects = useMemo(() => {
        const map = new Map();
        for (const syl of curriculum) {
            for (const grd of syl.grades || []) {
                for (const sub of grd.subjects || []) {
                    const key = sub.name.trim().toLowerCase();
                    if (!map.has(key)) map.set(key, sub.name.trim());
                }
            }
        }
        return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
    }, [curriculum]);

    // Subjects available under the currently selected syllabuses & grades
    const availableSubjects = useMemo(() => {
        if (syllabusesList.length === 0 || gradesList.length === 0) return [];
        const map = new Map();
        for (const syl of curriculum) {
            if (!syllabusesList.includes(syl.name)) continue;
            for (const grd of syl.grades || []) {
                if (!gradesList.includes(grd.name)) continue;
                for (const sub of grd.subjects || []) {
                    const key = sub.name.trim().toLowerCase();
                    if (!map.has(key)) map.set(key, sub.name.trim());
                }
            }
        }
        return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
    }, [curriculum, syllabusesList, gradesList]);

    const handleChange = (e) => {
        const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [e.target.name]: value }));
    };

    const addSubjectDirect = (name) => {
        const trimmed = (name || "").trim();
        if (trimmed && !subjectsList.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
            setSubjectsList((prev) => [...prev, trimmed]);
        }
        setSubjectInput("");
        setSubjectSuggestion(null);
    };

    // Subject handler with duplicate / "Did you mean?" check against existing DB subjects
    const handleAddSubject = (presetVal) => {
        if (presetVal) {
            addSubjectDirect(presetVal);
            return;
        }
        const trimmed = subjectInput.trim();
        if (!trimmed) return;
        const lower = trimmed.toLowerCase();

        // 1. Already selected by applicant
        if (subjectsList.some((s) => s.toLowerCase() === lower)) {
            setSubjectInput("");
            setSubjectSuggestion(null);
            return;
        }

        // 2. Exact match in DB (case-insensitive) -> use canonical spelling silently
        const exactDb = allDbSubjects.find((s) => s.toLowerCase() === lower);
        if (exactDb) {
            addSubjectDirect(exactDb);
            return;
        }

        // 3. Check alias or similar existing DB subjects
        const aliasTarget = SUBJECT_ALIASES[lower];
        const similar = allDbSubjects.filter((dbSub) => {
            const dbLower = dbSub.toLowerCase();
            if (aliasTarget && dbLower.includes(aliasTarget.toLowerCase())) return true;
            if (lower.length >= 3 && (dbLower.includes(lower) || lower.includes(dbLower))) return true;
            if (lower.length >= 4 && levenshtein(lower, dbLower) <= 2) return true;
            return false;
        }).slice(0, 3);

        if (similar.length > 0) {
            setSubjectSuggestion({ typed: trimmed, matches: similar });
            return;
        }

        addSubjectDirect(trimmed);
    };

    const handleRemoveSubject = (subToRemove) => {
        setSubjectsList(subjectsList.filter((s) => s !== subToRemove));
    };

    // Syllabus handlers
    const handleAddSyllabus = (val) => {
        const trimmed = (val || "").trim();
        if (trimmed && !syllabusesList.includes(trimmed)) {
            setSyllabusesList([...syllabusesList, trimmed]);
        }
    };

    const handleRemoveSyllabus = (sylToRemove) => {
        const nextSyllabuses = syllabusesList.filter((s) => s !== sylToRemove);
        setSyllabusesList(nextSyllabuses);
        const allowedGrades = new Set(getGradesForSyllabuses(nextSyllabuses));
        setGradesList((prev) => prev.filter((g) => allowedGrades.has(g)));
    };

    // Grade handlers
    const handleAddGrade = (val) => {
        const trimmed = (val || gradeInput).trim();
        if (trimmed && !gradesList.includes(trimmed)) {
            setGradesList([...gradesList, trimmed]);
            setGradeInput("");
        }
    };

    const handleRemoveGrade = (gradeToRemove) => {
        setGradesList(gradesList.filter((g) => g !== gradeToRemove));
    };

    // Medium handlers
    const handleAddMedium = (val) => {
        const trimmed = (val || mediumInput).trim();
        if (trimmed && !mediumsList.includes(trimmed)) {
            setMediumsList([...mediumsList, trimmed]);
            setMediumInput("");
        }
    };

    const handleRemoveMedium = (medToRemove) => {
        setMediumsList(mediumsList.filter((m) => m !== medToRemove));
    };

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.onlineAvailable && !form.physicalAvailable) {
            setError("Please select at least one class format (Online or Physical).");
            return;
        }

        if (mediumsList.length === 0) {
            setError("Please add at least one medium of instruction.");
            return;
        }

        if (syllabusesList.length === 0) {
            setError("Please select at least one target syllabus.");
            return;
        }

        if (subjectsList.length === 0) {
            setError("Please add at least one subject you teach.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/become-a-tutor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    subjects: subjectsList.join(", "),
                    syllabuses: syllabusesList.join(", "),
                    grades: gradesList.join(", "),
                    mediums: mediumsList.join(", "),
                }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to submit application.");
            }
            setSubmitted(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-background pt-28 pb-20">
            <div className="max-w-6xl mx-auto px-6">

                {/* Page Header */}
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10">
                        Become a Partner
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-dark tracking-tight leading-tight">
                        Grow Your Teaching Career with{" "}
                        <span className="bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                            TutorHub.LK
                        </span>
                    </h1>
                    <p className="text-gray-500 text-lg leading-relaxed">
                        Create your profile, showcase your teaching credentials, and let students across Sri Lanka discover your unique learning programs.
                    </p>

                    {/* Stats row */}
                    <div className="flex flex-wrap justify-center gap-6 pt-4">
                        {stats.map((s) => (
                            <div key={s.label} className="text-center">
                                <strong className="block text-2xl font-black bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">{s.value}</strong>
                                <span className="text-xs text-gray-400 font-semibold">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

                    {/* Left Column — Benefits */}
                    <div className="lg:col-span-5 space-y-5">
                        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.015)] space-y-7">
                            <h2 className="text-xl font-extrabold text-dark">Why partner with us?</h2>
                            <div className="space-y-6">
                                {benefits.map((b) => (
                                    <div key={b.title} className="flex gap-4 items-start">
                                        <div className="p-3 bg-primary/5 text-primary rounded-xl shrink-0">
                                            {b.icon}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-dark text-sm">{b.title}</h3>
                                            <p className="text-gray-500 text-xs mt-1 leading-relaxed">{b.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Who can apply */}
                        <div className="bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-6 text-white space-y-3">
                            <h3 className="font-extrabold text-base flex items-center gap-2">
                                <Users size={18} /> Who can apply?
                            </h3>
                            <ul className="space-y-2">
                                {[
                                    "University students teaching A/L or O/L",
                                    "Professional tutors with class experience",
                                    "Subject-matter experts building online presence",
                                    "Former teachers offering private tuition",
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-xs text-white/80">
                                        <CheckCircle size={12} className="text-white shrink-0 mt-0.5" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Right Column — Application Form */}
                    <div className="lg:col-span-7">
                        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
                            {submitted ? (
                                <div className="text-center py-16 space-y-4">
                                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                                        <CheckCircle size={32} className="text-green-500" />
                                    </div>
                                    <h2 className="text-2xl font-extrabold text-dark">Application Received!</h2>
                                    <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
                                        Thank you for applying, <strong>{form.name}</strong>. Our team will review your application and reach out to <strong>{form.email}</strong> within 3 business days.
                                    </p>
                                    <button
                                        onClick={() => setSubmitted(false)}
                                        className="text-xs font-bold text-primary border border-primary/20 hover:border-primary px-4 py-2 rounded-xl transition-all cursor-pointer"
                                    >
                                        Submit Another Application
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-dark">Tutor Application</h2>
                                        <p className="text-xs text-gray-400 mt-1">Fields marked * are required.</p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {[
                                            { name: "name",       label: "Full Name *",         type: "text",  placeholder: "Your full name"            },
                                            { name: "email",      label: "Email Address *",      type: "email", placeholder: "your@email.com"             },
                                            { name: "phone",      label: "Phone Number",         type: "tel",   placeholder: "+94 7X XXX XXXX"            },
                                            { name: "university", label: "University / Institution", type: "text", placeholder: "e.g. University of Colombo" },
                                        ].map((field) => (
                                            <div key={field.name} className="space-y-1.5">
                                                <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">{field.label}</label>
                                                <input
                                                    type={field.type}
                                                    name={field.name}
                                                    value={form[field.name]}
                                                    onChange={handleChange}
                                                    required={field.label.includes("*")}
                                                    placeholder={field.placeholder}
                                                    className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-3 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    {/* Tutor Type / Category */}
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Tutor Category / Type *</label>
                                        <select
                                            name="tutorType"
                                            value={form.tutorType}
                                            onChange={handleChange}
                                            required
                                            className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-3 text-sm text-dark focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all cursor-pointer"
                                        >
                                            <option value="Private Tutor">Private Tutor</option>
                                            <option value="School Teacher">School Teacher</option>
                                            <option value="University Lecturer">University Lecturer</option>
                                            <option value="University Student">University Student</option>
                                            <option value="Institute Educator">Institute Educator</option>
                                            <option value="Online Specialist">Online Specialist</option>
                                        </select>
                                    </div>

                                    {/* Location & Class Format */}
                                    <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-3">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 uppercase tracking-wider">
                                            <MapPin size={14} className="text-primary" /> Location &amp; Class Format *
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-dark uppercase tracking-wider mb-1">Town / Location (Optional)</label>
                                            <input
                                                type="text"
                                                name="location"
                                                value={form.location}
                                                onChange={handleChange}
                                                placeholder="e.g. Nugegoda, Kandy, Galle..."
                                                className="w-full border border-gray-100 bg-white rounded-xl px-3 py-2 text-xs text-dark outline-none focus:border-primary"
                                            />
                                        </div>
                                        <div className="space-y-1.5 pt-1">
                                            <span className="block text-[10px] font-bold text-dark uppercase tracking-wider">Class Format (Select at least one) *</span>
                                            <div className="flex flex-wrap gap-4">
                                                <label className="flex items-center gap-2 text-xs font-semibold text-dark cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="onlineAvailable"
                                                        checked={form.onlineAvailable}
                                                        onChange={handleChange}
                                                        className="w-4 h-4 rounded text-primary border-gray-200"
                                                    />
                                                    Available for Online Classes
                                                </label>
                                                <label className="flex items-center gap-2 text-xs font-semibold text-dark cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="physicalAvailable"
                                                        checked={form.physicalAvailable}
                                                        onChange={handleChange}
                                                        className="w-4 h-4 rounded text-primary border-gray-200"
                                                    />
                                                    Available for Physical Classes
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 1. Mediums of Instruction */}
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Mediums of Instruction *</label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                            {["English", "Sinhala", "Tamil"].map((preset) => {
                                                const isSelected = mediumsList.includes(preset);
                                                return (
                                                    <button
                                                        key={preset}
                                                        type="button"
                                                        onClick={() => isSelected ? handleRemoveMedium(preset) : handleAddMedium(preset)}
                                                        className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer border ${
                                                            isSelected
                                                                ? "bg-primary text-white border-primary shadow-xs"
                                                                : "bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary border-transparent"
                                                        }`}
                                                    >
                                                        {isSelected ? "✓ " : "+ "}{preset}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={mediumInput}
                                                onChange={(e) => setMediumInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleAddMedium();
                                                    }
                                                }}
                                                placeholder="Optional: add another language/medium..."
                                                className="flex-1 border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-2.5 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleAddMedium()}
                                                className="px-4 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-dark transition-all cursor-pointer shrink-0"
                                            >
                                                + Add
                                            </button>
                                        </div>
                                        {mediumsList.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {mediumsList.map((med) => (
                                                    <span key={med} className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-bold">
                                                        {med}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveMedium(med)}
                                                            className="hover:text-red-500 font-bold ml-1 cursor-pointer"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* 2. Target Syllabuses */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Target Syllabuses *</label>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                                                {syllabusesList.length} selected
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-gray-500 leading-relaxed">
                                            Select <strong>only the syllabuses you actively teach</strong>. Your target grades &amp; levels below will update automatically.
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {presetSyllabuses.map((preset) => {
                                                const isSelected = syllabusesList.includes(preset);
                                                return (
                                                    <button
                                                        key={preset}
                                                        type="button"
                                                        onClick={() => isSelected ? handleRemoveSyllabus(preset) : handleAddSyllabus(preset)}
                                                        className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer border ${
                                                            isSelected
                                                                ? "bg-primary text-white border-primary shadow-xs"
                                                                : "bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary border-transparent"
                                                        }`}
                                                    >
                                                        {isSelected ? "✓ " : "+ "}{preset}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* 3. Target Grades / Levels — cascades from selected syllabuses */}
                                    <div className="space-y-3">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Target Grades &amp; Levels</label>
                                        {syllabusesList.length === 0 ? (
                                            <p className="text-xs text-gray-400 bg-gray-50 border border-dashed border-gray-200 rounded-xl px-4 py-3">
                                                Select at least one syllabus above to choose your target grades &amp; levels.
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {syllabusesList.map((syl) => {
                                                    const options = SYLLABUS_GRADES_MAP[syl] || [];
                                                    if (options.length === 0) return null;
                                                    return (
                                                        <div key={syl} className="bg-gray-50/70 border border-gray-100 rounded-2xl p-3 space-y-2">
                                                            <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider block">
                                                                {syl}
                                                            </span>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {options.map((preset) => {
                                                                    const isSelected = gradesList.includes(preset);
                                                                    return (
                                                                        <button
                                                                            key={preset}
                                                                            type="button"
                                                                            onClick={() => isSelected ? handleRemoveGrade(preset) : handleAddGrade(preset)}
                                                                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer border ${
                                                                                isSelected
                                                                                    ? "bg-primary text-white border-primary"
                                                                                    : "bg-white text-gray-600 hover:bg-primary/10 hover:text-primary border-gray-200"
                                                                            }`}
                                                                        >
                                                                            {isSelected ? "✓ " : "+ "}{preset}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={gradeInput}
                                                onChange={(e) => setGradeInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleAddGrade();
                                                    }
                                                }}
                                                placeholder="Optional: add a specific grade or level..."
                                                className="flex-1 border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-2.5 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleAddGrade()}
                                                className="px-4 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-dark transition-all cursor-pointer shrink-0"
                                            >
                                                + Add
                                            </button>
                                        </div>

                                        {gradesList.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {gradesList.map((grade) => (
                                                    <span key={grade} className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-bold">
                                                        {grade}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveGrade(grade)}
                                                            className="hover:text-red-500 font-bold ml-1 cursor-pointer"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* 4. Subjects You Teach — cascades from selected Grades & Levels + Did-you-mean check */}
                                    <div className="space-y-3">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Subjects You Teach *</label>

                                        {availableSubjects.length > 0 ? (
                                            <div className="bg-gray-50/70 border border-gray-100 rounded-2xl p-3 space-y-2">
                                                <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider block">
                                                    Available Subjects for Your Selected Levels
                                                </span>
                                                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                                                    {availableSubjects.map((sub) => {
                                                        const isSelected = subjectsList.some((s) => s.toLowerCase() === sub.toLowerCase());
                                                        return (
                                                            <button
                                                                key={sub}
                                                                type="button"
                                                                onClick={() => isSelected ? handleRemoveSubject(sub) : handleAddSubject(sub)}
                                                                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer border ${
                                                                    isSelected
                                                                        ? "bg-primary text-white border-primary"
                                                                        : "bg-white text-gray-600 hover:bg-primary/10 hover:text-primary border-gray-200"
                                                                }`}
                                                            >
                                                                {isSelected ? "✓ " : "+ "}{sub}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-gray-400 bg-gray-50 border border-dashed border-gray-200 rounded-xl px-4 py-3">
                                                Select your syllabus &amp; target grades above to see matching subjects — or add a custom subject below.
                                            </p>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={subjectInput}
                                                onChange={(e) => {
                                                    setSubjectInput(e.target.value);
                                                    if (subjectSuggestion) setSubjectSuggestion(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleAddSubject();
                                                    }
                                                }}
                                                placeholder="Optional: add another subject..."
                                                className="flex-1 border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-2.5 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleAddSubject()}
                                                className="px-4 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-dark transition-all cursor-pointer shrink-0"
                                            >
                                                + Add
                                            </button>
                                        </div>

                                        {/* Did you mean? duplicate prevention prompt */}
                                        {subjectSuggestion && (
                                            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl space-y-2.5">
                                                <p className="text-xs text-amber-900 font-semibold">
                                                    We already have similar subject(s) in our curriculum. Did you mean one of these?
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {subjectSuggestion.matches.map((match) => (
                                                        <button
                                                            key={match}
                                                            type="button"
                                                            onClick={() => addSubjectDirect(match)}
                                                            className="px-3 py-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                                                        >
                                                            Use &ldquo;{match}&rdquo;
                                                        </button>
                                                    ))}
                                                    <button
                                                        type="button"
                                                        onClick={() => addSubjectDirect(subjectSuggestion.typed)}
                                                        className="px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
                                                    >
                                                        Add &ldquo;{subjectSuggestion.typed}&rdquo; as new
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {subjectsList.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {subjectsList.map((sub) => (
                                                    <span key={sub} className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-bold">
                                                        {sub}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSubject(sub)}
                                                            className="hover:text-red-500 font-bold ml-1 cursor-pointer"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Years of Teaching Experience</label>
                                        <select
                                            name="experience"
                                            value={form.experience}
                                            onChange={handleChange}
                                            className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-3 text-sm text-dark focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                        >
                                            <option value="">Select...</option>
                                            <option>Less than 1 year</option>
                                            <option>1–2 years</option>
                                            <option>3–5 years</option>
                                            <option>5+ years</option>
                                        </select>
                                    </div>

                                    {/* Profile Photo Uploader */}
                                    <div className="space-y-1.5 p-4 bg-primary/5 rounded-2xl border border-primary/15">
                                        <label className="block text-[10px] font-bold text-primary uppercase tracking-wider">
                                            Profile Photo (Optional)
                                        </label>
                                        <div className="flex items-center gap-4">
                                            {form.image ? (
                                                <img
                                                    src={form.image}
                                                    alt="Profile preview"
                                                    className="w-14 h-14 rounded-2xl object-cover border-2 border-primary shadow-sm"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                                                    Photo
                                                </div>
                                            )}
                                            <div className="flex-1 space-y-1">
                                                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary-dark text-white font-bold text-xs rounded-xl cursor-pointer transition-all shadow-sm">
                                                    Upload Photo
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (!file) return;
                                                            const reader = new FileReader();
                                                            reader.onload = (event) => {
                                                                const img = new Image();
                                                                img.onload = () => {
                                                                    const canvas = document.createElement("canvas");
                                                                    const maxDim = 800;
                                                                    let width = img.width;
                                                                    let height = img.height;
                                                                    if (width > height) {
                                                                        if (width > maxDim) {
                                                                            height = Math.round((height * maxDim) / width);
                                                                            width = maxDim;
                                                                        }
                                                                    } else {
                                                                        if (height > maxDim) {
                                                                            width = Math.round((width * maxDim) / height);
                                                                            height = maxDim;
                                                                        }
                                                                    }
                                                                    canvas.width = width;
                                                                    canvas.height = height;
                                                                    const ctx = canvas.getContext("2d");
                                                                    ctx.drawImage(img, 0, 0, width, height);
                                                                    const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.8);
                                                                    setForm(prev => ({ ...prev, image: compressedDataUrl }));
                                                                };
                                                                img.src = event.target.result;
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }}
                                                    />
                                                </label>
                                                {form.image && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setForm(prev => ({ ...prev, image: "" }))}
                                                        className="block text-[11px] text-red-500 font-semibold hover:underline cursor-pointer"
                                                    >
                                                        Remove photo
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Teaching Methodology / Style */}
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">
                                            Teaching Methodology & Style (Optional)
                                        </label>
                                        <textarea
                                            name="teachingStyle"
                                            value={form.teachingStyle}
                                            onChange={handleChange}
                                            rows={3}
                                            placeholder="Describe your teaching approach (e.g. Past paper discussion, concept visualization, interactive problem solving)..."
                                            className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-3 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold text-dark uppercase tracking-wider">Short Bio *</label>
                                        <textarea
                                            name="bio"
                                            value={form.bio}
                                            onChange={handleChange}
                                            required
                                            rows={4}
                                            placeholder="Tell students about your teaching style, qualifications, and what makes your classes unique..."
                                            className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3.5 py-3 text-sm text-dark placeholder-gray-400 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                                        />
                                        <p className="text-[11px] text-gray-500">
                                            Please do not include phone numbers, WhatsApp links, or email addresses in your bio or teaching style — only enter contact details in the dedicated fields above so your contact info stays protected behind student login.
                                        </p>
                                    </div>
                                    
                                    {error && (
                                        <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                                            {error}
                                        </p>
                                    )}

                                    <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer pt-1">
                                        <input
                                            type="checkbox"
                                            required
                                            className="mt-0.5 w-4 h-4 rounded text-primary border-gray-300 shrink-0"
                                        />
                                        <span>
                                            I confirm the information provided is accurate and I consent to TutorHub.LK processing my application data in accordance with the{" "}
                                            <Link href="/privacy" target="_blank" className="text-primary font-semibold hover:underline">Privacy Policy</Link>{" "}
                                            and{" "}
                                            <Link href="/terms" target="_blank" className="text-primary font-semibold hover:underline">Terms of Service</Link>.
                                        </span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-white font-bold text-sm rounded-2xl shadow-glow-primary hover:bg-primary-dark hover:-translate-y-0.5 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Send size={16} />
                                        {loading ? "Submitting..." : "Submit Application"}
                                    </button>
                                    
                                    <p className="text-[11px] text-gray-500 text-center">
                                        You can request edits or deletion of your application data anytime via tutorhubadmin@gmail.com.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}
