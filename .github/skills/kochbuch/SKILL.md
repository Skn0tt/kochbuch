---
name: kochbuch
description: 'Interact with the Kochbuch recipe management system. Use when managing recipes, the weekly meal plan (Wochenplan), searching for meals, or building a shopping list for Bring!. Covers all REST API endpoints.'
---

# Kochbuch – Rezeptverwaltung & Wochenplaner

WG-Kochbuch mit REST-API. Kein Auth – alle Endpoints offen.

## Datenmodell

**Rezept**: `slug` (PK, aus Titel generiert), `titel`, `beschreibung` (Markdown-Freitext), `foto` (URL oder null)

**Wochenplan-Eintrag**: `id` (UUID), `rezeptSlug` (FK), `status` (`geplant` → `eingekauft` → `gekocht`)

Die `beschreibung` ist unstrukturiertes Markdown – Zutaten, Schritte, Links, alles gemischt.

## API-Endpunkte

### Rezepte

```
GET    /api/rezepte              → Rezept[]
POST   /api/rezepte              → Rezept (201)
       Body: { titel, beschreibung?, foto? }

GET    /api/rezepte/:slug        → Rezept | 404
PATCH  /api/rezepte/:slug        → Rezept | 404
       Body: { titel?, beschreibung?, foto? }
DELETE /api/rezepte/:slug        → { ok: true } | 404
```

### Wochenplan

```
GET    /api/wochenplan           → Eintrag[] (inkl. titel + foto vom Rezept)
POST   /api/wochenplan           → Eintrag (201)
       Body: { rezeptSlug }

PATCH  /api/wochenplan/:id       → Eintrag | 404
       Body: { status }          (geplant | eingekauft | gekocht)
DELETE /api/wochenplan/:id       → { ok: true } | 404
```

### Suche

```
GET    /api/suche?q=spaghetti    → { slug, titel, beschreibung }[]
```

Orama-Volltextsuche, typo-tolerant. Durchsucht `titel` und `beschreibung`.

### Einkaufsliste

```
GET    /api/einkaufsliste        → { rezeptSlug, titel, beschreibung }[]
```

Gibt alle Rezepte zurück, deren Wochenplan-Status `geplant` ist. Die Beschreibung ist Markdown – Zutaten müssen daraus geparst werden.

### Foto-Upload

```
POST   /api/upload               → { url: "/uploads/<uuid>.<ext>" } (201)
       Body: FormData mit Feld "file"

GET    /uploads/:filename        → Bild-Datei
```

## Typischer Workflow: Wochenplan → Einkaufen

1. `GET /api/rezepte` oder `/api/suche?q=...` – Rezepte finden
2. `POST /api/wochenplan` mit `{ rezeptSlug }` – zum Plan hinzufügen
3. `GET /api/einkaufsliste` – alle geplanten Rezepte mit Beschreibungen holen
4. Beschreibungen parsen, Zutaten extrahieren, an Bring! senden
5. `PATCH /api/wochenplan/:id` mit `{ status: "eingekauft" }` – Status weiterschalten
6. Nach dem Kochen: `PATCH` mit `{ status: "gekocht" }`
