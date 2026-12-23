import type { Metadata } from "next";
import Image from "next/image";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { DanovaReformaLead } from "@/components/DanovaReformaLead";
import { DocRevisions } from "@/components/DocRevisions";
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
import { getRevisionsForUrl } from "@/lib/revisions";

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

  const parts = html.split(/<!--\s*TWO_POSTCARDS\s*-->/);
  if (parts.length !== 2) throw new Error("Expected exactly one TWO_POSTCARDS marker");
  const [htmlBefore, htmlAfter] = parts;

  const hasRevisions = getRevisionsForUrl(DANOVA_REFORMA_DOC.url).length > 0;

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
          rubric="Čistý model"
          title={DANOVA_REFORMA_DOC.title}
          lead={<DanovaReformaLead />}
          isoDate={DANOVA_REFORMA_DOC.isoDate}
          modifiedIsoDate={DANOVA_REFORMA_DOC.modifiedIsoDate}
          revisionsHref={hasRevisions ? "#zmeny" : undefined}
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        <div className="ds-prose" dangerouslySetInnerHTML={{ __html: htmlBefore }} />

        <TwoPostcards />

        {htmlAfter && <div className="ds-prose" dangerouslySetInnerHTML={{ __html: htmlAfter }} />}

        <aside aria-label="Implementace pro Česko" className="ds-callout no-print">
          <p className="ds-body">
            <strong>A jak tohle provést v praxi v Česku (uvnitř EU)?</strong> Tento článek drží
            čistý model; živé pohlednice, kalkulačku sedmi čísel pro rok 2026 i zbývající právní a
            technické body najdete na stránce{" "}
            <a href="/danova-reforma/implementace" className="ds-link">
              Implementace pro Česko <span aria-hidden="true">→</span>
            </a>
          </p>
        </aside>

        {/* Continuation links */}
        <nav aria-label="Pokračujte hlouběji" className="ds-continuation no-print">
          <p className="ds-eyebrow">Pokračujte hlouběji</p>
          <div className="ds-tile-grid ds-tile-grid--2">
            <a href="/danova-reforma/doplneni" className="ds-tile">
              <div className="ds-eyebrow">Doplnění #1–#10</div>
              <div className="ds-tile__title ds-bl">
                Odpovědi na námitky z diskuse&#160;<span aria-hidden="true">→</span>
              </div>
            </a>

            <a href="/danova-reforma/vyzkum" className="ds-tile">
              <div className="ds-eyebrow">{VYZKUM_HR_STUDIES.length} podkladových studií</div>
              <div className="ds-tile__title ds-bl">
                Výzkum Hall–Rabushka (01–
                {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})&#160;
                <span aria-hidden="true">→</span>
              </div>
            </a>
          </div>
        </nav>

        {/* Related blog essays */}
        <nav aria-label="Související na blogu" className="ds-continuation no-print">
          <p className="ds-eyebrow">Související na blogu</p>
          <div className="ds-tile-grid ds-tile-grid--2">
            {RELATED_BLOG_DOCS.map((doc) => (
              <a key={doc.url} href={doc.url} className="ds-tile">
                <div className="ds-eyebrow">{doc.category}</div>
                <div className="ds-tile__title ds-bl">
                  {doc.shortTitle}&#160;<span aria-hidden="true">→</span>
                </div>
              </a>
            ))}
          </div>
        </nav>

        <DocRevisions url={DANOVA_REFORMA_DOC.url} filePath={DANOVA_REFORMA_DOC.filePath} />

        <ArticleFooterCta />
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
