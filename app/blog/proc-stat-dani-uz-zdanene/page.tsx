import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { SelfHostedVideo } from "@/components/SelfHostedVideo";
import { PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS } from "@/lib/diagram-specs";
import { PROC_STAT_DANI_UZ_ZDANENE_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";
import { VIDEO_KEYNES_HAYEK_1 } from "@/lib/videos";

export const metadata: Metadata = buildDocMetadata(
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
);

export default function BlogProcStatDaniUzZdanenePage() {
  return (
    <BlogArticle
      doc={PROC_STAT_DANI_UZ_ZDANENE_DOC}
      rubric="Blog · Esej"
      diagrams={PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS}
      extras={{
        VIDEO_KEYNES_HAYEK_1: <SelfHostedVideo video={VIDEO_KEYNES_HAYEK_1} />,
      }}
    />
  );
}
