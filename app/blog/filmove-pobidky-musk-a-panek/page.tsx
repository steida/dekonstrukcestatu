import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { FILMOVE_POBIDKY_MUSK_PANEK_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(
  FILMOVE_POBIDKY_MUSK_PANEK_DOC,
);

export default async function BlogFilmovePobidkyMuskPanekPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    FILMOVE_POBIDKY_MUSK_PANEK_DOC.filePath,
    { linkifyXHandles: true },
  );

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={FILMOVE_POBIDKY_MUSK_PANEK_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: FILMOVE_POBIDKY_MUSK_PANEK_DOC.shortTitle,
            path: FILMOVE_POBIDKY_MUSK_PANEK_DOC.url,
          },
        ]}
      />

      <article className="ds-narrow">
        <ArticleHeader
          rubric="Blog · Esej"
          title={FILMOVE_POBIDKY_MUSK_PANEK_DOC.title}
          date={FILMOVE_POBIDKY_MUSK_PANEK_DOC.date}
          isoDate={FILMOVE_POBIDKY_MUSK_PANEK_DOC.isoDate}
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        <div
          className="ds-prose ds-prose--essay"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <BottomNav
          prev={{ href: "/blog", label: "Zpět na blog" }}
          next={{ href: "/danova-reforma", label: "Daně na dvě pohlednice" }}
        />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
