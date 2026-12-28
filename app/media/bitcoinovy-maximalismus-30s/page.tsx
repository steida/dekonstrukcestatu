import type { Metadata } from "next";
import { SelfHostedVideoPage } from "@/components/SelfHostedVideoPage";
import { getStaticPageMeta } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import {
  BITCOINOVY_MAXIMALISMUS_30S_PATH,
  VIDEO_BITCOINOVY_MAXIMALISMUS_30S,
} from "@/lib/videos";

const PAGE_META = getStaticPageMeta(BITCOINOVY_MAXIMALISMUS_30S_PATH);

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

export default function BitcoinovyMaximalismus30sPage() {
  return (
    <SelfHostedVideoPage
      page={PAGE_META}
      video={VIDEO_BITCOINOVY_MAXIMALISMUS_30S}
      eyebrow="Archiv · Paralelní Polis, 2018 · 0:32"
      heading="Bitcoinový maximalismus ve 30 vteřinách"
      intro="Sestřih z první české přednášky o bitcoinovém maximalismu v Paralelní Polis (2018)."
      relatedHeading="A teď vážněji"
      related={[
        {
          eyebrow: "BTC Prague 2023 · 42:12",
          title: "Slabiny a rizika bitcoinu",
          href: "https://www.youtube.com/watch?v=45ympdflZjI",
          note: "Kritický pohled na limity a rizika samotného Bitcoinu o pět let později.",
        },
        {
          eyebrow: "Vlajkový návrh Dekonstrukce státu",
          title: "Daňová reforma na dvě pohlednice",
          href: "/danova-reforma",
          note: "Jak nahradit pět set stran daňových zákonů dvěma parametry (X\u00a0a\u00a0Y\u00a0%) bez dvojího zdanění úspor a kryptoaktiv.",
        },
        {
          eyebrow: "Přehled vystoupení",
          title: "Média, rozhovory a přednášky",
          href: "/media",
          note: "Zpět na kompletní seznam debat, rozhovorů a přednášek.",
        },
      ]}
    />
  );
}
