import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function parseDeletionPayload(message) {
  try {
    const parsed = JSON.parse(message);
    if (parsed && typeof parsed === "object") {
      return {
        uid: parsed.uid || null,
        reason: parsed.reason || "Not specified",
        details: parsed.details || null,
      };
    }
  } catch {
    // Fallback for legacy plain-text deletion messages
  }
  const uidMatch = typeof message === "string" ? message.match(/Supabase UID:\s*([a-zA-Z0-9-]+)/) : null;
  return {
    uid: uidMatch ? uidMatch[1] : null,
    reason: "Not specified",
    details: message || null,
  };
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rows = await prisma.contactMessage.findMany({
      where: { subject: "[DATA DELETION REQUEST]" },
      orderBy: { createdAt: "desc" },
    });

    const formatted = rows.map((row) => {
      const parsed = parseDeletionPayload(row.message);
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        createdAt: row.createdAt.toISOString(),
        uid: parsed.uid,
        reason: parsed.reason,
        details: parsed.details,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Fetch deletion requests error:", error);
    return NextResponse.json({ error: "Failed to fetch deletion requests." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Request ID is required." }, { status: 400 });
    }

    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    if (!existing || existing.subject !== "[DATA DELETION REQUEST]") {
      return NextResponse.json({ error: "Deletion request not found." }, { status: 404 });
    }

    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete deletion request error:", error);
    return NextResponse.json({ error: "Failed to dismiss deletion request." }, { status: 500 });
  }
}
