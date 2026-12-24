import type { Metadata } from "next";
import { PitvaReader } from "@/components/PitvaReader";
import { PITVA_PAQ_SVARCSYSTEM } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_SVARCSYSTEM);

export default function BlogFactCheckSvarcsystemPage() {
  return (
    <PitvaReader
      doc={PITVA_PAQ_SVARCSYSTEM}
      type="ScholarlyArticle"
      seriesLabel="Blog · Fact-check"
    />
  );
}
