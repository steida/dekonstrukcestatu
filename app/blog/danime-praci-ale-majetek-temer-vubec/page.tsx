import type { Metadata } from "next";
import { PitvaReader } from "@/components/PitvaReader";
import { PITVA_PAQ_IROZHLAS } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_IROZHLAS);

export default function BlogDanimePraciAleMajetekTemerVubecPage() {
  return (
    <PitvaReader
      doc={PITVA_PAQ_IROZHLAS}
      seriesLabel="Blog · Fact-check"
      markdown={{ linkifyXHandles: true }}
    />
  );
}
