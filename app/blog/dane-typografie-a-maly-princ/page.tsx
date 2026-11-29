import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { DiagramFigure } from "@/components/DiagramFigure";
import { GridToggleButton } from "@/components/GridToggleButton";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import {
  type DiagramSpec,
  readDiagramSvg,
  splitArticleSegments,
} from "@/lib/diagrams";
import { DANE_TYPOGRAFIE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(DANE_TYPOGRAFIE_DOC);

type DiagramKey = "DIAGRAM_REDUKCE" | "DIAGRAM_SCHODY" | "DIAGRAM_VYKRES";

const DIAGRAMS: Record<DiagramKey, DiagramSpec> = {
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

export default async function BlogDaneTypografieMalyPrincPage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
    DANE_TYPOGRAFIE_DOC.filePath,
    { linkifyXHandles: true },
  );

  const heroSvg = readDiagramSvg("matylda-hlavicka.svg");
  const segments = splitArticleSegments(html, DIAGRAMS, ["GRID_TOGGLE"] as const);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={DANE_TYPOGRAFIE_DOC}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: DANE_TYPOGRAFIE_DOC.title,
            path: DANE_TYPOGRAFIE_DOC.url,
          },
        ]}
      />

      <article>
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
            date={DANE_TYPOGRAFIE_DOC.date}
            isoDate={DANE_TYPOGRAFIE_DOC.isoDate}
            readingMinutes={readingMinutes}
          />
          <TableOfContents items={toc} />
        </div>

        {segments.map((segment, index) => {
          if (segment.type === "extra") {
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
