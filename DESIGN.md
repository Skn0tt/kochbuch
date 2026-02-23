# Kochbuch – Rezeptverwaltungs-Website

## Vision

Eine Rezeptverwaltung und Wochenplaner für unsere WG. Wird sowohl von Menschen über ein Web-UI als auch von einem AI-Assistenten über eine API genutzt. Der Assistent hilft beim WG-Management, u.a. beim Erstellen von Einkaufslisten (die in einem separaten System verwaltet werden).

---

## Zielgruppe & Nutzer

| Nutzer         | Zugang    | Beschreibung                                              |
|----------------|-----------|-----------------------------------------------------------|
| WG-Mitbewohner | Web-UI    | Volle Rechte: Rezepte ansehen, anlegen, bearbeiten, löschen, Wochenplan verwalten |
| AI-Assistent   | REST API  | Volle Rechte: Rezepte & Wochenplan lesen/schreiben, Einkaufsliste bauen |

> **Keine Rollentrennung.** Alle Nutzer haben volle Rechte. Es gibt keinen Unterschied zwischen "Admin" und "normaler Nutzer". Das UI soll ein einheitliches Erlebnis sein, in dem man Rezepte sowohl lesen als auch bearbeiten kann.

---

## Offene Fragen

> Diese Punkte sollten wir gemeinsam klären, bevor wir weitermachen:

1. ~~**Zielgruppe**~~ → WG + AI-Assistent ✅
2. ~~**Rezept-Eingabe**~~ → Web-UI + API ✅
3. ~~**Authentifizierung**~~ → Keine Rollentrennung, alle haben volle Rechte ✅
4. ~~**Hosting**~~ → Ubuntu VM ✅
5. ~~**Bilder**~~ → Ja, Rezeptfotos ✅
6. ~~**Import**~~ → Vorhanden, aber nicht Prio für MVP ✅
7. ~~**Einkaufslisten-System**~~ → Bring! ✅
8. **UI-Ansatz** – ~~Payload-Admin als Haupt-UI? Oder eigenes Custom-Frontend mit Inline-Editing?~~ → Custom-Frontend ✅

---

## Features (Entwurf)

### Must-Have (MVP)
- [ ] Rezepte anzeigen (Liste + Detailansicht mit Markdown-Rendering)
- [ ] Rezepte erstellen / bearbeiten / löschen (Web-UI mit **MDXEditor** + API)
- [ ] Foto-Upload pro Rezept
- [ ] Suchfunktion (Volltextsuche über Titel + Beschreibung, via **Orama** – in-process, typo-tolerant)
- [ ] **Wochenplan**: Rezepte zur Liste hinzufügen
- [ ] **Wochenplan**: Status-Flow: Geplant → Eingekauft → Gekocht
- [ ] **REST API** für alle Kernfunktionen (Rezepte CRUD + Wochenplan)
- [ ] **Einkaufslisten-Export**: Zutaten aus Wochenplan-Rezepten per API bereitstellen (AI-Assistent parsed Markdown → schickt an Bring!)

### Nice-to-Have (nicht im MVP)
- Favoriten markieren
- Druckansicht
- Rezept-Import per URL (von Chefkoch etc.)
- Rezept-Import aus bestehendem Datenbestand
- Direkte Bring!-Integration (statt über AI-Assistent)

---

## Datenmodell (Entwurf)

### Rezept
| Feld           | Typ            | Beschreibung                                       |
|----------------|----------------|----------------------------------------------------|
| slug           | String (unique)| Menschlich lesbare ID, aus Titel generiert (z.B. `spaghetti-carbonara`) |
| titel          | String         | Name des Rezepts                                   |
| beschreibung   | Text (Markdown)| Zutaten, Schritte, Tipps – alles in einem Freitext |
| foto           | String (URL)   | Foto des Gerichts                                  |
| erstelltAm     | DateTime       | Erstellungsdatum                                   |
| aktualisiertAm | DateTime       | Letzte Änderung                                    |

> **Design-Entscheidung:** Bewusst schlankes Modell. Zutaten und Schritte werden nicht strukturiert gespeichert, sondern sind Teil der Markdown-Beschreibung. Das macht die Eingabe flexibler. Für den Einkaufslisten-Export parsed der AI-Assistent die Beschreibung und extrahiert die Zutaten.

### Wochenplan-Eintrag
| Feld       | Typ           | Beschreibung                              |
|------------|---------------|-------------------------------------------|
| id         | UUID          | Eindeutige ID                             |
| rezeptSlug | String        | Referenz auf Rezept (Slug)                |
| status     | Enum          | `geplant` / `eingekauft` / `gekocht`      |

