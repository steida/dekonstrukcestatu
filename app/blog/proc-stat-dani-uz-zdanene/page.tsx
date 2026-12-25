import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS } from "@/lib/diagram-specs";
import { PROC_STAT_DANI_UZ_ZDANENE_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
);

export default function BlogProcStatDaniUzZdanenePage() {
  return (
    <BlogArticle
      doc={PROC_STAT_DANI_UZ_ZDANENE_DOC}
      rubric="Blog · Esej"
      diagrams={PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS}
    />
  );
}
