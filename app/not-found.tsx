import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  path: "/404",
  title: "Stránka nenalezena",
  description: "Požadovaná stránka na webu Dekonstrukce státu nebyla nalezena.",
  noIndex: true,
});

export default function NotFound() {
  return (
    <div className="ds-page">
      <div className="ds-narrow ds-narrow--left">
        <p className="ds-eyebrow">Chyba 404</p>
        <h1 className="ds-h1">Stránka nenalezena</h1>
        <p className="ds-lead ds-lead--muted">
          Požadovaná adresa na webu Dekonstrukce státu neexistuje nebo byla
          přesunuta.
        </p>
        <div className="ds-btn-row">
          <Link href="/" className="ds-btn">
            Zpět na úvod
          </Link>
          <Link href="/publikace" className="ds-btn-outline">
            Publikace
          </Link>
          <Link href="/blog" className="ds-btn-outline">
            Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
