import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kochbuch",
  description: "Rezeptverwaltung und Wochenplaner für unsere WG",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>
        <nav className="nav">
          <Link href="/" className="nav-logo">🍳 Kochbuch</Link>
          <div className="nav-links">
            <Link href="/">Rezepte</Link>
            <Link href="/wochenplan">Wochenplan</Link>
          </div>
        </nav>
        <main className="main">
          {children}
        </main>
      </body>
    </html>
  );
}
