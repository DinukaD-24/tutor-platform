import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/auth";
import { tutorProfileUpdateSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const auth = await requireTutor();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tutor = await prisma.tutor.findUnique({
      where: { email: auth.user.email },
      include: {
        videos: {
          include: {
            topic: {
              include: { subject: true }
            }
          }
        },
        reviews: true
      }
    });

    if (!tutor) {
      return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
    }

    return NextResponse.json(tutor);
  } catch (error) {
    console.error("Fetch tutor profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const auth = await requireTutor();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tutor = await prisma.tutor.findUnique({
      where: { email: auth.user.email }
    });

    if (!tutor) {
      return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
    }


    const rawBody = await request.json();
    const validation = tutorProfileUpdateSchema.safeParse(rawBody);
    if (!validation.success) {
      const errorMessage = validation.error.issues.map((i) => i.message).join(". ");
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const {
      name,
      phone,
      university,
      subject,
      tutorType,
      experience,
      bio,
      teachingStyle,
      price,
      onlineAvailable,
      physicalAvailable,
      location,
      languages,
      syllabuses,
      grades,
      specializations,
      qualifications,
      image
    } = validation.data;

    const updated = await prisma.tutor.update({
      where: { id: tutor.id },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(university !== undefined && { university }),
        ...(subject !== undefined && { subject }),
        ...(tutorType !== undefined && { tutorType }),
        ...(experience !== undefined && { experience }),
        ...(bio !== undefined && { bio }),
        ...(teachingStyle !== undefined && { teachingStyle }),
        ...(price !== undefined && { price }),
        ...(onlineAvailable !== undefined && { onlineAvailable: Boolean(onlineAvailable) }),
        ...(physicalAvailable !== undefined && { physicalAvailable: Boolean(physicalAvailable) }),
        ...(location !== undefined && { location }),
        ...(languages !== undefined && { languages }),
        ...(syllabuses !== undefined && { syllabuses }),
        ...(grades !== undefined && { grades }),
        ...(specializations !== undefined && { specializations }),
        ...(qualifications !== undefined && { qualifications }),
        ...(image !== undefined && { image }),
      }
    });

    return NextResponse.json({ success: true, tutor: updated });
  } catch (error) {
    console.error("Update tutor profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
