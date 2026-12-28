import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { DocRevisions } from "@/components/DocRevisions";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { DOPLNENI_DOC, getDocFilePath } from "@/lib/documents";
import { DOPLNENI_LABEL } from "@/lib/doplneni";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { layout } from "@/styles/layout";
import { hover } from "@/styles/link";
import { prose } from "@/styles/prose";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, fonts, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  // A callout without the accent edge.
  index: {
    maxWidth: sizes["--ds-measure"],
    "--box-edge": null,
    borderLeftWidth: null,
    borderLeftStyle: null,
    borderLeftColor: null,
    marginBlock: `0 ${sizes["--v-1"]}`,
  },
  indexList: {
    marginBlockStart: sizes["--v-1"],
  },
  // The number hangs in the indent but stays in the line, so it sits on the
  // text's baseline.
  indexLink: {
    display: "block",
    position: "relative",
    paddingInlineStart: "2.5rem",
    textIndent: "-2.5rem",
    fontSize: fonts["--ds-step-0"],
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  indexNumber: {
    display: "inline-block",
    width: "2.5rem",
    textIndent: 0,
    // Keeps the smaller mono box inside the line, so the line stays 1rlh.
    lineHeight: 1,
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    fontWeight: 600,
    color: colors["--accent"],
    fontVariantNumeric: "tabular-nums",
  },
});

export const metadata: Metadata = buildDocMetadata(DOPLNENI_DOC);

export default async function DoplneniPage() {
  const docFilePath = getDocFilePath(DOPLNENI_DOC.url);
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    docFilePath,
    {
      linkifyXHandles: true,
      customHeadingId: (heading, defaultId) => {
        const match = heading.match(/^Doplnění\s+#(\d+)/i);
        return match ? match[1] : defaultId;
      },
    },
  );

  const supplements = toc.filter(
    (item) => item.level === 2 && /^\d+$/.test(item.id),
  );

  return (
    <div {...stylex.props(layout.page)}>
      <ArticleJsonLd
        doc={DOPLNENI_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
          { name: DOPLNENI_LABEL, path: "/danova-reforma/doplneni" },
        ]}
      />

      <TaxSubNav active="doplneni" />

      <article {...stylex.props(layout.narrow)}>
        <ArticleHeader
          rubric={DOPLNENI_LABEL}
          doc={DOPLNENI_DOC}
          readingMinutes={readingMinutes}
        />

        {/* Quick-jump index #1..#10 */}
        {supplements.length > 0 && (
          <nav
            aria-label="Rychlý přehled doplnění"
            data-grid="quickjump"
            data-print="none"
            {...stylex.props(tile.callout, styles.index)}
          >
            <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
              Rychlý obsah (#1 až #{supplements.length})
            </p>
            <ol {...stylex.props(styles.indexList)}>
              {supplements.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    {...stylex.props(
                      text.bl,
                      text.blLink,
                      hover.inkToAccent,
                      styles.indexLink,
                    )}
                  >
                    <span {...stylex.props(styles.indexNumber)}>
                      #{item.id}
                    </span>
                    {item.text.replace(/^Doplnění\s+#\d+\s*[—–-]\s*/i, "")}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          data-grid="prose"
          {...stylex.props(prose.root)}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <DocRevisions url={DOPLNENI_DOC.url} filePath={docFilePath} />

        <BottomNav
          prev={{ href: "/danova-reforma", label: "Zpět na daňovou reformu" }}
          next={{
            href: "/danova-reforma/implementace",
            label: "Implementace pro Česko",
          }}
        />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
