import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_DANOVY_RAJ,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_IROZHLAS,
  PITVA_PAQ_MAIN,
  PITVA_PAQ_SVARCSYSTEM,
  SITE_URL,
  SROVNANI_REFOREM_DOC,
} from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  path: "/blog",
  title: "Blog",
  description:
    "Eseje, forenzní audity a fact-checky Dekonstrukce státu — Chytřejší daně, Daňový ráj Evropy i studie PAQ Research o švarcsystému.",
  image: "/images/og-default.png",
  imageAlt: "Blog — Dekonstrukce státu",
});

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Domů", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${SITE_URL}/blog`,
            },
          ],
        }}
      />

      <header className="mb-10 border-b-2 border-[var(--ink)] pb-6">
        <p className="mb-2 font-mono text-[0.8125rem] leading-5 font-semibold tracking-widest text-[var(--accent)] uppercase">
          Eseje, audity a komentáře
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[2rem] leading-10 font-bold tracking-tight text-[var(--ink)] sm:text-[2.5rem] sm:leading-12">
            Blog
          </h1>
          <a
            href="/rss.xml"
            className="inline-flex h-9 shrink-0 items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] px-3.5 font-mono text-[0.8125rem] leading-5 text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            RSS kanál
          </a>
        </div>
        <p className="mt-3 max-w-3xl text-lg leading-7 text-[var(--ink-muted)]">
          Průběžné eseje, forenzní pitvy cizích studií a fact-checky k aktuálním
          návrhům. Hlavní programové a výzkumné texty najdete v sekci{" "}
          <Link
            href="/publikace"
            className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-3 hover:decoration-[var(--accent)]"
          >
            Publikace
          </Link>
          .
        </p>
      </header>

      <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
        {/* Post 1 (newest): Fact-check studie PAQ Research o švarcsystému */}
        <article className="pb-8">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] leading-5 uppercase tabular-nums">
            <time
              dateTime={PITVA_PAQ_SVARCSYSTEM.isoDate}
              className="text-[var(--ink-faint)]"
            >
              {PITVA_PAQ_SVARCSYSTEM.date}
            </time>
            <span aria-hidden="true" className="text-[var(--ink-faint)]">
              /
            </span>
            <span className="font-semibold text-[var(--accent)]">
              Fact-check
            </span>
          </div>
          <h2 className="max-w-[54rem] text-xl leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-2xl sm:leading-8">
            <Link
              href={PITVA_PAQ_SVARCSYSTEM.url}
              className="transition-colors hover:text-[var(--accent)]"
            >
              {PITVA_PAQ_SVARCSYSTEM.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-[54rem] text-base leading-6 text-[var(--ink-muted)]">
            {PITVA_PAQ_SVARCSYSTEM.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base leading-6">
            <Link
              href={PITVA_PAQ_SVARCSYSTEM.url}
              className="inline-flex h-8 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Daňová reforma
            </Link>
            <Link
              href="/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace"
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Zdanění práce (audit 02)
            </Link>
          </div>
        </article>

        {/* Post 2: Srovnání obou daňových reforem za tři minuty */}
        <article className="py-8">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] leading-5 uppercase tabular-nums">
            <time
              dateTime={SROVNANI_REFOREM_DOC.isoDate}
              className="text-[var(--ink-faint)]"
            >
              {SROVNANI_REFOREM_DOC.date}
            </time>
            <span aria-hidden="true" className="text-[var(--ink-faint)]">
              /
            </span>
            <span className="font-semibold text-[var(--accent)]">
              Srovnání
            </span>
          </div>
          <h2 className="max-w-[54rem] text-xl leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-2xl sm:leading-8">
            <Link
              href={SROVNANI_REFOREM_DOC.url}
              className="transition-colors hover:text-[var(--accent)]"
            >
              {SROVNANI_REFOREM_DOC.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-[54rem] text-base leading-6 text-[var(--ink-muted)]">
            {SROVNANI_REFOREM_DOC.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base leading-6">
            <Link
              href={SROVNANI_REFOREM_DOC.url}
              className="inline-flex h-8 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Číst srovnání <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Daňová reforma
            </Link>
            <Link
              href={PITVA_PAQ_ESSAY.url}
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Pitva Chytřejších daní
            </Link>
          </div>
        </article>

        {/* Post 3: Daniel Prokop na iROZHLASu */}
        <article className="py-8">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] leading-5 uppercase tabular-nums">
            <time
              dateTime={PITVA_PAQ_IROZHLAS.isoDate}
              className="text-[var(--ink-faint)]"
            >
              {PITVA_PAQ_IROZHLAS.date}
            </time>
            <span aria-hidden="true" className="text-[var(--ink-faint)]">
              /
            </span>
            <span className="font-semibold text-[var(--accent)]">
              Fact-check
            </span>
          </div>
          <h2 className="max-w-[54rem] text-xl leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-2xl sm:leading-8">
            <Link
              href={PITVA_PAQ_IROZHLAS.url}
              className="transition-colors hover:text-[var(--accent)]"
            >
              {PITVA_PAQ_IROZHLAS.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-[54rem] text-base leading-6 text-[var(--ink-muted)]">
            {PITVA_PAQ_IROZHLAS.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base leading-6">
            <Link
              href={PITVA_PAQ_IROZHLAS.url}
              className="inline-flex h-8 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={PITVA_PAQ_DANOVY_RAJ.url}
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Podkladový fact-check: Daňový ráj Evropy
            </Link>
          </div>
        </article>

        {/* Post 4: Audit Chytřejších daní (PAQ, CVF, IDEA) + 6-chapter audit */}
        <article className="py-8">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] leading-5 uppercase tabular-nums">
            <time
              dateTime={PITVA_PAQ_ESSAY.isoDate}
              className="text-[var(--ink-faint)]"
            >
              {PITVA_PAQ_ESSAY.date}
            </time>
            <span aria-hidden="true" className="text-[var(--ink-faint)]">
              /
            </span>
            <span className="font-semibold text-[var(--accent)]">
              Esej &amp; forenzní audit
            </span>
          </div>
          <h2 className="max-w-[54rem] text-xl leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-2xl sm:leading-8">
            <Link
              href={PITVA_PAQ_ESSAY.url}
              className="transition-colors hover:text-[var(--accent)]"
            >
              {PITVA_PAQ_ESSAY.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-[54rem] text-base leading-6 text-[var(--ink-muted)]">
            {PITVA_PAQ_ESSAY.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base leading-6">
            <Link
              href={PITVA_PAQ_ESSAY.url}
              className="inline-flex h-8 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Číst esej <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={PITVA_PAQ_MAIN.url}
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Hlavní forenzní syntéza (00)
            </Link>
            <Link
              href={`${PITVA_PAQ_MAIN.url}#katalog-12-chyb`}
              className="inline-flex h-8 items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Katalog 12 ověřených chyb
            </Link>
          </div>

          <div className="mt-6">
            <p className="mb-3 font-mono text-[0.8125rem] leading-5 font-semibold tracking-wider text-[var(--ink-faint)] uppercase">
              Podkladový audit po kapitolách (01–06)
            </p>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PITVA_PAQ_CHAPTERS.map((chapter) => (
                <li key={chapter.url}>
                  <Link
                    href={chapter.url}
                    className="group flex h-full items-baseline justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3 text-base leading-6 transition-colors hover:border-[var(--accent)]"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[0.8125rem] leading-5 font-semibold text-[var(--accent)] tabular-nums">
                        {chapter.code}
                      </span>
                      <span className="font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                        {chapter.shortTitle}
                      </span>
                    </span>
                    {chapter.pages && (
                      <span className="shrink-0 font-mono text-[0.8125rem] leading-5 text-[var(--ink-faint)] tabular-nums">
                        {chapter.pages}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Post 5: Fact-check Daňový ráj Evropy (11/2026) */}
        <article className="py-8">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] leading-5 uppercase tabular-nums">
            <time
              dateTime={PITVA_PAQ_DANOVY_RAJ.isoDate}
              className="text-[var(--ink-faint)]"
            >
              {PITVA_PAQ_DANOVY_RAJ.date}
            </time>
            <span aria-hidden="true" className="text-[var(--ink-faint)]">
              /
            </span>
            <span className="font-semibold text-[var(--accent)]">
              Fact-check
            </span>
          </div>
          <h2 className="max-w-[54rem] text-xl leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-2xl sm:leading-8">
            <Link
              href={PITVA_PAQ_DANOVY_RAJ.url}
              className="transition-colors hover:text-[var(--accent)]"
            >
              {PITVA_PAQ_DANOVY_RAJ.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-[54rem] text-base leading-6 text-[var(--ink-muted)]">
            {PITVA_PAQ_DANOVY_RAJ.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base leading-6">
            <Link
              href={PITVA_PAQ_DANOVY_RAJ.url}
              className="inline-flex h-8 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
