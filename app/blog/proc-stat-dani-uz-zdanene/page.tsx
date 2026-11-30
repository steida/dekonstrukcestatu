import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { DiagramFigure } from "@/components/DiagramFigure";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS } from "@/lib/diagram-specs";
import { splitArticleSegments } from "@/lib/diagrams";
import { PROC_STAT_DANI_UZ_ZDANENE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
);

export default async function BlogProcStatDaniUzZdanenePage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PROC_STAT_DANI_UZ_ZDANENE_DOC.filePath,
    { linkifyXHandles: true },
  );
  const segments = splitArticleSegments(
    html,
    PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS,
  );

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

      <article>
        <div className="ds-narrow">
          <ArticleHeader
            rubric="Blog · Esej"
            title={PROC_STAT_DANI_UZ_ZDANENE_DOC.title}
            date={PROC_STAT_DANI_UZ_ZDANENE_DOC.date}
            isoDate={PROC_STAT_DANI_UZ_ZDANENE_DOC.isoDate}
            readingMinutes={readingMinutes}
          />

          <TableOfContents items={toc} />
        </div>

        {segments.map((segment, index) => {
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
              key={`prose-${index}`}
              className="ds-narrow ds-prose ds-prose--essay"
              dangerouslySetInnerHTML={{ __html: segment.html }}
            />
          );
        })}

        <div className="ds-narrow">
          <BottomNav
            prev={{ href: "/blog", label: "Zpět na blog" }}
            next={{ href: "/danova-reforma", label: "Daně na dvě pohlednice" }}
          />

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
