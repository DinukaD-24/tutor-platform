import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { createClient } from "@/utils/supabase/server";
import { rateLimit } from "@/lib/rateLimit";
import { escapeHtml } from "@/lib/sanitize";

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

    const name =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email.split("@")[0];

    await prisma.contactMessage.create({
      data: {
        name,
        email: user.email,
        subject: "[DATA DELETION REQUEST]",
        message: `User ${user.email} (Supabase UID: ${user.id}) requested full account and personal data erasure under PDPA.`,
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
          <p>Please erase this user's records across Prisma tables and Supabase Auth within 14 business days and confirm via email.</p>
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
