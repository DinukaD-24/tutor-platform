"use client";

import { useState, useEffect } from "react";
import { Star, MessageSquareQuote, CheckCircle2, Clock, Send } from "lucide-react";

export default function PlatformReviewCard() {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetch("/api/platform-reviews?mine=true")
      .then((res) => res.json())
      .then((data) => {
        if (data?.review) {
          setExisting(data.review);
          setRating(data.review.rating || 5);
          setComment(data.review.comment || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (comment.trim().length < 10) {
      setMessage({ type: "error", text: "Please write at least 10 characters about your experience." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/platform-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to submit review." });
        return;
      }
      setExisting(data.review);
      setMessage({
        type: "success",
        text: "Thank you! Your review has been submitted and will appear on the homepage once approved.",
      });
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.015)] text-center text-sm text-gray-400">
        Loading your feedback status...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.015)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-dark flex items-center gap-2">
            <MessageSquareQuote size={20} className="text-primary" />
            Share Your TutorHub Story
          </h2>
          <p className="text-xs text-gray-500">
            Got students through TutorHub? Leave a quick review about your experience on the platform.
          </p>
        </div>

        {existing && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${
              existing.approved
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {existing.approved ? <CheckCircle2 size={14} /> : <Clock size={14} />}
            {existing.approved ? "Live on Homepage" : "Pending Approval"}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
            Your Rating
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 transition-transform hover:scale-110 cursor-pointer"
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              >
                <Star
                  size={28}
                  className={
                    star <= (hoverRating || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-200"
                  }
                />
              </button>
            ))}
            <span className="ml-2 text-sm font-bold text-dark">{rating} / 5</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
            Your Experience
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            maxLength={1000}
            required
            placeholder="Share how TutorHub helped you connect with students, how easy it was to use, etc."
            className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl p-4 text-sm text-dark outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
          />
          <p className="text-[11px] text-gray-400 text-right">{comment.length} / 1000</p>
        </div>

        {message.text && (
          <div
            className={`px-4 py-3 rounded-xl text-xs font-bold border ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-red-50 text-red-600 border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <p className="text-[11px] text-gray-400">
            {existing
              ? "Updating your review will re-submit it for admin approval."
              : "Reviews are checked before appearing publicly on the homepage."}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-glow-primary transition-all cursor-pointer"
          >
            <Send size={15} />
            {submitting ? "Submitting..." : existing ? "Update Review" : "Submit Review"}
          </button>
        </div>
      </form>
    </div>
  );
}
