import type { Metadata } from "next";
import Link from "next/link";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { MediaStreamItem } from "@/components/MediaStreamItem";
import { CURATED_MEDIA } from "@/lib/media";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  path: "/media",
  title: "Média, rozhovory a přednášky",
  description:
    "Vybrané debaty, rozhovory a konferenční přednášky Daniela Steigerwalda k dekonstrukci státu, daňové reformě, demonopolizaci a zdravým penězům.",
  image: "/images/og-default.png",
  imageAlt: "Média, rozhovory a přednášky — Dekonstrukce státu",
});

export default function MediaPage() {
  const page = (
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Média", path: "/media" },
        ]}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">
          Vybraná vystoupení · {CURATED_MEDIA.length} záznamů
        </p>
        <h1 className="ds-h1">Média, rozhovory a&nbsp;přednášky</h1>
        <p className="ds-lead ds-lead--muted">
          Výběr debat, rozhovorů a přednášek k tématům Dekonstrukce státu —
          složitost státu, daňová jednoduchost, demonopolizace a zdravé peníze.
        </p>
      </header>

      <ol className="ds-stream">
        {CURATED_MEDIA.map((item, index) => (
          <MediaStreamItem
            key={item.href}
            item={item}
            variant="numbered"
            index={index}
          />
        ))}
      </ol>

      <section className="ds-section">
        <aside
          aria-label="Pozvání do médií a na přednášky"
          className="ds-cta-box"
        >
          <div className="ds-cta-box__copy">
            <p className="ds-eyebrow">Pozvání do médií a na přednášky</p>
            <p className="ds-body">
              Chcete mě pozvat do podcastu, na debatu nebo na přednášku? Napište
              mi přímo na{" "}
              <a
                href="mailto:daniel@steigerwald.cz"
                className="ds-link ds-link--mono"
              >
                daniel@steigerwald.cz
              </a>{" "}
              nebo se podívejte na připravené okruhy a bio v{" "}
              <Link href="/o-autorovi" className="ds-link">
                Press Kitu
              </Link>
              .
            </p>
          </div>
          <Link href="/o-autorovi" className="ds-btn">
            O autorovi &amp; Press Kit <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
