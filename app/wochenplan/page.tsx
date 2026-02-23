"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Eintrag = {
  id: string;
  rezeptSlug: string;
  status: "geplant" | "eingekauft" | "gekocht";
  titel: string;
};

export default function Wochenplan() {
  const [eintraege, setEintraege] = useState<Eintrag[]>([]);

  useEffect(() => {
    laden();
  }, []);

  async function laden() {
    const res = await fetch("/api/wochenplan");
    setEintraege(await res.json());
  }

  async function statusAendern(id: string, status: string) {
    await fetch(`/api/wochenplan/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    laden();
  }

  async function entfernen(id: string) {
    await fetch(`/api/wochenplan/${id}`, { method: "DELETE" });
    laden();
  }

  const geplant = eintraege.filter((e) => e.status === "geplant");
  const eingekauft = eintraege.filter((e) => e.status === "eingekauft");
  const gekocht = eintraege.filter((e) => e.status === "gekocht");

  return (
    <>
      <Section
        titel="📋 Geplant"
        eintraege={geplant}
        aktion={{ label: "→ Eingekauft", status: "eingekauft" }}
        onStatusChange={statusAendern}
      />

      <Section
        titel="🛍️ Eingekauft"
        eintraege={eingekauft}
        aktion={{ label: "→ Gekocht", status: "gekocht" }}
        onStatusChange={statusAendern}
      />

      <Section
        titel="✅ Gekocht"
        eintraege={gekocht}
        onEntfernen={entfernen}
      />
    </>
  );
}

function Section({
  titel,
  eintraege,
  aktion,
  onStatusChange,
  onEntfernen,
}: {
  titel: string;
  eintraege: Eintrag[];
  aktion?: { label: string; status: string };
  onStatusChange?: (id: string, status: string) => void;
  onEntfernen?: (id: string) => void;
}) {
  return (
    <div className="wochenplan-section">
      <h2>{titel}</h2>
      {eintraege.length === 0 ? (
        <div className="empty">Keine Einträge</div>
      ) : (
        <div className="wochenplan-liste">
          {eintraege.map((e) => (
            <div key={e.id} className="wochenplan-item">
              <Link href={`/rezepte/${e.rezeptSlug}`}>{e.titel}</Link>
              {aktion && onStatusChange && (
                <button onClick={() => onStatusChange(e.id, aktion.status)}>
                  {aktion.label}
                </button>
              )}
              {onEntfernen && (
                <button
                  className="btn-danger"
                  onClick={() => onEntfernen(e.id)}
                >
                  × Weg
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