---

## API (Entwurf)

Next.js API Routes (`app/api/...`) bilden die REST API. Wird vom Custom-Frontend und vom AI-Assistenten genutzt.

### Rezepte

| Methode | Pfad                       | Beschreibung              |
|---------|----------------------------|---------------------------|
| GET     | /api/rezepte               | Alle Rezepte (paginiert)  |
| GET     | /api/rezepte/:slug         | Einzelnes Rezept          |
| POST    | /api/rezepte               | Neues Rezept anlegen      |
| PATCH   | /api/rezepte/:slug         | Rezept aktualisieren      |
| DELETE  | /api/rezepte/:slug         | Rezept löschen            |

### Wochenplan

| Methode | Pfad                       | Beschreibung              |
|---------|----------------------------|---------------------------|
| GET     | /api/wochenplan            | Alle Einträge              |
| POST    | /api/wochenplan            | Rezept hinzufügen          |
| PATCH   | /api/wochenplan/:id        | Status ändern             |
| DELETE  | /api/wochenplan/:id        | Eintrag entfernen         |

### Suche & Einkaufsliste

| Methode | Pfad                         | Beschreibung                                        |
|---------|------------------------------|-----------------------------------------------------|
| GET     | /api/suche?q=                | Orama-Volltextsuche über Rezepte                    |
| GET     | /api/einkaufsliste         | Rezeptbeschreibungen aller Einträge mit Status `geplant` |

---

## Tech-Stack

| Komponente     | Entscheidung                        | Begründung                                                         |
|----------------|-------------------------------------|--------------------------------------------------------------------|
| Framework      | **Next.js** (App Router)            | Custom-UI + API Routes in einer Codebase, SSR für schnelle Seiten |
| ORM            | **Drizzle ORM**                     | Typsicher, leichtgewichtig, gute DX                                |
| Datenbank      | **SQLite** (via better-sqlite3)     | Einfach, kein externer Service, reicht für WG-Größe               |
| Suche          | **Orama**                           | In-process Volltextsuche, typo-tolerant, kein externer Service     |
| Bild-Upload    | **Next.js API Route** + Dateisystem | Bilder lokal speichern, über `/uploads/` ausliefern                |
| Markdown-Editor | **MDXEditor**                       | WYSIWYG für Rezeptbeschreibung, gibt Markdown aus              |
| Styling        | **Plain CSS** (kein Framework)      | Minimal, Graustufen, geradlinig                                |
| Sprache        | **TypeScript**                      | Präferenz                                                          |
| Hosting        | **Ubuntu VM**                       | Eigener Server, Node.js läuft direkt                       |

### Warum Next.js + Drizzle statt PayloadCMS?

- **Volle Kontrolle übers UI**: Custom-Frontend, kein CMS-Look
- **Weniger Ballast**: Kein ungenutztes Admin-Panel, schlanke Abhängigkeiten
- **Drizzle übernimmt DB-Arbeit**: Typsicheres Schema, Migrations, Queries
- **API Routes für den Agent**: Einfache REST-Endpunkte in `app/api/`
- **Bild-Upload selbst gebaut**: Bei 3 Feldern pro Rezept kein CMS nötig

### Design-Prinzipien

- **Graustufen**: Schwarz, Weiß, Grautöne. Keine bunten Farben, Fotos liefern die Farbe.
- **Geradlinig**: Klare Linien, viel Whitespace, keine Rundungen oder Schattenüberladung.
- **Nicht überladen**: So wenig UI-Elemente wie möglich. Kein Framework-Ballast, plain CSS.
- **Content first**: Die Rezepte stehen im Vordergrund, nicht das Interface.

### Suche mit Orama

- Orama-Index wird beim Server-Start aus allen Rezepten aufgebaut
- Bei Rezept-Änderungen wird der Index aktualisiert
- Suchendpunkt: `GET /api/suche?q=...` → durchsucht Titel + Beschreibung
- Typo-tolerant, schnell, keine externe Abhängigkeit

### Projektstruktur (Entwurf)

