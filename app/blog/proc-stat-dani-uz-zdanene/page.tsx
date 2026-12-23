import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BlogEssayNav } from "@/components/PrevNextNav";
import { DiagramFigure } from "@/components/DiagramFigure";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS } from "@/lib/diagram-specs";
import { splitArticleSegments } from "@/lib/diagrams";
import { PROC_STAT_DANI_UZ_ZDANENE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PROC_STAT_DANI_UZ_ZDANENE_DOC);

export default async function BlogProcStatDaniUzZdanenePage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PROC_STAT_DANI_UZ_ZDANENE_DOC.filePath,
    { linkifyXHandles: true },
  );
  const segments = splitArticleSegments(html, PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={PROC_STAT_DANI_UZ_ZDANENE_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PROC_STAT_DANI_UZ_ZDANENE_DOC.shortTitle,
            path: PROC_STAT_DANI_UZ_ZDANENE_DOC.url,
          },
        ]}
      />

      <article className="ds-article--essay">
        <div className="ds-narrow">
          <ArticleHeader
            rubric="Blog · Esej"
            title={PROC_STAT_DANI_UZ_ZDANENE_DOC.title}
            isoDate={PROC_STAT_DANI_UZ_ZDANENE_DOC.isoDate}
            modifiedIsoDate={PROC_STAT_DANI_UZ_ZDANENE_DOC.modifiedIsoDate}
            readingMinutes={readingMinutes}
          />

          <TableOfContents items={toc} />
        </div>

        {segments.map((segment) => {
          if (segment.type === "diagram") {
            return (
              <DiagramFigure
                key={segment.key}
                id={segment.key}
                svg={segment.svg}
                description={segment.description}
                caption={segment.caption}
              />
            );
          }

          return (
            <div
              key={segment.key}
              className="ds-narrow ds-prose ds-prose--essay"
              dangerouslySetInnerHTML={{ __html: segment.html }}
            />
          );
        })}

        <div className="ds-narrow">
          <BlogEssayNav currentUrl={PROC_STAT_DANI_UZ_ZDANENE_DOC.url} />

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
