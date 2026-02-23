"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const MarkdownEditor = dynamic(() => import("@/components/MarkdownEditor"), {
  ssr: false,
});

type Rezept = {
  slug: string;
  titel: string;
  beschreibung: string;
  foto: string | null;
};

export default function RezeptForm({
  rezept,
  isNew,
  imWochenplan: initialImWochenplan,
}: {
  rezept?: Rezept;
  isNew?: boolean;
  imWochenplan?: boolean;
}) {
  const router = useRouter();
  const [titel, setTitel] = useState(rezept?.titel ?? "");
  const [beschreibung, setBeschreibung] = useState(rezept?.beschreibung ?? "");
  const [foto, setFoto] = useState<string | null>(rezept?.foto ?? null);
  const [saving, setSaving] = useState(false);
  const [wochenplanAdded, setWochenplanAdded] = useState(initialImWochenplan ?? false);

  async function handleSave() {
    if (!titel.trim()) return;
    setSaving(true);

    try {
      if (isNew) {
        const res = await fetch("/api/rezepte", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ titel, beschreibung, foto }),
        });
        const data = await res.json();
        router.push(`/rezepte/${data.slug}`);
      } else if (rezept) {
        await fetch(`/api/rezepte/${rezept.slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ titel, beschreibung, foto }),
        });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!rezept || !confirm("Rezept wirklich löschen?")) return;
    await fetch(`/api/rezepte/${rezept.slug}`, { method: "DELETE" });
    router.push("/");
  }

  async function handleAddToWochenplan() {
    if (!rezept || wochenplanAdded) return;
    await fetch("/api/wochenplan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rezeptSlug: rezept.slug }),
    });
    setWochenplanAdded(true);
  }

  async function handleFotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    setFoto(data.url);
  }

  return (
    <>
      <div className="rezept-hero">
        <label className="rezept-hero-img-label">
          {foto ? (
            <img className="rezept-hero-img" src={foto} alt="Rezeptfoto" />
          ) : (
            <div className="rezept-hero-empty">Foto hinzufügen</div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFotoUpload}
            hidden
          />
        </label>
        <div className="rezept-hero-overlay">
          <button onClick={() => router.push("/")}>← Zurück</button>
          <div className="rezept-hero-actions">
            {!isNew && (
              <>
                <button
                  className="rezept-hero-btn"
                  onClick={handleAddToWochenplan}
                  disabled={wochenplanAdded}
                >
                  {wochenplanAdded ? "✓ Im Wochenplan" : "+ Wochenplan"}
                </button>
                <button className="btn-danger rezept-hero-btn" onClick={handleDelete}>
                  Löschen
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="main">
        <div className="rezept-form">
        <div className="field field-title">
          <input
            type="text"
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            placeholder="Rezeptname..."
          />
        </div>

        <div className="field">
          <label>Beschreibung</label>
          <MarkdownEditor
            markdown={beschreibung}
            onChange={setBeschreibung}
          />
        </div>

        <div className="rezept-form-actions">
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Speichert..." : "Speichern"}
          </button>
        </div>
        </div>
      </div>
    </>
  );
}