```
app/
  page.tsx                  # Startseite (Rezeptliste)
  rezepte/
    neu/page.tsx            # Neues Rezept anlegen
    [slug]/page.tsx           # Rezept-Detailansicht + Bearbeiten
  wochenplan/page.tsx       # Wochenplanübersicht
  api/
    rezepte/route.ts        # GET (Liste), POST (Anlegen)
    rezepte/[slug]/route.ts # GET, PATCH, DELETE
    wochenplan/route.ts     # GET, POST
    wochenplan/[id]/route.ts# PATCH, DELETE
    suche/route.ts          # GET ?q=
    einkaufsliste/route.ts  # GET ?von=&bis=
db/
  schema.ts                 # Drizzle Schema
  index.ts                  # DB-Verbindung
uploads/                    # Hochgeladene Bilder
```

---

## UI-Layout (Wireframes)

### Navigation (alle Seiten)

```
┌──────────────────────────────────────────────────────┐
│  🍳 Kochbuch              [Rezepte]  [Wochenplan]    │
└──────────────────────────────────────────────────────┘
```

### Startseite – Rezeptliste (`/`)

```
┌──────────────────────────────────────────────────────┐
│  🍳 Kochbuch              [Rezepte]  [Wochenplan]    │
├──────────────────────────────────────────────────────┤
│                                                      │
│  [🔍 Rezept suchen...                    ] [+ Neu]   │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │  Spaghetti Carbonara                       → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Linsensuppe                               → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Pancakes                                  → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Curry                                     → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Pizza Margherita                          → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Salat Bowl                                → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Risotto                                   → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Kartoffelgratin                           → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Chili con Carne                           → │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Ofengemüse                                → │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### Rezept-Ansicht (`/rezepte/spaghetti-carbonara`) – Lesen & Bearbeiten in einem

```
┌──────────────────────────────────────────────────────┐
│  🍳 Kochbuch              [Rezepte]  [Wochenplan]    │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ← Zurück               [+ Wochenplan]    [Löschen]  │
│                                                      │
│  Titel                                               │
│  ┌──────────────────────────────────────────────┐    │
│  │ Spaghetti Carbonara                          │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────┐                                │
│  │░░░░░░░░░░░░░░░░░░│  [Foto ändern]                │
│  │░░░░░ Foto ░░░░░░░│                                │
│  │░░░░░░░░░░░░░░░░░░│                                │
│  └──────────────────┘                                │
│                                                      │
│  Beschreibung                                        │
│  ┌──────────────────────────────────────────────┐    │
│  │ B I U  H1 H2  • 1.  — 🔗                    │    │
│  ├──────────────────────────────────────────────┤    │
│  │                                              │    │
│  │ ## Zutaten (4 Portionen)                     │    │
│  │ - 400g Spaghetti                             │    │
│  │ - 200g Guanciale                             │    │
│  │ - 4 Eigelb                                   │    │
│  │ - 100g Pecorino                              │    │
│  │                                              │    │
│  │ ## Zubereitung                               │    │
│  │ 1. Wasser aufkochen...                       │    │
│  │ 2. Guanciale anbraten...                     │    │
│  │                                              │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│                                      [Speichern]     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

> Kein getrennter View-/Edit-Modus. Die Seite ist immer editierbar –
> Titel ist ein Input, Beschreibung ist der MDXEditor, Foto hat einen
> Ändern-Button. Änderungen werden explizit mit "Speichern" bestätigt.

### Wochenplan (`/wochenplan`)

```
┌──────────────────────────────────────────────────────┐
│  🍳 Kochbuch              [Rezepte]  [Wochenplan]    │
├──────────────────────────────────────────────────────┤
│                                                      │
│  📋 Geplant                                          │
│  ┌──────────────────────────────────────────────┐    │
│  │  Spaghetti Carbonara          [→ Eingekauft]  │    │
│  ├──────────────────────────────────────────────┤    │
│  │  Linsensuppe                  [→ Eingekauft]  │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  🛍️ Eingekauft                                        │
│  ┌──────────────────────────────────────────────┐    │
│  │  Curry                        [→ Gekocht]     │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ✅ Gekocht                                           │
│  ┌──────────────────────────────────────────────┐    │
│  │  Pizza Margherita                    [× Weg]  │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  [📋 Einkaufsliste generieren]                        │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## Nächste Schritte

1. ~~Offene Fragen klären~~ (nur Hosting + Styling offen)
2. ~~Tech-Stack festlegen~~ ✅
3. Projekt aufsetzen (`npx create-next-app`, Drizzle + SQLite einrichten)
4. DB-Schema mit Drizzle definieren (Rezepte + Wochenplan)
5. API Routes bauen (CRUD + Suche + Einkaufsliste)
6. Orama-Suche integrieren
7. UI bauen (Rezeptliste, Detailansicht, Formular, Wochenplan)
8. Bild-Upload implementieren
9. Hosting klären & deployen
