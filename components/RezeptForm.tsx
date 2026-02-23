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
}: {
  rezept?: Rezept;
  isNew?: boolean;
}) {
  const router = useRouter();
  const [titel, setTitel] = useState(rezept?.titel ?? "");
  const [beschreibung, setBeschreibung] = useState(rezept?.beschreibung ?? "");
  const [foto, setFoto] = useState<string | null>(rezept?.foto ?? null);
  const [saving, setSaving] = useState(false);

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
    if (!rezept) return;
    await fetch("/api/wochenplan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rezeptSlug: rezept.slug }),
    });
    alert("Zum Wochenplan hinzugefügt!");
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
      <div className="rezept-toolbar">
        <button onClick={() => router.push("/")}>← Zurück</button>
        <div className="rezept-toolbar-actions">
          {!isNew && (
            <>
              <button onClick={handleAddToWochenplan}>+ Wochenplan</button>
              <button className="btn-danger" onClick={handleDelete}>
                Löschen
              </button>
            </>
          )}
        </div>
      </div>

      <div className="rezept-form">
        <div className="field field-title">
          <label>Titel</label>
          <input
            type="text"
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            placeholder="Rezeptname..."
          />
        </div>

        <div className="field">
          <label>Foto</label>
          <div className="foto-upload">
            <div className="foto-preview">
              {foto ? (
                <img src={foto} alt="Rezeptfoto" />
              ) : (
                "Kein Foto"
              )}
            </div>
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFotoUpload}
              />
            </div>
          </div>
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
    </>
  );
}
