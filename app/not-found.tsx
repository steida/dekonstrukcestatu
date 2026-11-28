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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="max-w-[54rem]">
        <p className="mb-2 font-mono text-[0.8125rem] leading-5 font-semibold tracking-widest text-[var(--accent)] uppercase">
          Chyba 404
        </p>
        <h1 className="text-[2rem] leading-10 font-bold tracking-tight text-[var(--ink)] sm:text-[2.5rem] sm:leading-12">
          Stránka nenalezena
        </h1>
        <p className="mt-3 text-lg leading-7 text-[var(--ink-muted)]">
          Požadovaná adresa na webu Dekonstrukce státu neexistuje nebo byla
          přesunuta.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius)] border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-[0.8125rem] leading-5 font-semibold tracking-wide text-[var(--bg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]"
          >
            Zpět na úvod
          </Link>
          <Link
            href="/publikace"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] border border-[var(--border-strong)] px-4 font-mono text-[0.8125rem] leading-5 font-semibold tracking-wide text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Publikace
          </Link>
          <Link
            href="/blog"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] border border-[var(--border-strong)] px-4 font-mono text-[0.8125rem] leading-5 font-semibold tracking-wide text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
