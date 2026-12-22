import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { rateLimit } from "@/lib/rateLimit";
import { escapeHtml } from "@/lib/sanitize";
import { tutorApplicationSchema } from "@/lib/validations";

export async function POST(request) {
  try {
    const { limited, resetMs } = rateLimit(request, { limit: 5, windowMs: 300_000 });
    if (limited) {
      return NextResponse.json(
        { error: "Too many applications submitted. Please wait a few minutes before trying again." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(resetMs / 1000)) } }
      );
    }

    const rawBody = await request.json();
    
    // Normalize array inputs if present
    const normalizedBody = {
      ...rawBody,
      subjects: Array.isArray(rawBody.subjects) ? rawBody.subjects.join(", ") : rawBody.subjects,
      syllabuses: Array.isArray(rawBody.syllabuses) ? rawBody.syllabuses.join(", ") : rawBody.syllabuses,
      grades: Array.isArray(rawBody.grades) ? rawBody.grades.join(", ") : rawBody.grades,
      mediums: Array.isArray(rawBody.mediums) ? rawBody.mediums.join(", ") : rawBody.mediums,
    };

    const validation = tutorApplicationSchema.safeParse(normalizedBody);
    if (!validation.success) {
      const errorMessage = validation.error.issues.map(i => i.message).join(". ");
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const { name, email, phone, university, tutorType, subjects, syllabuses, grades, mediums, experience, bio, location, onlineAvailable, physicalAvailable, image, teachingStyle } = validation.data;


    const saved = await prisma.tutorApplication.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone ? phone.trim() : null,
        university: university ? university.trim() : null,
        tutorType: tutorType ? tutorType.trim() : "Private Tutor",
        subjects: subjects.trim(),
        syllabuses: syllabuses.trim(),
        grades: grades ? grades.trim() : "",
        mediums: mediums ? mediums.trim() : "English, Sinhala",
        location: location ? location.trim() : null,
        onlineAvailable: Boolean(onlineAvailable),
        physicalAvailable: Boolean(physicalAvailable),
        experience: experience ? experience.trim() : null,
        bio: bio.trim(),
        image: image ? image.trim() : null,
        teachingStyle: teachingStyle ? teachingStyle.trim() : null,
      },
    });

    // IMPORTANT: Must await before returning — in Vercel serverless, the function is killed
    // immediately after NextResponse.json() is returned, so fire-and-forget promises never complete.
    const emailResults = await Promise.allSettled([
      resend.emails.send({
        from: "TutorHub.LK <noreply@tutorhub.lk>",
        to: "tutorhubadmin@gmail.com",
        subject: `New Tutor Application: ${saved.name}`,
        html: `
          <h2>New Tutor Application Received</h2>
          <p><strong>Name:</strong> ${escapeHtml(saved.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(saved.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(saved.phone || "Not provided")}</p>
          <p><strong>Tutor Type:</strong> ${escapeHtml(saved.tutorType || "Private Tutor")}</p>
          <p><strong>Location:</strong> ${escapeHtml(saved.location || "Not provided")}</p>
          <p><strong>Class Format:</strong> ${saved.onlineAvailable ? "Online" : ""} ${saved.physicalAvailable ? "Physical" : ""}</p>
          <p><strong>University:</strong> ${escapeHtml(saved.university || "Not provided")}</p>
          <p><strong>Subjects:</strong> ${escapeHtml(saved.subjects)}</p>
          <p><strong>Syllabuses:</strong> ${escapeHtml(saved.syllabuses)}</p>
          <p><strong>Grades / Levels:</strong> ${escapeHtml(saved.grades || "Not specified")}</p>
          <p><strong>Mediums:</strong> ${escapeHtml(saved.mediums)}</p>
          <p><strong>Experience:</strong> ${escapeHtml(saved.experience || "Not provided")}</p>
          <p><strong>Bio:</strong></p>
          <p>${escapeHtml(saved.bio).replace(/\n/g, "<br>")}</p>
        `,
      }),
      resend.emails.send({
        from: "TutorHub.LK <noreply@tutorhub.lk>",
        to: saved.email,
        subject: "We've received your tutor application — TutorHub.LK",
        html: `
          <h2>Thanks for applying, ${escapeHtml(saved.name)}!</h2>
          <p>We've received your tutor application and our team will review it shortly.</p>
          <p>You'll get another email as soon as a decision is made.</p>
          <p>— The TutorHub.LK Team</p>
        `,
      })
    ]);

    emailResults.forEach((result, i) => {
      const label = i === 0 ? "Admin notification" : "Applicant confirmation";
      if (result.status === "rejected") {
        console.error(`[Resend] ${label} email FAILED:`, result.reason);
      } else {
        console.log(`[Resend] ${label} email sent OK. id=`, result.value?.data?.id);
      }
    });

    return NextResponse.json({ success: true, id: saved.id }, { status: 201 });
  } catch (error) {
    console.error("Tutor application error:", error);
    return NextResponse.json(
      { error: "Failed to save tutor application. Please try again." },
      { status: 500 }
    );
  }
}