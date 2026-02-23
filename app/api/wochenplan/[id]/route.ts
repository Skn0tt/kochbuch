import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wochenplan } from "@/db/schema";
import { eq } from "drizzle-orm";

const VALID_STATUS = ["geplant", "eingekauft", "gekocht"] as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (body.status && !VALID_STATUS.includes(body.status)) {
    return NextResponse.json(
      { error: `Ungültiger Status. Erlaubt: ${VALID_STATUS.join(", ")}` },
      { status: 400 }
    );
  }

  const updated = await db
    .update(wochenplan)
    .set({ status: body.status })
    .where(eq(wochenplan.id, id))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json({ error: "Eintrag nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json(updated[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = await db
    .delete(wochenplan)
    .where(eq(wochenplan.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Eintrag nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
