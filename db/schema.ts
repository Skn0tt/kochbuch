import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const rezepte = sqliteTable("rezepte", {
  slug: text("slug").primaryKey(),
  titel: text("titel").notNull(),
  beschreibung: text("beschreibung").notNull().default(""),
  foto: text("foto"),
  erstelltAm: integer("erstellt_am", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  aktualisiertAm: integer("aktualisiert_am", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const wochenplan = sqliteTable("wochenplan", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  rezeptSlug: text("rezept_slug")
    .notNull()
    .references(() => rezepte.slug, { onDelete: "cascade" }),
  status: text("status", { enum: ["geplant", "eingekauft", "gekocht"] })
    .notNull()
    .default("geplant"),
});
