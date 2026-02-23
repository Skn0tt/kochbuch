import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rezepte } from "@/db/schema";
import { slugify } from "@/lib/slugify";

export async function GET() {
  const all = await db.select().from(rezepte).all();
  return NextResponse.json(all);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { titel, beschreibung, foto } = body;

  if (!titel || typeof titel !== "string") {
    return NextResponse.json({ error: "Titel ist erforderlich" }, { status: 400 });
  }

  const slug = slugify(titel);

  const neu = await db
    .insert(rezepte)
    .values({
      slug,
      titel,
      beschreibung: beschreibung ?? "",
      foto: foto ?? null,
    })
    .returning();

  return NextResponse.json(neu[0], { status: 201 });
}
