import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/auth";
import { findMatchingTutors } from "@/lib/matchTutors";
import { maskContactInfo } from "@/lib/maskContactInfo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireTutor();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const email = auth.user.email.toLowerCase().trim();
    const tutor = await prisma.tutor.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        specializations: true,
        syllabuses: true,
        grades: true,
        languages: true,
        location: true,
        onlineAvailable: true,
        physicalAvailable: true,
        rating: true,
      },
    });

    if (!tutor) {
      return NextResponse.json({ requests: [] });
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeRequests = await prisma.tuitionRequest.findMany({
      where: {
        status: "active",
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        contacts: {
          where: { tutorId: tutor.id },
          select: { id: true },
        },
      },
    });

    const tutorSyllabuses = tutor.syllabuses || [];
    const matched = [];

    for (const req of activeRequests) {
      // Skip requests this tutor already responded to
      if (req.contacts && req.contacts.length > 0) continue;

      // Step 1: Syllabus & class mode hard pre-filter
      if (!tutorSyllabuses.includes(req.syllabus)) continue;

      const modeLower = (req.mode || "").toLowerCase();
      const isPhysicalOnly = modeLower.includes("physical") && !modeLower.includes("online");
      const isOnlineOnly = modeLower.includes("online") && !modeLower.includes("physical");
      if (isPhysicalOnly && !tutor.physicalAvailable) continue;
      if (isOnlineOnly && !tutor.onlineAvailable) continue;

      // Step 2: Run shared matching engine
      const hits = findMatchingTutors(req, [tutor], 1);
      if (hits.length > 0) {
        matched.push({
          id: req.id,
          posterRole: req.posterRole || "Student",
          syllabus: req.syllabus,
          gradeOrAge: req.gradeOrAge,
          subject: req.subject,
          medium: req.medium || "Any",
          classType: req.classType,
          mode: req.mode,
          location: req.location,
          message: maskContactInfo(req.message, "[Contact hidden]"),
          createdAt: req.createdAt.toISOString(),
        });
      }
    }

    return NextResponse.json({ requests: matched });
  } catch (error) {
    console.error("Error fetching matching tuition requests:", error);
    return NextResponse.json({ error: "Failed to fetch matching requests" }, { status: 500 });
  }
}
