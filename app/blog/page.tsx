import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  DANE_TYPOGRAFIE_DOC,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_DANOVY_RAJ,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_IROZHLAS,
  PITVA_PAQ_MAIN,
  PITVA_PAQ_SVARCSYSTEM,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SITE_URL,
  SROVNANI_REFOREM_DOC,
} from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: "/blog",
  title: "Blog",
  description:
    "Eseje, forenzní audity a fact-checky Dekonstrukce státu: daně, složitost státu, veřejné finance a rozbory daňových studií (včetně PAQ Research).",
  image: "/images/og-default.png",
  imageAlt: "Blog — Dekonstrukce státu",
});

export default function BlogPage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Domů",
              item: SITE_URL,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${SITE_URL}/blog`,
            },
          ],
        }}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Eseje, audity a komentáře</p>
        <div className="ds-page-head__row">
          <h1 className="ds-h1">Blog</h1>
          <a href="/rss.xml" className="ds-btn-sm">
            RSS kanál
          </a>
        </div>
        <p className="ds-lead ds-lead--muted">
          Průběžné eseje, forenzní pitvy cizích studií a fact-checky k aktuálním
          návrhům. Hlavní programové a výzkumné texty najdete v sekci{" "}
          <Link href="/publikace" className="ds-link">
            Publikace
          </Link>
          .
        </p>
      </header>

      <div className="ds-stream ds-stream--no-top">
        {/* Post 1 (newest): Proč stát daní už zdaněné? */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={PROC_STAT_DANI_UZ_ZDANENE_DOC.isoDate}>
              {czechNbsp(PROC_STAT_DANI_UZ_ZDANENE_DOC.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Esej</span>
          </div>
          <h2 className="ds-h2">
            <Link
              href={PROC_STAT_DANI_UZ_ZDANENE_DOC.url}
              className="ds-title-link"
            >
              {PROC_STAT_DANI_UZ_ZDANENE_DOC.title}
            </Link>
          </h2>
          <p className="ds-body">
            {czechNbsp(PROC_STAT_DANI_UZ_ZDANENE_DOC.description)}
          </p>
          <div className="ds-stream__links">
            <Link
              href={PROC_STAT_DANI_UZ_ZDANENE_DOC.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst esej <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="ds-card__action-secondary ds-bl"
            >
              Daně na dvě pohlednice
            </Link>
            <Link
              href="/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku"
              className="ds-card__action-secondary ds-bl"
            >
              Zdanění majetku (audit 04)
            </Link>
          </div>
        </article>

        {/* Post 2: Jak spolu souvisí daně, typografie a Malý princ? */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={DANE_TYPOGRAFIE_DOC.isoDate}>
              {czechNbsp(DANE_TYPOGRAFIE_DOC.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Design &amp; stát</span>
          </div>
          <h2 className="ds-h2">
            <Link href={DANE_TYPOGRAFIE_DOC.url} className="ds-title-link">
              {DANE_TYPOGRAFIE_DOC.title}
            </Link>
          </h2>
          <p className="ds-body">
            {czechNbsp(DANE_TYPOGRAFIE_DOC.description)}
          </p>
          <div className="ds-stream__links">
            <Link
              href={DANE_TYPOGRAFIE_DOC.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst esej <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="ds-card__action-secondary ds-bl"
            >
              Daně na dvě pohlednice
            </Link>
            <Link
              href={PITVA_PAQ_SVARCSYSTEM.url}
              className="ds-card__action-secondary ds-bl"
            >
              Fact-check švarcsystému
            </Link>
          </div>
        </article>

        {/* Post 3: Fact-check studie PAQ Research o švarcsystému */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={PITVA_PAQ_SVARCSYSTEM.isoDate}>
              {czechNbsp(PITVA_PAQ_SVARCSYSTEM.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Fact-check</span>
          </div>
          <h2 className="ds-h2">
            <Link href={PITVA_PAQ_SVARCSYSTEM.url} className="ds-title-link">
              {PITVA_PAQ_SVARCSYSTEM.title}
            </Link>
          </h2>
          <p className="ds-body">
            {czechNbsp(PITVA_PAQ_SVARCSYSTEM.description)}
          </p>
          <div className="ds-stream__links">
            <Link
              href={PITVA_PAQ_SVARCSYSTEM.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="ds-card__action-secondary ds-bl"
            >
              Daňová reforma
            </Link>
            <Link
              href="/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace"
              className="ds-card__action-secondary ds-bl"
            >
              Zdanění práce (audit 02)
            </Link>
          </div>
        </article>

        {/* Post 4: Srovnání obou daňových reforem za tři minuty */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={SROVNANI_REFOREM_DOC.isoDate}>
              {czechNbsp(SROVNANI_REFOREM_DOC.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Srovnání</span>
          </div>
          <h2 className="ds-h2">
            <Link href={SROVNANI_REFOREM_DOC.url} className="ds-title-link">
              {SROVNANI_REFOREM_DOC.title}
            </Link>
          </h2>
          <p className="ds-body">
            {czechNbsp(SROVNANI_REFOREM_DOC.description)}
          </p>
          <div className="ds-stream__links">
            <Link
              href={SROVNANI_REFOREM_DOC.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst srovnání <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/danova-reforma"
              className="ds-card__action-secondary ds-bl"
            >
              Daňová reforma
            </Link>
            <Link
              href={PITVA_PAQ_ESSAY.url}
              className="ds-card__action-secondary ds-bl"
            >
              Pitva Chytřejších daní
            </Link>
          </div>
        </article>

        {/* Post 5: Daniel Prokop na iROZHLASu */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={PITVA_PAQ_IROZHLAS.isoDate}>
              {czechNbsp(PITVA_PAQ_IROZHLAS.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Fact-check</span>
          </div>
          <h2 className="ds-h2">
            <Link href={PITVA_PAQ_IROZHLAS.url} className="ds-title-link">
              {PITVA_PAQ_IROZHLAS.title}
            </Link>
          </h2>
          <p className="ds-body">{czechNbsp(PITVA_PAQ_IROZHLAS.description)}</p>
          <div className="ds-stream__links">
            <Link
              href={PITVA_PAQ_IROZHLAS.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={PITVA_PAQ_DANOVY_RAJ.url}
              className="ds-card__action-secondary ds-bl"
            >
              Podkladový fact-check: Daňový ráj Evropy
            </Link>
          </div>
        </article>

        {/* Post 6: Audit Chytřejších daní (PAQ, CVF, IDEA) + 6-chapter audit */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={PITVA_PAQ_ESSAY.isoDate}>
              {czechNbsp(PITVA_PAQ_ESSAY.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Esej &amp; forenzní audit</span>
          </div>
          <h2 className="ds-h2">
            <Link href={PITVA_PAQ_ESSAY.url} className="ds-title-link">
              {PITVA_PAQ_ESSAY.title}
            </Link>
          </h2>
          <p className="ds-body">{czechNbsp(PITVA_PAQ_ESSAY.description)}</p>
          <div className="ds-stream__links">
            <Link
              href={PITVA_PAQ_ESSAY.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst esej <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={PITVA_PAQ_MAIN.url}
              className="ds-card__action-secondary ds-bl"
            >
              Hlavní forenzní syntéza (00)
            </Link>
            <Link
              href={`${PITVA_PAQ_MAIN.url}#katalog-12-chyb`}
              className="ds-card__action-secondary ds-bl"
            >
              Katalog 12 ověřených chyb
            </Link>
          </div>

          <div className="ds-subblock">
            <p className="ds-eyebrow ds-eyebrow--muted">
              Podkladový audit po kapitolách (01–06)
            </p>
            <ul className="ds-tile-grid ds-tile-grid--3">
              {PITVA_PAQ_CHAPTERS.map((chapter) => (
                <li key={chapter.url}>
                  <Link href={chapter.url} className="ds-tile">
                    <div className="ds-tile__title ds-bl">
                      <span className="ds-tile__code">{chapter.code}</span>
                      {chapter.shortTitle}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Post 7: Fact-check Daňový ráj Evropy (11/2026) */}
        <article className="ds-stream__item">
          <div className="ds-meta">
            <time dateTime={PITVA_PAQ_DANOVY_RAJ.isoDate}>
              {czechNbsp(PITVA_PAQ_DANOVY_RAJ.date)}
            </time>
            <span aria-hidden="true">/</span>
            <span className="ds-meta__accent">Fact-check</span>
          </div>
          <h2 className="ds-h2">
            <Link href={PITVA_PAQ_DANOVY_RAJ.url} className="ds-title-link">
              {PITVA_PAQ_DANOVY_RAJ.title}
            </Link>
          </h2>
          <p className="ds-body">
            {czechNbsp(PITVA_PAQ_DANOVY_RAJ.description)}
          </p>
          <div className="ds-stream__links">
            <Link
              href={PITVA_PAQ_DANOVY_RAJ.url}
              className="ds-card__action-primary ds-bl"
            >
              Číst fact-check <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
