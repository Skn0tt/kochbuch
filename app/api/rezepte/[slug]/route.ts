import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rezepte } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const rezept = await db.select().from(rezepte).where(eq(rezepte.slug, slug)).get();

  if (!rezept) {
    return NextResponse.json({ error: "Rezept nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json(rezept);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await request.json();

  const updated = await db
    .update(rezepte)
    .set({
      ...body,
      aktualisiertAm: new Date(),
    })
    .where(eq(rezepte.slug, slug))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json({ error: "Rezept nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json(updated[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const deleted = await db
    .delete(rezepte)
    .where(eq(rezepte.slug, slug))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Rezept nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
