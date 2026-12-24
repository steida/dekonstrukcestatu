import type { Metadata } from "next";
import { PitvaReader } from "@/components/PitvaReader";
import { PITVA_PAQ_DANOVY_RAJ } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_DANOVY_RAJ);

export default function BlogPitvaPaqDanovyRajEvropyPage() {
  return (
    <PitvaReader
      doc={PITVA_PAQ_DANOVY_RAJ}
      type="ScholarlyArticle"
      seriesLabel="Blog · Fact-check"
    />
  );
}
