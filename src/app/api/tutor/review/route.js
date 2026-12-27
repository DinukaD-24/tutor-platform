import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStudent } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  try {
    const { limited, resetMs } = rateLimit(request, { limit: 5, windowMs: 300_000 });
    if (limited) {
      return NextResponse.json(
        { error: "Too many reviews submitted. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(resetMs / 1000)) } }
      );
    }

    // Require any authenticated user — prevents anonymous spam reviews
    const auth = await requireStudent();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const user = auth.user;

    const body = await request.json();
    const { tutorId, studentName, rating, comment } = body;

    if (!tutorId || !studentName || !rating) {
      return NextResponse.json(
        { error: "Please provide tutor ID, your name, and a rating." },
        { status: 400 }
      );
    }

    const ratingNum = Number(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json(
        { error: "Rating must be a number between 1 and 5." },
        { status: 400 }
      );
    }

    // Check tutor exists
    const tutor = await prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found." }, { status: 404 });
    }

    // Prevent tutors from reviewing themselves or other tutors
    if (user.email.toLowerCase() === tutor.email.toLowerCase()) {
      return NextResponse.json(
        { error: "You cannot write a review for your own profile." },
        { status: 403 }
      );
    }

    const isReviewerATutor = await prisma.tutor.findUnique({
      where: { email: user.email.toLowerCase() },
      select: { id: true },
    });

    if (isReviewerATutor) {
      return NextResponse.json(
        { error: "Tutors cannot write reviews for other tutors." },
        { status: 403 }
      );
    }

    // Create the review and recalculate tutor rating atomically
    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          student: studentName.trim(),
          rating: ratingNum,
          comment: comment?.trim() || null,
          date: new Date(),
          tutorId,
        },
      });

      const allReviews = await tx.review.findMany({
        where: { tutorId },
        select: { rating: true },
      });

      const newCount = allReviews.length;
      const newAvg = allReviews.reduce((sum, r) => sum + r.rating, 0) / newCount;

      await tx.tutor.update({
        where: { id: tutorId },
        data: {
          rating: parseFloat(newAvg.toFixed(2)),
          reviewsCount: newCount,
        },
      });

      return created;
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error) {
    console.error("Review submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit review. Please try again." },
      { status: 500 }
    );
  }
}
