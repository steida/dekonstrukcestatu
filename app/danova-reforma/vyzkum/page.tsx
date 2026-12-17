import type { Metadata } from "next";
import Link from "next/link";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { getStaticPageMeta, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/danova-reforma/vyzkum"),
);

export default function VyzkumIndexPage() {
  const studyRange = `01–${String(VYZKUM_HR_STUDIES.length).padStart(2, "0")}`;

  const page = (
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
          { name: "Výzkum Hall–Rabushka", path: "/danova-reforma/vyzkum" },
        ]}
      />

      <TaxSubNav active="vyzkum" />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Podkladové studie · {studyRange}</p>
        <h1 className="ds-h1">Hloubkový výzkum Hall–Rabushka Flat Tax</h1>
        <p className="ds-lead ds-lead--muted">
          Pět odborných studií, které jdou za rámec úvodního článku: přesná
          mechanika a okrajové případy, zkušenosti ze světa, makroekonomické
          propočty pro Českou republiku v rámci EU, nejsilnější verze kritiky a
          analýza DPH v mezinárodním obchodě. Živý model pro Česko 2026 se všemi
          sedmi čísly a dopady na domácnosti najdete v{" "}
          <Link
            href="/danova-reforma/implementace#kalkulacka"
            className="ds-link"
          >
            interaktivní kalkulačce
          </Link>
          .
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
                  <Cz>{study.title}</Cz>
                </Link>
              </h2>
              <p className="ds-body">
                <Cz>{study.description}</Cz>
              </p>
              <div className="ds-stream__links">
                <Link
                  href={study.url}
                  className="ds-card__action-primary ds-bl"
                >
                  Číst studii <span aria-hidden="true">→</span>
                </Link>
                <time
                  dateTime={study.modifiedIsoDate ?? study.isoDate}
                  className="ds-meta"
                >
                  <Cz>
                    {study.modifiedDate
                      ? `Aktualizováno ${study.modifiedDate}`
                      : study.date}
                  </Cz>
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
