import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithRole, requireStudent } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";

    if (mine) {
      const { user } = await getCurrentUserWithRole();
      if (!user?.email) {
        return NextResponse.json({ review: null });
      }
      const existing = await prisma.platformReview.findFirst({
        where: { userEmail: user.email.toLowerCase().trim() },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ review: existing || null });
    }

    const reviews = await prisma.platformReview.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        name: true,
        role: true,
        subtitle: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Error fetching platform reviews:", error);
    return NextResponse.json({ error: "Failed to fetch platform reviews" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireStudent();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { user, role } = auth;
    const email = user.email.toLowerCase().trim();
    const body = await request.json();
    const ratingNum = Number(body.rating);
    const comment = (body.comment || "").trim();

    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5." },
        { status: 400 }
      );
    }

    if (comment.length < 10) {
      return NextResponse.json(
        { error: "Please write at least 10 characters about your experience." },
        { status: 400 }
      );
    }

    if (comment.length > 1000) {
      return NextResponse.json(
        { error: "Review must be 1000 characters or fewer." },
        { status: 400 }
      );
    }

    // Resolve display name & subtitle from Tutor or Student profile
    let displayName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      email.split("@")[0];
    let reviewerRole = role === "TUTOR" ? "TUTOR" : "STUDENT";
    let subtitle = reviewerRole === "TUTOR" ? "Verified Tutor" : "Student";

    const tutor = await prisma.tutor.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { name: true, subject: true },
    });

    if (tutor) {
      displayName = tutor.name;
      reviewerRole = "TUTOR";
      subtitle = tutor.subject ? `${tutor.subject} Tutor` : "Verified Tutor";
    } else {
      const student = await prisma.student.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        select: { name: true },
      });
      if (student?.name) displayName = student.name;
    }

    // Allow users to update their existing review (resets approval for moderation)
    const existing = await prisma.platformReview.findFirst({
      where: { userEmail: email },
    });

    let saved;
    if (existing) {
      saved = await prisma.platformReview.update({
        where: { id: existing.id },
        data: {
          name: displayName,
          role: reviewerRole,
          subtitle,
          rating: Math.round(ratingNum),
          comment,
          approved: false,
        },
      });
    } else {
      saved = await prisma.platformReview.create({
        data: {
          userId: user.id || null,
          userEmail: email,
          name: displayName,
          role: reviewerRole,
          subtitle,
          rating: Math.round(ratingNum),
          comment,
          approved: false,
        },
      });
    }

    return NextResponse.json({ success: true, review: saved }, { status: existing ? 200 : 201 });
  } catch (error) {
    console.error("Error submitting platform review:", error);
    return NextResponse.json(
      { error: "Failed to submit review. Please try again." },
      { status: 500 }
    );
  }
}
