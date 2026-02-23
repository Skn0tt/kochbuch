import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wochenplan, rezepte } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const all = await db
    .select({
      id: wochenplan.id,
      rezeptSlug: wochenplan.rezeptSlug,
      status: wochenplan.status,
      titel: rezepte.titel,
      foto: rezepte.foto,
    })
    .from(wochenplan)
    .innerJoin(rezepte, eq(wochenplan.rezeptSlug, rezepte.slug))
    .all();

  return NextResponse.json(all);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { rezeptSlug } = body;

  if (!rezeptSlug || typeof rezeptSlug !== "string") {
    return NextResponse.json({ error: "rezeptSlug ist erforderlich" }, { status: 400 });
  }

  const rezept = await db.select().from(rezepte).where(eq(rezepte.slug, rezeptSlug)).get();
  if (!rezept) {
    return NextResponse.json({ error: "Rezept nicht gefunden" }, { status: 404 });
  }

  const neu = await db
    .insert(wochenplan)
    .values({ rezeptSlug })
    .returning();

  return NextResponse.json(neu[0], { status: 201 });
}
