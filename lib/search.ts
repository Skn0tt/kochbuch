import { create, insert, remove, search, type AnyOrama } from "@orama/orama";
import { db } from "@/db";
import { rezepte } from "@/db/schema";

let oramaDb: AnyOrama | null = null;
let initPromise: Promise<AnyOrama> | null = null;

async function getIndex() {
  if (oramaDb) return oramaDb;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const idx = await create({
      schema: {
        slug: "string",
        titel: "string",
        beschreibung: "string",
      },
    });

    const all = await db.select().from(rezepte).all();
    for (const r of all) {
      await insert(idx, {
        slug: r.slug,
        titel: r.titel,
        beschreibung: r.beschreibung,
      });
    }

    oramaDb = idx;
    return idx;
  })();

  return initPromise;
}

export async function sucheRezepte(query: string) {
  const index = await getIndex();
  const results = await search(index, {
    term: query,
    tolerance: 1,
    properties: ["titel", "beschreibung"],
  });
  return results.hits.map((hit: { document: unknown }) => hit.document);
}

export async function indexRezept(rezept: {
  slug: string;
  titel: string;
  beschreibung: string;
}) {
  const index = await getIndex();
  await insert(index, rezept);
}

export async function entferneRezeptAusIndex(slug: string) {
  const index = await getIndex();
  const results = await search(index, { term: slug, properties: ["slug"], exact: true });
  for (const hit of results.hits) {
    await remove(index, hit.id);
  }
}

export function invalidateIndex() {
  oramaDb = null;
  initPromise = null;
}
