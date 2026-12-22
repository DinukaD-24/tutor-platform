import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithRole } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { tuitionRequestSchema } from "@/lib/validations";
import { resend } from "@/lib/resend";
import { findMatchingTutors } from "@/lib/matchTutors";
import { maskContactInfo } from "@/lib/maskContactInfo";

export const dynamic = "force-dynamic";


export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const syllabus = searchParams.get("syllabus");
        const mode = searchParams.get("mode");
        const search = searchParams.get("search");

        const where = {
            status: "active",
        };

        if (syllabus && syllabus !== "all") {
            where.syllabus = { contains: syllabus, mode: "insensitive" };
        }

        if (mode && mode !== "all") {
            where.mode = { contains: mode, mode: "insensitive" };
        }

        if (search) {
            where.OR = [
                { subject: { contains: search, mode: "insensitive" } },
                { gradeOrAge: { contains: search, mode: "insensitive" } },
                { message: { contains: search, mode: "insensitive" } },
                { location: { contains: search, mode: "insensitive" } },
                { syllabus: { contains: search, mode: "insensitive" } },
            ];
        }

        const requests = await prisma.tuitionRequest.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: 100,
        });

        // Hide student private name & email from the public GET API, and mask any contact info in message
        const safeRequests = requests.map((r) => ({
            id: r.id,
            posterRole: r.posterRole || "Student",
            syllabus: r.syllabus,
            gradeOrAge: r.gradeOrAge,
            subject: r.subject,
            medium: r.medium || "Any",
            classType: r.classType,
            mode: r.mode,
            location: r.location,
            message: maskContactInfo(r.message, "[Contact hidden — use Contact Student]"),
            createdAt: r.createdAt.toISOString(),
            status: r.status,
        }));

        return NextResponse.json(safeRequests);
    } catch (error) {
        console.error("Tuition requests GET error:", error);
        return NextResponse.json(
            { error: "Failed to fetch tuition requests." },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { limited, resetMs } = rateLimit(request, { limit: 5, windowMs: 300_000 });
        if (limited) {
            return NextResponse.json(
                { error: "Too many tuition requests submitted. Please wait a few minutes." },
                { status: 429, headers: { "Retry-After": String(Math.ceil(resetMs / 1000)) } }
            );
        }

        const { user, role } = await getCurrentUserWithRole();

        if (!user) {
            return NextResponse.json(
                { error: "Please sign in with Google to post a tuition request." },
                { status: 401 }
            );
        }

        if (role === "TUTOR") {
            return NextResponse.json(
                { error: "Tutors can respond to student requests, not post them." },
                { status: 403 }
            );
        }

        const rawBody = await request.json();
        const payloadToValidate = {
            ...rawBody,
            studentEmail: user?.email || rawBody.studentEmail,
            studentName: rawBody.studentName || user?.user_metadata?.full_name || user?.user_metadata?.name || "Student",
        };

        if (payloadToValidate.studentEmail) {
            const matchingTutor = await prisma.tutor.findFirst({
                where: { email: { equals: payloadToValidate.studentEmail.trim(), mode: "insensitive" } },
                select: { id: true },
            });
            if (matchingTutor) {
                return NextResponse.json(
                    { error: "Tutors can respond to student requests, not post them." },
                    { status: 403 }
                );
            }
        }

        const validation = tuitionRequestSchema.safeParse(payloadToValidate);
        if (!validation.success) {
            const errorMessage = validation.error.issues.map(i => i.message).join(". ");
            return NextResponse.json({ error: errorMessage }, { status: 400 });
        }

        const {
            studentName,
            posterRole,
            studentEmail,
            syllabus,
            gradeOrAge,
            subject,
            medium,
            classType,
            mode,
            location,
            message,
        } = validation.data;


        const newRequest = await prisma.tuitionRequest.create({
            data: {
                studentId: user?.id || null,
                studentName: studentName.trim(),
                posterRole: posterRole || "Student",
                studentEmail: studentEmail.trim(),
                syllabus: syllabus || "Local",
                gradeOrAge: gradeOrAge || "Not Specified",
                subject: subject.trim(),
                medium: medium || "Any",
                classType: classType || "Revision & Theory",
                mode: mode || "Online & Physical",
                location: location ? location.trim() : null,
                message: message.trim(),
                status: "active",
            },
        });

        // Match relevant tutors & send batch notification emails via Resend
        let notifiedTutorsCount = 0;
        try {
            const modeLower = (newRequest.mode || "").toLowerCase();
            const isPhysicalOnly = modeLower.includes("physical") && !modeLower.includes("online");
            const isOnlineOnly = modeLower.includes("online") && !modeLower.includes("physical");

            const tutorWhere = {
                syllabuses: { has: newRequest.syllabus },
                ...(isPhysicalOnly ? { physicalAvailable: true } : {}),
                ...(isOnlineOnly ? { onlineAvailable: true } : {}),
            };

            const candidates = await prisma.tutor.findMany({
                where: tutorWhere,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    subject: true,
                    specializations: true,
                    grades: true,
                    languages: true,
                    location: true,
                    onlineAvailable: true,
                    physicalAvailable: true,
                    rating: true,
                },
            });

            const matchedTutors = findMatchingTutors(newRequest, candidates, 15);

            if (matchedTutors.length > 0) {
                const safeMsg = maskContactInfo(newRequest.message, "[Contact hidden — respond on TutorHub]")
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/\n/g, "<br>");

                const emails = matchedTutors.map((tutor) => ({
                    from: "TutorHub.LK <noreply@tutorhub.lk>",
                    to: tutor.email,
                    subject: `New Student Request: ${newRequest.subject} (${newRequest.syllabus} · ${newRequest.gradeOrAge})`,
                    html: `
                        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
                            <div style="background: linear-gradient(135deg, #063d34, #0d8a6e); padding: 24px; border-radius: 16px 16px 0 0; color: #ffffff;">
                                <p style="margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.85;">New Matching Tuition Request</p>
                                <h2 style="margin: 0; font-size: 20px;">${newRequest.subject} — ${newRequest.gradeOrAge}</h2>
                            </div>
                            <div style="background: #ffffff; border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
                                <p style="margin-top: 0;">Hi <strong>${tutor.name}</strong>,</p>
                                <p style="color: #4b5563; line-height: 1.6;">
                                    A student/parent just posted a tuition request on <strong>TutorHub.LK</strong> that matches your teaching profile:
                                </p>
                                <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; background: #f9fafb; border-radius: 12px; overflow: hidden;">
                                    <tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Syllabus</td><td style="padding: 8px 12px;">${newRequest.syllabus}</td></tr>
                                    <tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Grade / Level</td><td style="padding: 8px 12px;">${newRequest.gradeOrAge}</td></tr>
                                    <tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Subject</td><td style="padding: 8px 12px;">${newRequest.subject}</td></tr>
                                    ${newRequest.medium && newRequest.medium !== "Any" ? `<tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Medium</td><td style="padding: 8px 12px;">${newRequest.medium} Medium</td></tr>` : ""}
                                    <tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Class Mode</td><td style="padding: 8px 12px;">${newRequest.mode}</td></tr>
                                    ${newRequest.location ? `<tr><td style="padding: 8px 12px; color: #6b7280; font-weight: bold;">Location</td><td style="padding: 8px 12px;">${newRequest.location}</td></tr>` : ""}
                                </table>
                                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 14px; margin: 16px 0; font-size: 13px; line-height: 1.6; color: #166534;">
                                    <strong>Requirements:</strong><br/>${safeMsg}
                                </div>
                                <div style="text-align: center; margin: 24px 0 8px 0;">
                                    <a href="https://www.tutorhub.lk/explore" style="display: inline-block; background: #0d8a6e; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 26px; border-radius: 999px; font-size: 14px;">
                                        View Request &amp; Send Offer →
                                    </a>
                                </div>
                                <p style="font-size: 11px; color: #9ca3af; text-align: center; margin-top: 20px;">
                                    Sign in to your TutorHub account on the Explore page to send an offer directly to the student.
                                </p>
                            </div>
                        </div>
                    `,
                }));

                const batchRes = await resend.batch.send(emails);
                if (batchRes?.error) {
                    console.error("[Resend] Tutor request batch alert error:", batchRes.error);
                } else {
                    notifiedTutorsCount = matchedTutors.length;
                }
            }
        } catch (notifyErr) {
            console.error("[TuitionRequest] Tutor matching/notification error:", notifyErr);
        }

        return NextResponse.json(
            { success: true, id: newRequest.id, notifiedTutorsCount },
            { status: 201 }
        );
    } catch (error) {
        console.error("Tuition request create POST error:", error);
        return NextResponse.json(
            { error: "Failed to create tuition request." },
            { status: 500 }
        );
    }
}

