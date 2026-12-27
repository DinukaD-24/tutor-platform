"use client";

import { useState, useEffect } from "react";
import { Trash2, RefreshCw, Copy, Check, Mail, ShieldAlert, Clock } from "lucide-react";

export default function AdminDeletionRequestsTab() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [copiedId, setCopiedId] = useState(null);
    const [dismissingId, setDismissingId] = useState(null);

    const fetchRequests = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/admin/deletion-requests");
            if (res.ok) {
                const data = await res.json();
                setRequests(data);
            } else {
                const err = await res.json();
                setError(err.error || "Failed to load deletion requests.");
            }
        } catch {
            setError("Network error loading deletion requests.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleCopyUid = (id, uid) => {
        if (!uid) return;
        navigator.clipboard?.writeText(uid);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    const handleResolve = async (req) => {
        const confirmed = window.confirm(
            `Mark deletion request from ${req.email} as resolved?\n\nMake sure you have already deleted their records from Database Manager and Supabase Auth.`
        );
        if (!confirmed) return;

        setDismissingId(req.id);
        try {
            const res = await fetch(`/api/admin/deletion-requests?id=${encodeURIComponent(req.id)}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setRequests((prev) => prev.filter((item) => item.id !== req.id));
            } else {
                const err = await res.json();
                alert(err.error || "Failed to resolve request.");
            }
        } catch {
            alert("Network error resolving request.");
        } finally {
            setDismissingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-black text-dark">Account &amp; Data Deletion Requests</h2>
                    <p className="text-xs text-gray-500 mt-1">
                        PDPA erasure requests submitted from Student &amp; Tutor dashboards. Erase records in Database Manager + Supabase Auth, then mark resolved.
                    </p>
                </div>
                <button
                    onClick={fetchRequests}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 hover:border-primary/40 text-xs font-bold text-dark rounded-xl transition-all cursor-pointer"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-semibold">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="py-12 text-center text-gray-400 text-sm">Loading deletion requests...</div>
            ) : requests.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-2 shadow-xs">
                    <ShieldAlert size={32} className="mx-auto text-gray-300" />
                    <p className="font-bold text-sm text-dark">No pending deletion requests</p>
                    <p className="text-xs text-gray-400">
                        When a user requests account erasure from their dashboard, it will appear here with their reason and Supabase UID.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {requests.map((req) => (
                        <div
                            key={req.id}
                            className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-4"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-black text-base text-dark">{req.name}</h3>
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
                                            PDPA Erasure
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium">{req.email}</p>
                                </div>
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400">
                                    <Clock size={12} />
                                    {new Date(req.createdAt).toLocaleString()}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-gray-50/70 rounded-2xl p-4 border border-gray-100 text-xs">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
                                        Selected Reason
                                    </span>
                                    <p className="font-bold text-dark">{req.reason}</p>
                                    {req.details && (
                                        <p className="text-gray-600 leading-relaxed pt-1 whitespace-pre-line">
                                            &ldquo;{req.details}&rdquo;
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
                                        Supabase Auth UID
                                    </span>
                                    {req.uid ? (
                                        <div className="flex items-center gap-2">
                                            <code className="text-[11px] font-mono bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-dark break-all">
                                                {req.uid}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyUid(req.id, req.uid)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-gray-200 hover:border-primary/40 rounded-lg text-[11px] font-bold text-gray-600 hover:text-primary cursor-pointer shrink-0"
                                            >
                                                {copiedId === req.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                                                {copiedId === req.id ? "Copied" : "Copy"}
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="text-gray-400">Not recorded</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                                <a
                                    href={`mailto:${encodeURIComponent(req.email)}?subject=${encodeURIComponent("Your TutorHub.LK Account Deletion Request")}`}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-dark text-xs font-bold rounded-xl transition-colors"
                                >
                                    <Mail size={13} />
                                    Reply to User
                                </a>
                                <button
                                    type="button"
                                    onClick={() => handleResolve(req)}
                                    disabled={dismissingId === req.id}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    <Trash2 size={13} />
                                    {dismissingId === req.id ? "Resolving..." : "Mark Resolved & Clear"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
