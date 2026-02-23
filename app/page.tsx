"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Rezept = {
  slug: string;
  titel: string;
};

export default function Startseite() {
  const [rezepte, setRezepte] = useState<Rezept[]>([]);
  const [suche, setSuche] = useState("");
  const [ergebnisse, setErgebnisse] = useState<Rezept[] | null>(null);

  useEffect(() => {
    fetch("/api/rezepte")
      .then((r) => r.json())
      .then(setRezepte);
  }, []);

  useEffect(() => {
    if (!suche.trim()) {
      setErgebnisse(null);
      return;
    }

    const timeout = setTimeout(() => {
      fetch(`/api/suche?q=${encodeURIComponent(suche)}`)
        .then((r) => r.json())
        .then(setErgebnisse);
    }, 200);

    return () => clearTimeout(timeout);
  }, [suche]);

  const liste = ergebnisse ?? rezepte;

  return (
    <>
      <div className="rezept-header">
        <input
          type="search"
          placeholder="Rezept suchen..."
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
        />
        <Link href="/rezepte/neu" className="btn btn-primary">
          + Neu
        </Link>
      </div>

      {liste.length === 0 ? (
        <div className="empty">
          {suche ? "Keine Rezepte gefunden." : "Noch keine Rezepte vorhanden."}
        </div>
      ) : (
        <div className="rezept-liste">
          {liste.map((r) => (
            <Link
              key={r.slug}
              href={`/rezepte/${r.slug}`}
              className="rezept-liste-item"
            >
              <span>{r.titel}</span>
              <span className="arrow">→</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}