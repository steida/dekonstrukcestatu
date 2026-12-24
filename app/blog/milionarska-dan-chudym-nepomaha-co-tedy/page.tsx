import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { HristeProgreseDiagram } from "@/components/HristeProgreseDiagram";
import { ProgresePohledniceDiagram } from "@/components/ProgresePohledniceDiagram";
import {
  DANOVA_PASMA_DIAGRAMS,
  HRISTE_PROGRESE_DIAGRAM,
  PROGRESE_POHLEDNICE_DIAGRAM,
} from "@/lib/diagram-specs";
import { DANOVA_PASMA_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(DANOVA_PASMA_DOC);

const INTERACTIVE_DIAGRAMS = {
  DIAGRAM_HRISTE_PROGRESE: (
    <HristeProgreseDiagram
      id="DIAGRAM_HRISTE_PROGRESE"
      anchorId={HRISTE_PROGRESE_DIAGRAM.anchorId}
      description={HRISTE_PROGRESE_DIAGRAM.description}
      caption={HRISTE_PROGRESE_DIAGRAM.caption}
    />
  ),
  DIAGRAM_PROGRESE_POHLEDNICE: (
    <ProgresePohledniceDiagram
      id="DIAGRAM_PROGRESE_POHLEDNICE"
      anchorId={PROGRESE_POHLEDNICE_DIAGRAM.anchorId}
      description={PROGRESE_POHLEDNICE_DIAGRAM.description}
      caption={PROGRESE_POHLEDNICE_DIAGRAM.caption}
    />
  ),
};

export default function BlogDanovaPasmaPage() {
  return (
    <BlogArticle
      doc={DANOVA_PASMA_DOC}
      rubric="Blog · Esej"
      diagrams={DANOVA_PASMA_DIAGRAMS}
      extras={INTERACTIVE_DIAGRAMS}
    />
  );
}
