import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { GridToggleButton } from "@/components/GridToggleButton";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { DANE_TYPOGRAFIE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";

export const metadata: Metadata = buildPageMetadata({
  path: DANE_TYPOGRAFIE_DOC.url,
  title: DANE_TYPOGRAFIE_DOC.seoTitle,
  description: DANE_TYPOGRAFIE_DOC.description,
  type: "article",
  image: DANE_TYPOGRAFIE_DOC.ogImage,
  imageAlt: DANE_TYPOGRAFIE_DOC.ogImageAlt,
  publishedTime:
    DANE_TYPOGRAFIE_DOC.publishedTime ?? DANE_TYPOGRAFIE_DOC.isoDate,
  modifiedTime: DANE_TYPOGRAFIE_DOC.modifiedIsoDate,
});

const DIAGRAMS_DIR = path.join(process.cwd(), "content/blog/diagrams");

type DiagramKey = "DIAGRAM_REDUKCE" | "DIAGRAM_SCHODY" | "DIAGRAM_VYKRES";

const DIAGRAMS: Record<
  DiagramKey,
  { file: string; caption: string; description: string }
> = {
  DIAGRAM_REDUKCE: {
    file: "redukce-chaosu.svg",
    caption: "Redukce na kostru: dvě pohlednice a čtyři konstanty.",
    description:
      "Vlevo přidávání: 224 stran výjimek, slev a stropů, 224 KB ručního CSS, zlomy 640, 768 a 1024 px, pásma 1,5 a 2 mil. Kč a záplaty jako odpisy a paušály, vrstva na vrstvě. Vpravo kostra: pohlednice Člověk (příjem − X, sazba Y %) a pohlednice Podnikání (tržby − náklady, sazba Y %), čtyři konstanty (základní písmo 18–20 px a poměr škály 1,15–1,22 mezi šířkou 320 a 1152 px) a jedna jednotka 1rlh (30–33 px).",
  },
  DIAGRAM_SCHODY: {
    file: "schody-vs-krivka.svg",
    caption: "Schody arbitrárních prahů oproti jediné plynulé funkci.",
    description:
      "Vlevo schody složitosti: zlomy 640, 768 a 1024 px a daňové prahy 1,5 a 2 mil. Kč, kde každý skok znamená tření; 224 stran, 224 KB, pásma, stropy a výjimky. Vpravo jedna plynulá křivka základ × poměrⁿ od 320 do 1152 px bez jediného skoku a Daně na dvě pohlednice s minimem X a sazbou Y %; čtyři konstanty, čistý řád, zhruba 9 KB brotli.",
  },
  DIAGRAM_VYKRES: {
    file: "technicky-vykres.svg",
    caption: "Technický list: architektura webu vedle architektury daní.",
    description:
      "Řez A–A, web: plynulý rozsah 320–1152 px, zlomy 40em, 48em a 64em, mřížka 1rlh (30–33 px), šířka řádku 56ch a škála základ × poměrⁿ (stupeň 0 = 20 px, stupeň 2 = 30 px, stupeň 5 = 54 px). Řez B–B, daně: pohlednice Člověk (mzda − X) × Y % bez účetnictví, pohlednice Podnikání (tržby − náklady − mzdy) × Y %, žádná daňová pásma a dobrovolná volba místo jednoho mustru. Měřítko: 2 parametry, 4 konstanty, 1 jednotka.",
  },
};

const MARKER_RE =
  /<!--\s*(GRID_TOGGLE|DIAGRAM_REDUKCE|DIAGRAM_SCHODY|DIAGRAM_VYKRES)\s*-->/g;

type ContentSegment =
  | { type: "html"; html: string }
  | { type: "grid-toggle" }
  | {
      type: "diagram";
      key: DiagramKey;
      svg: string;
      caption: string;
      description: string;
    };

function readDiagramSvg(file: string): string {
  return fs.readFileSync(path.join(DIAGRAMS_DIR, file), "utf8").trim();
}

function splitArticleSegments(html: string): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let lastIndex = 0;

  for (const match of html.matchAll(MARKER_RE)) {
    const index = match.index ?? 0;
    const before = html.slice(lastIndex, index).trim();
    if (before) {
      segments.push({ type: "html", html: before });
    }

    const token = match[1];
    if (token === "GRID_TOGGLE") {
      segments.push({ type: "grid-toggle" });
    } else if (token in DIAGRAMS) {
      const key = token as DiagramKey;
      const spec = DIAGRAMS[key];
      segments.push({
        type: "diagram",
        key,
        svg: readDiagramSvg(spec.file),
        caption: spec.caption,
        description: spec.description,
      });
    }

    lastIndex = index + match[0].length;
  }

  const tail = html.slice(lastIndex).trim();
  if (tail) {
    segments.push({ type: "html", html: tail });
  }

  return segments;
}

