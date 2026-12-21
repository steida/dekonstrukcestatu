import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { SPRAVEDLIVE_DANE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(SPRAVEDLIVE_DANE_DOC);

export default async function BlogSpravedliveDanePage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    SPRAVEDLIVE_DANE_DOC.filePath,
    { linkifyXHandles: true },
  );

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={SPRAVEDLIVE_DANE_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: SPRAVEDLIVE_DANE_DOC.shortTitle,
            path: SPRAVEDLIVE_DANE_DOC.url,
          },
        ]}
      />

      <article className="ds-narrow ds-article--essay">
        <ArticleHeader
          rubric="Blog · Esej"
          title={SPRAVEDLIVE_DANE_DOC.title}
          date={SPRAVEDLIVE_DANE_DOC.date}
          isoDate={SPRAVEDLIVE_DANE_DOC.isoDate}
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        <div className="ds-prose ds-prose--essay" dangerouslySetInnerHTML={{ __html: html }} />

        <BottomNav
          prev={{ href: "/blog", label: "Zpět na blog" }}
          next={{ href: "/danova-reforma/implementace#kalkulacka", label: "Kalkulačka pro Česko" }}
        />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
