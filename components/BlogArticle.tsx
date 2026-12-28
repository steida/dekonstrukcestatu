import * as stylex from "@stylexjs/stylex";
import { Fragment, type ReactNode } from "react";
import type { ArticleMarker } from "@/lib/article-markers";
import type { DiagramId, DiagramSpec } from "@/lib/diagram-specs";
import { splitArticleSegments } from "@/lib/diagrams";
import { getDocFilePath, type DocMeta } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { ArticleFooterCta } from "./ArticleFooterCta";
import { ArticleHeader } from "./ArticleHeader";
import { DiagramFigure } from "./DiagramFigure";
import { DocRevisions } from "./DocRevisions";
import { ArticleJsonLd } from "./JsonLd";
import { BlogEssayNav } from "./PrevNextNav";
import { TableOfContents } from "./TableOfContents";
import { layout } from "@/styles/layout";
import { prose } from "@/styles/prose";

const NO_DIAGRAMS: Partial<Record<DiagramId, DiagramSpec>> = {};
const NO_EXTRAS: Partial<Record<ArticleMarker, ReactNode>> = {};

/** A stand-alone article of the blog, rendered from its Markdown file. */
export async function BlogArticle({
  doc,
  rubric,
  essay = true,
  contents = true,
  hero,
  diagrams = NO_DIAGRAMS,
  extras = NO_EXTRAS,
}: {
  doc: DocMeta;
  rubric: string;
  /** An essay is centered and has pull quotes. */
  essay?: boolean;
  /** A table of contents, if there are enough headings. */
  contents?: boolean;
  /** Artwork above the title. */
  hero?: ReactNode;
  /** Drawings by their markers in the Markdown, such as `<!-- DIAGRAM_SCHODY -->`. */
  diagrams?: Partial<Record<DiagramId, DiagramSpec>>;
  /** Anything else by its marker. */
  extras?: Partial<Record<ArticleMarker, ReactNode>>;
}) {
  const docFilePath = getDocFilePath(doc.url);
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    docFilePath,
    {
      linkifyXHandles: true,
      essay,
    },
  );
  const segments = splitArticleSegments(
    html,
    diagrams,
    Object.keys(extras) as ArticleMarker[],
  );

  return (
    <div {...stylex.props(layout.page)}>
      <ArticleJsonLd
        doc={doc}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: doc.shortTitle, path: doc.url },
        ]}
      />

      <article>
        {hero}

        <div {...stylex.props(layout.narrow)}>
          <ArticleHeader
            doc={doc}
            rubric={rubric}
            readingMinutes={readingMinutes}
            essay={essay}
          />
          {contents && <TableOfContents items={toc} essay={essay} />}
        </div>

        {segments.map((segment) => {
          if (segment.type === "extra") {
            return <Fragment key={segment.key}>{extras[segment.key]}</Fragment>;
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
              data-grid="prose"
              {...stylex.props(prose.root, layout.narrow)}
              dangerouslySetInnerHTML={{ __html: segment.html }}
            />
          );
        })}

        <div {...stylex.props(layout.narrow)}>
          <DocRevisions url={doc.url} filePath={docFilePath} />
          <BlogEssayNav currentUrl={doc.url} />
          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
