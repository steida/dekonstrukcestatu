import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { DiagramFigure } from "@/components/DiagramFigure";
import { GridToggleButton } from "@/components/GridToggleButton";
import { DANE_TYPOGRAFIE_DIAGRAMS } from "@/lib/diagram-specs";
import { readDiagramSvg } from "@/lib/diagrams";
import { DANE_TYPOGRAFIE_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  gridToggle: {
    // The button in it is hidden too, see components/GridOverlay.css.
    display: {
      default: "flex",
      "@media (scripting: none)": "none",
    },
    maxWidth: sizes["--ds-measure"],
    marginBlock: sizes["--v-1"],
  },
});

export const metadata: Metadata = buildDocMetadata(DANE_TYPOGRAFIE_DOC);

const EXTRAS = {
  GRID_TOGGLE: (
    <div
      data-print="none"
      {...stylex.props(layout.narrow, button.row, styles.gridToggle)}
    >
      <GridToggleButton />
    </div>
  ),
};

export default function BlogDaneTypografieMalyPrincPage() {
  return (
    <BlogArticle
      doc={DANE_TYPOGRAFIE_DOC}
      rubric="Blog · Design & stát"
      hero={
        <DiagramFigure
          id="hero-matylda"
          variant="hero"
          svg={readDiagramSvg("matylda-hlavicka.svg")}
          description="Bauhaus koláž z ručně kreslených tahů fixou: vlevo tři zvířátka pod deseti oblouky, uprostřed modré spirály větru a červené X, vpravo žluté slunce a Malý princ na planetě se dvěma obálkami."
          caption="Pejsek, kočička a třetí kamarád (PAQ Research, CVF a IDEA) vaří dort; vpravo Malý princ se dvěma pohlednicemi."
          credit="Matylda (6 let), 2026 · fixa na papíře (0 % AI)"
        />
      }
      diagrams={DANE_TYPOGRAFIE_DIAGRAMS}
      extras={EXTRAS}
    />
  );
}
