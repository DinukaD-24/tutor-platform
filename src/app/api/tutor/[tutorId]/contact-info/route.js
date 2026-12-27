import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Authentication required to view tutor contact details." },
        { status: 401 }
      );
    }

    const { tutorId } = await params;
    const tutor = await prisma.tutor.findFirst({
      where: {
        OR: [{ id: tutorId }, { slug: tutorId }],
      },
      select: {
        email: true,
        phone: true,
        location: true,
      },
    });

    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        email: tutor.email || null,
        phone: tutor.phone || null,
        location: tutor.location || null,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (err) {
    console.error("Fetch tutor contact info error:", err);
    return NextResponse.json({ error: "Failed to load contact details." }, { status: 500 });
  }
}
