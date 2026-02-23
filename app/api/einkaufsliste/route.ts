import { NextResponse } from "next/server";
import { db } from "@/db";
import { wochenplan, rezepte } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const eintraege = await db
    .select({
      rezeptSlug: wochenplan.rezeptSlug,
      titel: rezepte.titel,
      beschreibung: rezepte.beschreibung,
    })
    .from(wochenplan)
    .innerJoin(rezepte, eq(wochenplan.rezeptSlug, rezepte.slug))
    .where(eq(wochenplan.status, "geplant"))
    .all();

  return NextResponse.json(eintraege);
}
