import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: "/media",
  title: "Média, rozhovory a přednášky",
  description:
    "Vybrané debaty, rozhovory a konferenční přednášky Daniela Steigerwalda k dekonstrukci státu, daňové reformě, demonopolizaci a zdravým penězům.",
  image: "/images/og-default.png",
  imageAlt: "Média, rozhovory a přednášky — Dekonstrukce státu",
});

interface MediaEntry {
  outlet: string;
  date: string;
  dateIso: string;
  title: string;
  titleLang?: string;
  href: string;
  note?: string;
  extras?: { label: string; href: string }[];
}

const CURATED_MEDIA: MediaEntry[] = [
  {
    outlet: "DVTV",
    date: "23. 11. 2026",
    dateIso: "2026-11-23",
    title:
      "Ostrý duel o daních: 30 miliard lze vybrat na nemovitostech, říká Vilím. Dopadne to na chudé, oponuje Steigerwald",
    href: "https://www.dvtv.cz/videos/ostry-duel-o-danich-30-miliard-lze-vybrat-na-nemovitostech-rika-vilim-dopadne-to-na-chude-oponuje-steigerwald",
    note: "Duel s Petrem Vilímem (PAQ Research) o daních z nemovitostí a dvou pohlednicích.",
    extras: [
      {
        label: "YouTube Short",
        href: "https://www.youtube.com/shorts/GMK17Se8nHQ",
      },
    ],
  },
  {
    outlet: "CryptoByte 2025",
    date: "zveřejněno 5. 6. 2025",
    dateIso: "2025-06-05",
    title: "Daniel Steigerwald – Dekonstrukce státu",
    href: "https://www.youtube.com/watch?v=3HoOah2oke0",
    note: "Konferenční přednáška o složitosti státu a o tom, jak jej postupně dekonstruovat.",
  },
  {
    outlet: "Kryptoplebs #1",
    date: "10. 3. 2025",
    dateIso: "2025-03-10",
    title: "Stát nám nepatří a je třeba ho dekonstruovat",
    href: "https://www.youtube.com/watch?v=LgKVYDQW_OE",
    note: "Rozhovor s Janem Ebrem.",
  },
  {
    outlet: "ChainCamp 2024",
    date: "zveřejněno 24. 10. 2024",
    dateIso: "2024-10-24",
    title: "Emigrace je možnost, ale není to řešení",
    href: "https://www.youtube.com/watch?v=gpHkdjt66J0",
    note: "Proč útěk ze země neřeší příčinu složitosti státu.",
  },
  {
    outlet: "BTC Prague 2024 Keynote (EN)",
    date: "zveřejněno 21. 6. 2024",
    dateIso: "2024-06-21",
    title: "Bitcoin: The End Game",
    titleLang: "en",
    href: "https://www.youtube.com/watch?v=PxHpruxr82Y",
    note: "Hlavní přednáška o zdravých penězích a motivacích států.",
  },
  {
    outlet: "BTC Prague 2023 (CZ)",
    date: "zveřejněno 26. 7. 2023",
    dateIso: "2023-07-26",
    title: "Slabiny a rizika bitcoinu",
    href: "https://www.youtube.com/watch?v=45ympdflZjI",
    note: "Kritický pohled na limity a rizika Bitcoinu.",
  },
  {
    outlet: "Letní škola Občanského institutu",
    date: "zveřejněno 6. 2. 2022",
    dateIso: "2022-02-06",
    title: "Demonopolizace",
    href: "https://www.youtube.com/watch?v=uAfFLU-WvJo",
    note: "Přednáška o demonopolizaci státních agend.",
  },
  {
    outlet: "ChainCamp 2020",
    date: "zveřejněno 28. 9. 2020",
    dateIso: "2020-09-28",
    title: "Dekonstrukce státu",
    href: "https://www.youtube.com/watch?v=jclUOz9h4rc",
    note: "Úvodní přednáška představující myšlenku dekonstrukce státu.",
  },
];

export default function MediaPage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Domů",
              item: SITE_URL,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Média",
              item: `${SITE_URL}/media`,
            },
          ],
        }}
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
          <li key={item.href} className="ds-numbered-item">
            <span className="ds-numbered-item__num ds-bl">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="ds-numbered-item__body">
              <div className="ds-meta">
                <span className="ds-meta__accent">{item.outlet}</span>
                <span aria-hidden="true">/</span>
                <time dateTime={item.dateIso}>{czechNbsp(item.date)}</time>
              </div>
              <h2 className="ds-h3">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-title-link"
                >
                  <span lang={item.titleLang}>{item.title}</span>&#160;
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
              </h2>
              {(item.note || (item.extras && item.extras.length > 0)) && (
                <p className="ds-body">
                  {item.note}
                  {item.extras && item.extras.length > 0 && (
                    <>
                      {item.note ? " " : ""}
                      {item.extras.map((extra, idx) => (
                        <span key={extra.href}>
                          {idx > 0 && " · "}
                          <a
                            href={extra.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ds-link"
                          >
                            {extra.label}&#160;
                            <span aria-hidden="true">↗</span>
                            <span className="sr-only">
                              {" "}
                              (otevře se v novém okně)
                            </span>
                          </a>
                        </span>
                      ))}
                    </>
                  )}
                </p>
              )}
            </div>
          </li>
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
