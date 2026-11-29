import type { Metadata } from "next";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { SROVNANI_REFOREM_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";

export const metadata: Metadata = buildPageMetadata({
  path: SROVNANI_REFOREM_DOC.url,
  title: SROVNANI_REFOREM_DOC.seoTitle,
  description: SROVNANI_REFOREM_DOC.description,
  type: "article",
  image: SROVNANI_REFOREM_DOC.ogImage,
  imageAlt: SROVNANI_REFOREM_DOC.ogImageAlt,
  publishedTime:
    SROVNANI_REFOREM_DOC.publishedTime ?? SROVNANI_REFOREM_DOC.isoDate,
  modifiedTime: SROVNANI_REFOREM_DOC.modifiedIsoDate,
});

export default async function BlogSrovnaniReforemPage() {
  const { html, readingMinutes } = await renderMarkdownFile(
    SROVNANI_REFOREM_DOC.filePath,
    { linkifyXHandles: true },
  );

  return (
    <div className="ds-page">
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: SROVNANI_REFOREM_DOC.url,
          title: SROVNANI_REFOREM_DOC.title,
          description: SROVNANI_REFOREM_DOC.description,
          datePublished:
            SROVNANI_REFOREM_DOC.publishedTime ?? SROVNANI_REFOREM_DOC.isoDate,
          dateModified: SROVNANI_REFOREM_DOC.modifiedIsoDate,
          image: SROVNANI_REFOREM_DOC.ogImage,
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Blog", path: "/blog" },
            {
              name: SROVNANI_REFOREM_DOC.title,
              path: SROVNANI_REFOREM_DOC.url,
            },
          ],
        })}
      />

      <article className="ds-narrow">
        <header className="ds-article-head">
          <div className="ds-meta">
            <span className="ds-meta__accent">Blog · Srovnání</span>
            <span className="ds-meta__rest">
              <time dateTime={SROVNANI_REFOREM_DOC.isoDate}>
                {czechNbsp(SROVNANI_REFOREM_DOC.date)}
              </time>
              <span aria-hidden="true">/</span>
              <span>cca&nbsp;{readingMinutes}&nbsp;min&nbsp;čtení</span>
            </span>
          </div>
          <h1 className="ds-h1">{czechNbsp(SROVNANI_REFOREM_DOC.title)}</h1>
        </header>

        <div
          className="ds-prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <nav
          aria-label="Navigace mezi sekcemi"
          className="ds-bottom-nav no-print"
        >
          <Link href="/blog" className="ds-card__action-primary ds-bl">
            <span aria-hidden="true">←</span> Zpět na blog
          </Link>
          <Link href="/danova-reforma" className="ds-card__action-primary ds-bl">
            Daňová reforma podle Dekonstrukce státu{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );
}
