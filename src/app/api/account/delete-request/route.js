import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { createClient } from "@/utils/supabase/server";
import { rateLimit } from "@/lib/rateLimit";
import { escapeHtml } from "@/lib/sanitize";

const ALLOWED_REASONS = [
  "I already found a tutor / finished my exams",
  "Couldn't find a tutor for my subject or syllabus",
  "I'm no longer teaching / taking new students",
  "Not getting enough student enquiries",
  "Privacy or data concerns",
  "Created a duplicate account / wrong email",
  "Other",
];

export async function POST(request) {
  try {
    const { limited, resetMs } = rateLimit(request, { limit: 3, windowMs: 300_000 });
    if (limited) {
      return NextResponse.json(
        { error: "Too many deletion requests. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(resetMs / 1000)) } }
      );
    }

    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return NextResponse.json(
        { error: "Authentication required to submit a data deletion request." },
        { status: 401 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      // Allow empty body fallback
    }

    const rawReason = typeof body?.reason === "string" ? body.reason.trim() : "";
    const rawDetails = typeof body?.details === "string" ? body.details.trim().slice(0, 1000) : "";

    if (!rawReason) {
      return NextResponse.json(
        { error: "Please select a reason for deleting your account." },
        { status: 400 }
      );
    }

    const reason = ALLOWED_REASONS.includes(rawReason) ? rawReason : "Other";
    if (reason === "Other" && rawDetails.length < 3) {
      return NextResponse.json(
        { error: "Please specify your reason in the text box." },
        { status: 400 }
      );
    }

    const name =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email.split("@")[0];

    const structuredMessage = JSON.stringify({
      uid: user.id,
      reason,
      details: rawDetails || null,
    });

    await prisma.contactMessage.create({
      data: {
        name,
        email: user.email,
        subject: "[DATA DELETION REQUEST]",
        message: structuredMessage,
      },
    });

    try {
      await resend.emails.send({
        from: "TutorHub.LK <noreply@tutorhub.lk>",
        to: "tutorhubadmin@gmail.com",
        subject: `[PDPA DATA DELETION REQUEST] ${user.email}`,
        html: `
          <h2>Account &amp; Personal Data Deletion Request</h2>
          <p><strong>Email:</strong> ${escapeHtml(user.email)}</p>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Supabase User ID:</strong> ${escapeHtml(user.id)}</p>
          <p><strong>Reason:</strong> ${escapeHtml(reason)}</p>
          ${rawDetails ? `<p><strong>Additional Details:</strong><br/>${escapeHtml(rawDetails).replace(/\n/g, "<br>")}</p>` : ""}
          <p>Review and manage this request in the Admin Console under <strong>Deletion Requests</strong>, and erase the user's records across Prisma and Supabase Auth within 14 business days.</p>
        `,
      });
    } catch (emailErr) {
      console.error("Deletion request email failed (request still logged in DB):", emailErr);
    }

    return NextResponse.json(
      { success: true, message: "Your account deletion request has been logged. Our team will complete it within 14 business days." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Account deletion request error:", err);
    return NextResponse.json(
      { error: "Failed to submit deletion request. Please email tutorhubadmin@gmail.com." },
      { status: 500 }
    );
  }
}
