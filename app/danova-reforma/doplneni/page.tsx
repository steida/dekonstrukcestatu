import type { Metadata } from "next";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { DOPLNENI_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";

export const metadata: Metadata = buildPageMetadata({
  path: DOPLNENI_DOC.url,
  title: DOPLNENI_DOC.seoTitle,
  description: DOPLNENI_DOC.description,
  type: "article",
  image: DOPLNENI_DOC.ogImage,
  imageAlt: DOPLNENI_DOC.ogImageAlt,
  publishedTime: DOPLNENI_DOC.publishedTime ?? DOPLNENI_DOC.isoDate,
  modifiedTime: DOPLNENI_DOC.modifiedIsoDate,
});

export default async function DoplneniPage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
    DOPLNENI_DOC.filePath,
    {
      linkifyXHandles: true,
      customHeadingId: (text, defaultId) => {
        const match = text.match(/^Doplnění\s+#(\d+)/i);
        return match ? match[1] : defaultId;
      },
    },
  );

  const supplements = toc.filter((item) => item.level === 2);

  return (
    <div className="ds-page">
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: DOPLNENI_DOC.url,
          title: DOPLNENI_DOC.title,
          description: DOPLNENI_DOC.description,
          datePublished: DOPLNENI_DOC.publishedTime ?? DOPLNENI_DOC.isoDate,
          dateModified: DOPLNENI_DOC.modifiedIsoDate,
          image: DOPLNENI_DOC.ogImage,
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Daňová reforma", path: "/danova-reforma" },
            { name: "Doplnění #1–#9", path: "/danova-reforma/doplneni" },
          ],
        })}
      />

      <TaxSubNav active="doplneni" />

      <article className="ds-narrow">
        <header className="ds-article-head">
          <div className="ds-meta">
            <span className="ds-meta__accent">Doplnění #1–#9</span>
            <span className="ds-meta__rest">
              <span>
                Aktualizováno{" "}
                <time
                  dateTime={DOPLNENI_DOC.modifiedIsoDate ?? DOPLNENI_DOC.isoDate}
                >
                  {czechNbsp(DOPLNENI_DOC.modifiedDate ?? DOPLNENI_DOC.date)}
                </time>
              </span>
              <span aria-hidden="true">/</span>
              <span>cca&nbsp;{readingMinutes}&nbsp;min&nbsp;čtení</span>
            </span>
          </div>
          <h1 className="ds-h1">{czechNbsp(DOPLNENI_DOC.title)}</h1>
        </header>

        {/* Quick-jump index #1..#9 */}
        {supplements.length > 0 && (
          <nav
            aria-label="Rychlý přehled doplnění"
            className="ds-quickjump no-print"
          >
            <p className="ds-eyebrow">
              Rychlý obsah (#1 až #{supplements.length})
            </p>
            <ol className="ds-quickjump__list">
              {supplements.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="ds-quickjump__link ds-bl">
                    <span className="ds-quickjump__num">#{item.id}</span>
                    {item.text.replace(/^Doplnění\s+#\d+\s*[—–-]\s*/i, "")}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          className="ds-prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <nav
          aria-label="Navigace mezi sekcemi"
          className="ds-bottom-nav no-print"
        >
          <Link href="/danova-reforma" className="ds-card__action-primary ds-bl">
            <span aria-hidden="true">←</span> Zpět na hlavní článek
          </Link>
          <Link
            href="/danova-reforma/vyzkum"
            className="ds-card__action-primary ds-bl"
          >
            Hloubkový výzkum Hall–Rabushka (01–05){" "}
            <span aria-hidden="true">→</span>
          </Link>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );
}
