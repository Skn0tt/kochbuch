import { db } from "@/db";
import { rezepte, wochenplan } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import RezeptForm from "@/components/RezeptForm";

export default async function RezeptSeite({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rezept = await db
    .select()
    .from(rezepte)
    .where(eq(rezepte.slug, slug))
    .get();

  if (!rezept) notFound();

  const imWochenplan = !!(await db
    .select({ id: wochenplan.id })
    .from(wochenplan)
    .where(eq(wochenplan.rezeptSlug, slug))
    .get());

  return (
    <RezeptForm
      rezept={{
        slug: rezept.slug,
        titel: rezept.titel,
        beschreibung: rezept.beschreibung,
        foto: rezept.foto,
      }}
      imWochenplan={imWochenplan}
    />
  );
}
