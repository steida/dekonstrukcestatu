import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Image from "next/image";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { DanovaReformaLead } from "@/components/DanovaReformaLead";
import { DocRevisions } from "@/components/DocRevisions";
import { ArticleJsonLd } from "@/components/JsonLd";
import { NavTile } from "@/components/NavTile";
import { TableOfContents } from "@/components/TableOfContents";
import { TaxSubNav } from "@/components/TaxSubNav";
import { TwoPostcards } from "@/components/TwoPostcards";
import { splitArticleSegments } from "@/lib/diagrams";
import {
  DANE_TYPOGRAFIE_DOC,
  DANOVA_PASMA_DOC,
  DANOVA_REFORMA_DOC,
  getDocFilePath,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SROVNANI_REFOREM_DOC,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { DOPLNENI_LABEL } from "@/lib/doplneni";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { prose } from "@/styles/prose";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, media, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  // The image height follows the banner width in whole grid lines.
  banner: {
    containerType: "inline-size",
    marginBlockEnd: sizes["--v-1"],
    background: colors["--cover-bg"],
    overflow: "hidden",
  },
  bannerImage: {
    width: "100%",
    height: "round(nearest, 40cqi, 1rlh)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    objectFit: "cover",
    objectPosition: "center",
    // The light raster cover glares on the dark background.
    filter: {
      default: null,
      ":is(.dark *)": "brightness(0.85)",
      "@media (prefers-color-scheme: dark)": {
        ":is(:root:not(.light) *)": "brightness(0.85)",
      },
      [media.print]: "none !important",
    },
  },
});

const RELATED_BLOG_DOCS = [
  DANOVA_PASMA_DOC,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SROVNANI_REFOREM_DOC,
  DANE_TYPOGRAFIE_DOC,
] as const;

export const metadata: Metadata = buildDocMetadata(DANOVA_REFORMA_DOC);

export default async function DanovaReformaPage() {
  const docFilePath = getDocFilePath(DANOVA_REFORMA_DOC.url);
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    docFilePath,
    {
      linkifyXHandles: true,
    },
  );

  const segments = splitArticleSegments(html, {}, ["TWO_POSTCARDS"] as const);

  const page = (
    <div {...stylex.props(layout.page)}>
      <ArticleJsonLd
        doc={DANOVA_REFORMA_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
        ]}
      />

      <TaxSubNav active="clanek" />

      <article {...stylex.props(layout.narrow)}>
        <div data-grid="article-banner" {...stylex.props(styles.banner)}>
          <Image
            src="/images/danova-reforma-header.webp"
            alt="Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici"
            width={1600}
            height={640}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            {...stylex.props(styles.bannerImage)}
          />
        </div>

        <ArticleHeader
          rubric="Čistý model"
          doc={DANOVA_REFORMA_DOC}
          lead={<DanovaReformaLead strongStyle={text.bodyInk} />}
          readingMinutes={readingMinutes}
        />

        <TableOfContents items={toc} />

        {segments.map((segment) =>
          segment.type === "extra" ? (
            <TwoPostcards key={segment.key} />
          ) : (
            <div
              key={segment.key}
              data-grid="prose"
              {...stylex.props(prose.root)}
              dangerouslySetInnerHTML={{ __html: segment.html }}
            />
          ),
        )}

        <aside
          aria-label="Implementace pro Česko"
          data-grid="callout"
          data-print="none"
          {...stylex.props(tile.callout)}
        >
          <p {...stylex.props(text.body, tile.calloutParagraph)}>
            <strong {...stylex.props(text.strong)}>
              A jak tohle provést v praxi v Česku (uvnitř EU)?
            </strong>{" "}
            Tento článek drží čistý model; živé pohlednice, kalkulačku sedmi
            čísel pro rok 2026 i zbývající právní a technické body najdete na
            stránce{" "}
            <a href="/danova-reforma/implementace" {...stylex.props(link.base)}>
              Implementace pro Česko <span aria-hidden="true">→</span>
            </a>
          </p>
        </aside>

        {/* Continuation links */}
        <nav
          aria-label="Pokračujte hlouběji"
          data-print="none"
          {...stylex.props(layout.continuation)}
        >
          <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
            Pokračujte hlouběji
          </p>
          <div {...stylex.props(tile.grid, tile.grid2)}>
            <NavTile href="/danova-reforma/doplneni" eyebrow={DOPLNENI_LABEL}>
              Odpovědi na námitky z diskuse&#160;
              <span aria-hidden="true">→</span>
            </NavTile>

            <NavTile
              href="/danova-reforma/vyzkum"
              eyebrow={<>{VYZKUM_HR_STUDIES.length} podkladových studií</>}
            >
              Výzkum Hall–Rabushka (01–
              {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})&#160;
              <span aria-hidden="true">→</span>
            </NavTile>
          </div>
        </nav>

        {/* Related blog essays */}
        <nav
          aria-label="Související na blogu"
          data-print="none"
          {...stylex.props(layout.continuation)}
        >
          <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
            Související na blogu
          </p>
          <div {...stylex.props(tile.grid, tile.grid2)}>
            {RELATED_BLOG_DOCS.map((doc) => (
              <NavTile key={doc.url} href={doc.url} eyebrow={doc.category}>
                {doc.shortTitle}&#160;<span aria-hidden="true">→</span>
              </NavTile>
            ))}
          </div>
        </nav>

        <DocRevisions url={DANOVA_REFORMA_DOC.url} filePath={docFilePath} />

        <ArticleFooterCta />
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
