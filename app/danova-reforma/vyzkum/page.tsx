import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { SITE_URL, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: "/danova-reforma/vyzkum",
  title: "Výzkum Hall–Rabushka Flat Tax (01–05)",
  description:
    "Pět hloubkových ekonomických, právních a historických studií k modelu Hall–Rabushka Flat Tax v Česku, EU a světové praxi.",
  image: "/images/og-danova-reforma.png",
  imageAlt:
    "Daňová reforma podle Dekonstrukce státu — Pošlete finančáku pohlednici (Hall–Rabushka)",
});

export default function VyzkumIndexPage() {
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
              name: "Daňová reforma",
              item: `${SITE_URL}/danova-reforma`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Výzkum Hall–Rabushka",
              item: `${SITE_URL}/danova-reforma/vyzkum`,
            },
          ],
        }}
      />

      <TaxSubNav active="vyzkum" />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Podkladové studie · 01–05</p>
        <h1 className="ds-h1">Hloubkový výzkum Hall–Rabushka Flat Tax</h1>
        <p className="ds-lead ds-lead--muted">
          Pět odborných studií, které jdou za rámec úvodního článku: přesná
          mechanika a okrajové případy, zkušenosti ze světa, makroekonomické
          propočty pro Českou republiku v rámci EU, nejsilnější verze kritiky a
          analýza DPH v mezinárodním obchodě.
        </p>
      </header>

      <ol className="ds-stream ds-stream--no-top">
        {VYZKUM_HR_STUDIES.map((study) => (
          <li key={study.slug} className="ds-numbered-item">
            <div className="ds-numbered-item__num ds-numbered-item__num--lg ds-bl">
              {study.code}
            </div>
            <article className="ds-numbered-item__body">
              <h2 className="ds-h2">
                <Link href={study.url} className="ds-title-link">
                  {czechNbsp(study.title)}
                </Link>
              </h2>
              <p className="ds-body">{czechNbsp(study.description)}</p>
              <div className="ds-stream__links">
                <Link
                  href={study.url}
                  className="ds-card__action-primary ds-bl"
                >
                  Číst studii <span aria-hidden="true">→</span>
                </Link>
                <time dateTime={study.isoDate} className="ds-meta">
                  {czechNbsp(study.date)}
                </time>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );

  return <Cz>{page}</Cz>;
}
