"use client";

import { useState, useEffect } from "react";
import { Star, CheckCircle2, EyeOff, Trash2, RefreshCw, MessageSquareQuote } from "lucide-react";

export default function AdminPlatformReviewsTab() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/platform-reviews");
      if (res.ok) {
        setReviews(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch platform reviews:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/platform-reviews")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch((e) => console.error("Failed to fetch platform reviews:", e))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleApprove = async (id, approved) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/platform-reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, approved }),
      });
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved } : r)));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this platform review permanently?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/platform-reviews?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-extrabold text-dark flex items-center gap-2">
          <MessageSquareQuote size={18} className="text-primary" />
          Platform Reviews ({reviews.length})
        </h2>
        <button
          onClick={fetchReviews}
          className="p-2 text-gray-400 hover:text-primary transition-colors cursor-pointer"
          aria-label="Refresh platform reviews"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center text-sm text-gray-400">
          Loading platform reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-2">
          <MessageSquareQuote size={28} className="mx-auto text-gray-300" />
          <p className="text-sm font-bold text-dark">No platform reviews yet</p>
          <p className="text-xs text-gray-400">
            Tutors can submit their stories from the &ldquo;Share Feedback&rdquo; tab in their dashboard.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-sm font-black text-dark">{r.name}</strong>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {r.role}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      r.approved
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {r.approved ? "Approved (Live)" : "Pending"}
                  </span>
                  <span className="text-[11px] text-gray-400">{r.userEmail}</span>
                </div>

                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}
                    />
                  ))}
                  {r.subtitle && <span className="ml-2 text-xs text-gray-400">• {r.subtitle}</span>}
                </div>

                <p className="text-sm text-gray-700 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {r.approved ? (
                  <button
                    disabled={busyId === r.id}
                    onClick={() => toggleApprove(r.id, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 cursor-pointer disabled:opacity-50"
                  >
                    <EyeOff size={14} />
                    Hide
                  </button>
                ) : (
                  <button
                    disabled={busyId === r.id}
                    onClick={() => toggleApprove(r.id, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 size={14} />
                    Approve
                  </button>
                )}
                <button
                  disabled={busyId === r.id}
                  onClick={() => handleDelete(r.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
