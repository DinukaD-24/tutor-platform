"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, CheckCircle2, AlertCircle, X } from "lucide-react";

const STUDENT_REASONS = [
    "I already found a tutor / finished my exams",
    "Couldn't find a tutor for my subject or syllabus",
    "Privacy or data concerns",
    "Created a duplicate account / wrong email",
    "Other",
];

const TUTOR_REASONS = [
    "I'm no longer teaching / taking new students",
    "Not getting enough student enquiries",
    "Privacy or data concerns",
    "Created a duplicate account / wrong email",
    "Other",
];

export default function DeleteAccountRequestButton({ role = "student" }) {
    const reasons = role === "tutor" ? TUTOR_REASONS : STUDENT_REASONS;
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [details, setDetails] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: "", message: "" });
    const [modalError, setModalError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setModalError("");

        if (!reason) {
            setModalError("Please select a reason for your request.");
            return;
        }
        if (reason === "Other" && details.trim().length < 3) {
            setModalError("Please specify your reason in the text box below.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/account/delete-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reason, details: details.trim() }),
            });
            const data = await res.json();
            if (res.ok) {
                setStatus({
                    type: "success",
                    message: data.message || "Your account deletion request has been logged.",
                });
                setOpen(false);
                setReason("");
                setDetails("");
            } else {
                setModalError(data.error || "Failed to submit deletion request.");
            }
        } catch {
            setModalError("Network error. Please try again or email tutorhubadmin@gmail.com.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="mt-8 bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <p className="text-xs font-extrabold text-dark">Privacy &amp; Data Erasure (PDPA)</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed">
                        Want to permanently delete your account and personal data? Review our{" "}
                        <Link href="/privacy" className="text-primary font-semibold hover:underline">
                            Privacy Policy
                        </Link>{" "}
                        or submit an erasure request.
                    </p>
                    {status.message && (
                        <div
                            className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl ${
                                status.type === "success"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-red-50 text-red-600 border border-red-200"
                            }`}
                        >
                            {status.type === "success" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                            <span>{status.message}</span>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setModalError("");
                        setOpen(true);
                    }}
                    disabled={status.type === "success"}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Trash2 size={14} />
                    {status.type === "success" ? "Request Logged" : "Request Account Deletion"}
                </button>
            </div>

            {open && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl border border-gray-100 max-w-md w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                            <div>
                                <h3 className="text-base font-black text-dark">Request Account Deletion</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    We&apos;ll permanently erase your account &amp; data within 14 business days.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="p-1.5 text-gray-400 hover:text-dark rounded-lg cursor-pointer"
                                aria-label="Close modal"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-[11px] font-bold text-dark uppercase tracking-wider">
                                    Why are you leaving? *
                                </label>
                                <div className="space-y-2">
                                    {reasons.map((opt) => (
                                        <label
                                            key={opt}
                                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                                                reason === opt
                                                    ? "border-red-300 bg-red-50/70 text-red-800"
                                                    : "border-gray-100 bg-gray-50/50 text-gray-700 hover:border-gray-200"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="deletionReason"
                                                value={opt}
                                                checked={reason === opt}
                                                onChange={(e) => setReason(e.target.value)}
                                                className="accent-red-600"
                                            />
                                            <span>{opt === "Other" ? "Other (please specify)" : opt}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-dark uppercase tracking-wider">
                                    {reason === "Other" ? "Please specify your reason *" : "Additional feedback (optional)"}
                                </label>
                                <textarea
                                    value={details}
                                    onChange={(e) => setDetails(e.target.value)}
                                    rows={3}
                                    maxLength={1000}
                                    placeholder={
                                        reason === "Other"
                                            ? "Tell us why you want to delete your account..."
                                            : "Anything we could improve? (optional)"
                                    }
                                    className="w-full border border-gray-200 bg-gray-50/50 rounded-xl p-3 text-xs text-dark focus:bg-white focus:border-primary outline-none resize-none"
                                />
                            </div>

                            {modalError && (
                                <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 flex items-center gap-1.5">
                                    <AlertCircle size={14} className="shrink-0" />
                                    {modalError}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="px-4 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-4 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {loading ? "Submitting..." : "Submit Deletion Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
