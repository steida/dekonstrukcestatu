import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { DocRevisions } from "@/components/DocRevisions";
import { ArticleJsonLd } from "@/components/JsonLd";
import { BlogEssayNav } from "@/components/PrevNextNav";
import { TableOfContents } from "@/components/TableOfContents";
import { FILMOVE_POBIDKY_MUSK_PANEK_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { getRevisionsForUrl } from "@/lib/revisions";

export const metadata: Metadata = buildDocMetadata(FILMOVE_POBIDKY_MUSK_PANEK_DOC);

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

      <article className="ds-narrow ds-article--essay">
        <ArticleHeader
          rubric="Blog · Esej"
          title={FILMOVE_POBIDKY_MUSK_PANEK_DOC.title}
          isoDate={FILMOVE_POBIDKY_MUSK_PANEK_DOC.isoDate}
          modifiedIsoDate={FILMOVE_POBIDKY_MUSK_PANEK_DOC.modifiedIsoDate}
          revisionsHref={
            getRevisionsForUrl(FILMOVE_POBIDKY_MUSK_PANEK_DOC.url).length > 0 ? "#zmeny" : undefined
          }
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        <div className="ds-prose ds-prose--essay" dangerouslySetInnerHTML={{ __html: html }} />

        <DocRevisions
          url={FILMOVE_POBIDKY_MUSK_PANEK_DOC.url}
          filePath={FILMOVE_POBIDKY_MUSK_PANEK_DOC.filePath}
        />

        <BlogEssayNav currentUrl={FILMOVE_POBIDKY_MUSK_PANEK_DOC.url} />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
