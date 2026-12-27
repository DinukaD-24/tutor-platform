"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, CheckCircle2, AlertCircle } from "lucide-react";

export default function DeleteAccountRequestButton() {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: "", message: "" });

    const handleRequestDeletion = async () => {
        const confirmed = window.confirm(
            "Request permanent deletion of your TutorHub.LK account and personal data?\n\nOur team will process and confirm your erasure request within 14 business days under Sri Lanka's PDPA."
        );
        if (!confirmed) return;

        setLoading(true);
        setStatus({ type: "", message: "" });
        try {
            const res = await fetch("/api/account/delete-request", {
                method: "POST",
            });
            const data = await res.json();
            if (res.ok) {
                setStatus({
                    type: "success",
                    message: data.message || "Your account deletion request has been logged.",
                });
            } else {
                setStatus({
                    type: "error",
                    message: data.error || "Failed to submit deletion request.",
                });
            }
        } catch {
            setStatus({
                type: "error",
                message: "Network error. Please try again or email tutorhubadmin@gmail.com.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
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
                onClick={handleRequestDeletion}
                disabled={loading || status.type === "success"}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Trash2 size={14} />
                {loading
                    ? "Submitting..."
                    : status.type === "success"
                        ? "Request Logged"
                        : "Request Account Deletion"}
            </button>
        </div>
    );
}
