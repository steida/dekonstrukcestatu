import type { Metadata } from "next";
import { PitvaReader } from "@/components/PitvaReader";
import { PITVA_PAQ_ESSAY } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_ESSAY);

export default function BlogPitvaPaqChytrejsiDanePage() {
  return (
    <PitvaReader
      doc={PITVA_PAQ_ESSAY}
      seriesLabel="Blog · Chytřejší daně (PAQ, CVF a IDEA)"
      markdown={{ linkifyXHandles: true }}
    />
  );
}
