import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { TaxSubNav } from "@/components/TaxSubNav";
import { TwoPostcards } from "@/components/TwoPostcards";
import {
  DANE_TYPOGRAFIE_DOC,
  DANOVA_PASMA_DOC,
  DANOVA_REFORMA_DOC,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SROVNANI_REFOREM_DOC,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

const RELATED_BLOG_DOCS = [
  DANOVA_PASMA_DOC,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SROVNANI_REFOREM_DOC,
  DANE_TYPOGRAFIE_DOC,
] as const;

export const metadata: Metadata = buildDocMetadata(DANOVA_REFORMA_DOC);

export default async function DanovaReformaPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    DANOVA_REFORMA_DOC.filePath,
    { linkifyXHandles: true },
  );

  // Place TwoPostcards right after "Řešení na dvě pohlednice" (before "Ankap okénko"),
  // replacing the redundant <hr> between those two sections.
  const splitMatch = html.match(
    /(?:<hr\s*\/?>\s*)?(?=<h2\b[^>]*id="ankap-ok[eé]nko)/i,
  );
  const splitIndex = splitMatch?.index ?? -1;
  const htmlBefore = splitIndex > 0 ? html.slice(0, splitIndex) : html;
  const htmlAfter =
    splitIndex > 0
      ? html.slice(splitIndex + (splitMatch?.[0].length ?? 0))
      : "";

  const page = (
    <div className="ds-page">
      <ArticleJsonLd
        doc={DANOVA_REFORMA_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
        ]}
      />

      <TaxSubNav active="clanek" />

      <article className="ds-narrow">
        <div className="ds-article-banner">
          <Image
            src="/images/danova-reforma-header.webp"
            alt="Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici"
            width={1600}
            height={640}
            loading="eager"
            fetchPriority="high"
            className="ds-article-banner__img"
          />
        </div>

        <ArticleHeader
          rubric="Daňová reforma"
          title={DANOVA_REFORMA_DOC.title}
          date={DANOVA_REFORMA_DOC.date}
          isoDate={DANOVA_REFORMA_DOC.isoDate}
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        <div
          className="ds-prose"
          dangerouslySetInnerHTML={{ __html: htmlBefore }}
        />

        <TwoPostcards />

        {htmlAfter && (
          <div
            className="ds-prose"
            dangerouslySetInnerHTML={{ __html: htmlAfter }}
          />
        )}

        <aside
          aria-label="Implementace v rámci EU"
          className="ds-callout no-print"
        >
          <p className="ds-body">
            <strong>A jak tohle provést v praxi uvnitř EU?</strong> Tento článek
            drží čisté první principy; živou kalkulačku v0.1 pro Česko 2026
            (sedm čísel včetně jednotné DPH od 15 %, zdravotnictví mimo mzdu a
            důchodové daně) i praktický plán s právními mantinely a pojistkami
            proti lobbistům najdete v návrhu{" "}
            <Link href="/danova-reforma/implementace-eu" className="ds-link">
              Realistická implementace pro Česko v rámci EU{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </aside>

        {/* Continuation links */}
        <nav
          aria-label="Pokračujte hlouběji"
          className="ds-continuation no-print"
        >
          <p className="ds-eyebrow">Pokračujte hlouběji</p>
          <div className="ds-tile-grid ds-tile-grid--2">
            <Link href="/danova-reforma/doplneni" className="ds-tile">
              <div className="ds-eyebrow">Doplnění #1–#10</div>
              <div className="ds-tile__title ds-bl">
                Odpovědi na námitky z diskuse <span aria-hidden="true">→</span>
              </div>
            </Link>

            <Link href="/danova-reforma/vyzkum" className="ds-tile">
              <div className="ds-eyebrow">
                {VYZKUM_HR_STUDIES.length} podkladových studií
              </div>
              <div className="ds-tile__title ds-bl">
                Výzkum Hall–Rabushka (01–
                {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")}){" "}
                <span aria-hidden="true">→</span>
              </div>
            </Link>
          </div>
        </nav>

        {/* Related blog essays */}
        <nav
          aria-label="Související na blogu"
          className="ds-continuation no-print"
        >
          <p className="ds-eyebrow">Související na blogu</p>
          <div className="ds-tile-grid ds-tile-grid--2">
            {RELATED_BLOG_DOCS.map((doc) => (
              <Link key={doc.url} href={doc.url} className="ds-tile">
                <div className="ds-eyebrow">{doc.category}</div>
                <div className="ds-tile__title ds-bl">
                  {doc.shortTitle} <span aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