export default async function BlogDaneTypografieMalyPrincPage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
    DANE_TYPOGRAFIE_DOC.filePath,
    { linkifyXHandles: true },
  );

  const heroSvg = readDiagramSvg("matylda-hlavicka.svg");
  const segments = splitArticleSegments(html);

  return (
    <div className="ds-page">
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: DANE_TYPOGRAFIE_DOC.url,
          title: DANE_TYPOGRAFIE_DOC.title,
          description: DANE_TYPOGRAFIE_DOC.description,
          datePublished:
            DANE_TYPOGRAFIE_DOC.publishedTime ?? DANE_TYPOGRAFIE_DOC.isoDate,
          dateModified: DANE_TYPOGRAFIE_DOC.modifiedIsoDate,
          image: DANE_TYPOGRAFIE_DOC.ogImage,
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Blog", path: "/blog" },
            {
              name: DANE_TYPOGRAFIE_DOC.title,
              path: DANE_TYPOGRAFIE_DOC.url,
            },
          ],
        })}
      />

      <article>
        <figure
          className="ds-figure ds-figure--hero"
          aria-describedby="hero-matylda-popis"
        >
          <div
            className="ds-figure__frame"
            dangerouslySetInnerHTML={{ __html: heroSvg }}
          />
          <p id="hero-matylda-popis" hidden>
            Bauhaus koláž z ručně kreslených tahů fixou: vlevo tři zvířátka pod
            deseti oblouky, uprostřed modré spirály větru a červené X, vpravo
            žluté slunce a Malý princ na planetě se dvěma obálkami.
          </p>
          <figcaption className="ds-figure__caption ds-bl">
            {czechNbsp(
              "Pejsek, kočička a třetí kamarád (PAQ Research, CVF a IDEA) vaří dort; vpravo Malý princ se dvěma pohlednicemi.",
            )}
            <br />
            <span className="ds-figure__credit">
              {czechNbsp("Matylda (6 let), 2026 · fixa na papíře (0 % AI)")}
            </span>
          </figcaption>
        </figure>

        <div className="ds-narrow">
          <header className="ds-article-head">
            <div className="ds-meta">
              <span className="ds-meta__accent">Blog · Design &amp; stát</span>
              <span className="ds-meta__rest">
                <time dateTime={DANE_TYPOGRAFIE_DOC.isoDate}>
                  {czechNbsp(DANE_TYPOGRAFIE_DOC.date)}
                </time>
                <span aria-hidden="true">/</span>
                <span>cca&nbsp;{readingMinutes}&nbsp;min&nbsp;čtení</span>
              </span>
            </div>
            <h1 className="ds-h1">{czechNbsp(DANE_TYPOGRAFIE_DOC.title)}</h1>
          </header>
          <TableOfContents items={toc} />
        </div>

        {segments.map((segment, index) => {
          if (segment.type === "grid-toggle") {
            return (
              <div
                key={`grid-${index}`}
                className="ds-narrow ds-btn-row no-print"
                style={{ marginBlock: "var(--v-1)" }}
              >
                <GridToggleButton />
              </div>
            );
          }

          if (segment.type === "diagram") {
            return (
              <figure
                key={segment.key}
                className="ds-figure"
                aria-describedby={`${segment.key}-popis`}
              >
                {/* Browsers make the frame focusable only when it scrolls (narrow screens). */}
                <div
                  className="ds-figure__frame"
                  dangerouslySetInnerHTML={{ __html: segment.svg }}
                />
                {/* Hidden, yet still the region's description */}
                <p id={`${segment.key}-popis`} hidden>
                  {segment.description}
                </p>
                <p className="ds-figure__hint ds-bl" aria-hidden="true">
                  Diagram posuňte do strany →
                </p>
                <figcaption className="ds-figure__caption ds-bl">
                  {czechNbsp(segment.caption)}
                </figcaption>
              </figure>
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
          <nav
            aria-label="Navigace mezi sekcemi"
            className="ds-bottom-nav no-print"
          >
            <Link href="/blog" className="ds-card__action-primary ds-bl">
              <span aria-hidden="true">←</span> Zpět na blog
            </Link>
            <Link
              href="/danova-reforma"
              className="ds-card__action-primary ds-bl"
            >
              Daně na dvě pohlednice <span aria-hidden="true">→</span>
            </Link>
          </nav>

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
