import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { DiagramFigure } from "@/components/DiagramFigure";
import { HristeProgreseDiagram } from "@/components/HristeProgreseDiagram";
import { ArticleJsonLd } from "@/components/JsonLd";
import { ProgresePohledniceDiagram } from "@/components/ProgresePohledniceDiagram";
import { TableOfContents } from "@/components/TableOfContents";
import {
  DANOVA_PASMA_DIAGRAMS,
  HRISTE_PROGRESE_DIAGRAM,
  PROGRESE_POHLEDNICE_DIAGRAM,
} from "@/lib/diagram-specs";
import { splitArticleSegments } from "@/lib/diagrams";
import { DANOVA_PASMA_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(DANOVA_PASMA_DOC);

export default async function BlogDanovaPasmaPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    DANOVA_PASMA_DOC.filePath,
    { linkifyXHandles: true },
  );
  const segments = splitArticleSegments(html, DANOVA_PASMA_DIAGRAMS, [
    "DIAGRAM_HRISTE_PROGRESE",
    "DIAGRAM_PROGRESE_POHLEDNICE",
  ] as const);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={DANOVA_PASMA_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: DANOVA_PASMA_DOC.shortTitle,
            path: DANOVA_PASMA_DOC.url,
          },
        ]}
      />

      <article className="ds-article--essay">
        <div className="ds-narrow">
          <ArticleHeader
            rubric="Blog · Esej"
            title={DANOVA_PASMA_DOC.title}
            date={DANOVA_PASMA_DOC.date}
            isoDate={DANOVA_PASMA_DOC.isoDate}
            readingMinutes={readingMinutes}
          />

          <TableOfContents items={toc} />
        </div>

        {segments.map((segment) => {
          if (segment.type === "extra") {
            if (segment.key === "DIAGRAM_HRISTE_PROGRESE") {
              return (
                <HristeProgreseDiagram
                  key={segment.key}
                  id={segment.key}
                  anchorId={HRISTE_PROGRESE_DIAGRAM.anchorId}
                  description={HRISTE_PROGRESE_DIAGRAM.description}
                  caption={HRISTE_PROGRESE_DIAGRAM.caption}
                />
              );
            }

            return (
              <ProgresePohledniceDiagram
                key={segment.key}
                id={segment.key}
                anchorId={PROGRESE_POHLEDNICE_DIAGRAM.anchorId}
                description={PROGRESE_POHLEDNICE_DIAGRAM.description}
                caption={PROGRESE_POHLEDNICE_DIAGRAM.caption}
              />
            );
          }

          if (segment.type === "diagram") {
            return (
              <DiagramFigure
                key={segment.key}
                id={segment.key}
                anchorId={segment.anchorId}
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
