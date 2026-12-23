import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { DiagramFigure } from "@/components/DiagramFigure";
import { DocRevisions } from "@/components/DocRevisions";
import { GridToggleButton } from "@/components/GridToggleButton";
import { ArticleJsonLd } from "@/components/JsonLd";
import { BlogEssayNav } from "@/components/PrevNextNav";
import { TableOfContents } from "@/components/TableOfContents";
import { DANE_TYPOGRAFIE_DIAGRAMS } from "@/lib/diagram-specs";
import { readDiagramSvg, splitArticleSegments } from "@/lib/diagrams";
import { DANE_TYPOGRAFIE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { getRevisionsForUrl } from "@/lib/revisions";

export const metadata: Metadata = buildDocMetadata(DANE_TYPOGRAFIE_DOC);

export default async function BlogDaneTypografieMalyPrincPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    DANE_TYPOGRAFIE_DOC.filePath,
    { linkifyXHandles: true },
  );

  const heroSvg = readDiagramSvg("matylda-hlavicka.svg");
  const segments = splitArticleSegments(html, DANE_TYPOGRAFIE_DIAGRAMS, ["GRID_TOGGLE"] as const);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={DANE_TYPOGRAFIE_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: DANE_TYPOGRAFIE_DOC.shortTitle,
            path: DANE_TYPOGRAFIE_DOC.url,
          },
        ]}
      />

      <article className="ds-article--essay">
        <DiagramFigure
          id="hero-matylda"
          variant="hero"
          svg={heroSvg}
          description="Bauhaus koláž z ručně kreslených tahů fixou: vlevo tři zvířátka pod deseti oblouky, uprostřed modré spirály větru a červené X, vpravo žluté slunce a Malý princ na planetě se dvěma obálkami."
          caption="Pejsek, kočička a třetí kamarád (PAQ Research, CVF a IDEA) vaří dort; vpravo Malý princ se dvěma pohlednicemi."
          credit="Matylda (6 let), 2026 · fixa na papíře (0 % AI)"
        />

        <div className="ds-narrow">
          <ArticleHeader
            rubric="Blog · Design & stát"
            title={DANE_TYPOGRAFIE_DOC.title}
            isoDate={DANE_TYPOGRAFIE_DOC.isoDate}
            modifiedIsoDate={DANE_TYPOGRAFIE_DOC.modifiedIsoDate}
            revisionsHref={
              getRevisionsForUrl(DANE_TYPOGRAFIE_DOC.url).length > 0 ? "#zmeny" : undefined
            }
            readingMinutes={readingMinutes}
          />
          <TableOfContents items={toc} />
        </div>

        {segments.map((segment) => {
          if (segment.type === "extra") {
            return (
              <div
                key={segment.key}
                className="ds-narrow ds-btn-row no-print"
                style={{ marginBlock: "var(--v-1)" }}
              >
                <GridToggleButton />
              </div>
            );
          }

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
          <DocRevisions url={DANE_TYPOGRAFIE_DOC.url} filePath={DANE_TYPOGRAFIE_DOC.filePath} />

          <BlogEssayNav currentUrl={DANE_TYPOGRAFIE_DOC.url} />

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
