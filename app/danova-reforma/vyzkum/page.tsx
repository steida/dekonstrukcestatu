import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { PageHeader } from "@/components/PageHeader";
import { getStaticPageMeta, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { text } from "@/styles/text";
import { fonts } from "@/styles/tokens.stylex";

const styles = stylex.create({
  // In the reading measure these titles would break badly and leave the row half empty.
  studyTitle: {
    maxWidth: "none",
  },
  studyCode: { fontSize: fonts["--ds-step-2"] },
});

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/danova-reforma/vyzkum"),
);

export default function VyzkumIndexPage() {
  const studyRange = `01–${String(VYZKUM_HR_STUDIES.length).padStart(2, "0")}`;

  const page = (
    <div {...stylex.props(layout.page)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
          { name: "Výzkum Hall–Rabushka", path: "/danova-reforma/vyzkum" },
        ]}
      />

      <TaxSubNav active="vyzkum" />

      <PageHeader
        eyebrow={<>Podkladové studie · {studyRange}</>}
        title="Hloubkový výzkum Hall–Rabushka Flat Tax"
        style={layout.pageHeadBeforeList}
        lead={
          <>
            Pět odborných studií, které jdou za rámec úvodního článku: přesná
            mechanika a okrajové případy, zkušenosti ze světa, makroekonomické
            propočty pro Českou republiku v rámci EU, nejsilnější verze kritiky
            a analýza DPH v mezinárodním obchodě. Živý model pro Česko 2026 se
            všemi sedmi čísly a dopady na domácnosti najdete v{" "}
            <a
              href="/danova-reforma/implementace#kalkulacka"
              {...stylex.props(link.base)}
            >
              interaktivní kalkulačce
            </a>
            .
          </>
        }
      />

      <ol {...stylex.props(list.stream, list.streamNoTop)}>
        {VYZKUM_HR_STUDIES.map((study) => (
          <li key={study.slug} {...stylex.props(list.numberedItem)}>
            <div
              {...stylex.props(text.bl, list.numberedItemNum, styles.studyCode)}
            >
              {study.code}
            </div>
            <article {...stylex.props(list.numberedItemBody)}>
              <h2 {...stylex.props(text.h2, styles.studyTitle)}>
                <a href={study.url} {...stylex.props(link.title)}>
                  <Cz>{study.title}</Cz>
                </a>
              </h2>
              <p
                {...stylex.props(
                  text.body,
                  text.bodyMuted,
                  list.numberedItemText,
                  list.streamItemNote,
                )}
              >
                <Cz>{study.description}</Cz>
              </p>
              <div {...stylex.props(list.streamLinks)}>
                <a
                  href={study.url}
                  {...stylex.props(text.bl, text.blLink, link.primary)}
                >
                  Číst studii&#160;<span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );

  return <Cz>{page}</Cz>;
}
