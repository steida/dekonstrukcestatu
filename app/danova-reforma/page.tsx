import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { TaxSubNav } from "@/components/TaxSubNav";
import { TwoPostcards } from "@/components/TwoPostcards";
import { DANOVA_REFORMA_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: DANOVA_REFORMA_DOC.url,
  absoluteTitle: "Daňová reforma podle Dekonstrukce státu",
  description: DANOVA_REFORMA_DOC.description,
  type: "article",
  image: DANOVA_REFORMA_DOC.ogImage,
  imageAlt: DANOVA_REFORMA_DOC.ogImageAlt,
  publishedTime: DANOVA_REFORMA_DOC.publishedTime ?? DANOVA_REFORMA_DOC.isoDate,
  modifiedTime: DANOVA_REFORMA_DOC.modifiedIsoDate,
});

export default async function DanovaReformaPage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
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
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: DANOVA_REFORMA_DOC.url,
          title: DANOVA_REFORMA_DOC.title,
          description: DANOVA_REFORMA_DOC.description,
          datePublished:
            DANOVA_REFORMA_DOC.publishedTime ?? DANOVA_REFORMA_DOC.isoDate,
          dateModified: DANOVA_REFORMA_DOC.modifiedIsoDate,
          image: DANOVA_REFORMA_DOC.ogImage,
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Daňová reforma", path: "/danova-reforma" },
          ],
        })}
      />

      <TaxSubNav active="clanek" />

      <article className="ds-narrow">
        <div className="ds-article-banner">
          <Image
            src="/images/danova-reforma-header.webp"
            alt="Daňová reforma podle Dekonstrukce státu — Pošlete finančáku pohlednici"
            width={1600}
            height={640}
            loading="eager"
            fetchPriority="high"
            className="ds-article-banner__img"
          />
        </div>

        <header className="ds-article-head">
          <div className="ds-meta">
            <span className="ds-meta__accent">Daňová reforma</span>
            <span className="ds-meta__rest">
              <span>Daniel Steigerwald</span>
              <span aria-hidden="true">/</span>
              <time dateTime={DANOVA_REFORMA_DOC.isoDate}>
                {czechNbsp(DANOVA_REFORMA_DOC.date)}
              </time>
              <span aria-hidden="true">/</span>
              <span>cca&nbsp;{readingMinutes}&nbsp;min&nbsp;čtení</span>
            </span>
          </div>
          <h1 className="ds-h1">{czechNbsp(DANOVA_REFORMA_DOC.title)}</h1>
        </header>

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
            drží čisté první principy; praktický plán pro Česko (jednotná 15%
            DPH s dobrovolným hotovostním režimem do 50 mil. Kč, minimální
            spotřební daně, přechodová pravidla a pojistky proti lobbistům)
            najdete v rozpracovaném návrhu{" "}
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
              <div className="ds-eyebrow">Doplnění #1–#9</div>
              <div className="ds-tile__title ds-bl">
                Odpovědi na námitky z diskuse <span aria-hidden="true">→</span>
              </div>
            </Link>

            <Link href="/danova-reforma/vyzkum" className="ds-tile">
              <div className="ds-eyebrow">5 podkladových studií</div>
              <div className="ds-tile__title ds-bl">
                Výzkum Hall–Rabushka (01–05) <span aria-hidden="true">→</span>
              </div>
            </Link>
          </div>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
