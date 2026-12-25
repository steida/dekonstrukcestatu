import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, FC, ReactNode } from "react";
import { Cz } from "./Cz";
import { type DocMeta, getDocFilePath, getPrevNext } from "@/lib/documents";
import { type RenderOptions, renderMarkdownFile } from "@/lib/markdown";
import type { SitePath } from "@/lib/types";
import { ArticleFooterCta } from "./ArticleFooterCta";
import { ArticleHeader } from "./ArticleHeader";
import { Disclosure } from "./Disclosure";
import { DocRevisions } from "./DocRevisions";
import { ArticleJsonLd } from "./JsonLd";
import { PrevNextNav } from "./PrevNextNav";
import { TableOfContents } from "./TableOfContents";
import { type TaxSectionKey, TaxSubNav } from "./TaxSubNav";
import "@/styles/katex.css";
import { layout, ruled } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { prose } from "@/styles/prose";
import { text } from "@/styles/text";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

const styles = stylex.create({
  sidebar: {
    display: {
      default: "none",
      [media.lg]: "block",
    },
    gridColumn: {
      default: null,
      [media.lg]: "1 / span 3",
    },
  },
  main: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "4 / span 9",
    },
    minWidth: 0,
  },
  sidebarScroller: {
    position: "sticky",
    top: sizes["--v-3"],
    maxHeight: "calc(100dvh - 4rlh)",
    overflowY: "auto",
  },
  sidebarHead: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: "0.5rem",
    paddingBlockEnd: "0.5rlh",
    marginBlockEnd: "0.5rlh",
  },
  // The scrolling sidebar would clip an outer focus ring.
  overviewLink: {
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
    "::after": {
      insetInline: {
        default: null,
        [supports.textBoxTrim]: {
          ":focus-visible": "2px",
        },
      },
    },
  },
  switcher: {
    display: {
      default: null,
      [media.lg]: "none",
    },
    background: `color-mix(in srgb, ${colors["--surface"]} 75%, transparent)`,
  },
  switcherLabel: {
    display: "flex",
    alignItems: "baseline",
  },
  switcherCurrent: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  switcherSeries: {
    display: {
      default: "none",
      [media.sm]: "inline-flex",
    },
    alignItems: {
      default: null,
      [media.sm]: "baseline",
    },
    flexShrink: {
      default: null,
      [media.sm]: 0,
    },
    whiteSpace: {
      default: null,
      [media.sm]: "nowrap",
    },
  },
  switcherSeparator: {
    "::before": { content: { default: null, [media.sm]: '"\\00a0"' } },
    "::after": { content: { default: null, [media.sm]: '"\\00a0"' } },
  },
  // Integer 1rlh metrics, so opening the switcher never pushes the article off the
  // baseline grid. The extra 1px on top is the slot of the body's rule.
  switcherBody: {
    padding: "calc(0.5rlh + 1px) 0.5rem calc(0.5rlh - 1px)",
  },
});

// The sidebar list is denser than the grid on purpose, the switcher sits on it.
const docs = stylex.create({
  groupInSidebar: {
    marginBlockEnd: "0.75rem",
    paddingBlockEnd: "0.75rem",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  groupInSwitcher: {
    marginBlockEnd: "0.5rlh",
    paddingBlockEnd: "0.5rlh",
  },
  lastGroupInSidebar: {
    marginBlockStart: "0.75rem",
    paddingBlockStart: "0.75rem",
    borderTopWidth: "1px",
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  lastGroupInSwitcher: {
    marginBlockStart: "0.5rlh",
    paddingBlockStart: "0.5rlh",
  },
  groupLabel: {
    textBox: "normal",
    height: "auto",
    paddingBlockStart: 0,
    paddingInline: "0.75rem",
    marginBlockEnd: "0.375rem",
    lineHeight: 1.4,
  },
  groupLabelInSwitcher: {
    marginBlockEnd: 0,
    lineHeight: sizes["--v-1"],
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
  },
  listInSidebar: {
    gap: "0.125rem",
  },
  link: {
    display: "block",
    borderLeftWidth: "2px",
    borderLeftStyle: "solid",
    fontSize: fonts["--ds-step--1"],
    textDecoration: "none",
    transition:
      "background-color 150ms ease, color 150ms ease, border-color 150ms ease",
  },
  linkInSidebar: {
    padding: "0.45rem 0.75rem",
    lineHeight: 1.35,
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
  },
  linkInSwitcher: {
    padding: "0 0.75rem",
    lineHeight: sizes["--v-1"],
  },
  linkCoded: {
    display: "grid",
    gridTemplateColumns: "1.5rem minmax(0, 1fr)",
    alignItems: "baseline",
    columnGap: "0.375rem",
  },
  linkCodedInSwitcher: {
    gridTemplateColumns: "2.25rem minmax(0, 1fr)",
  },
  linkOther: {
    backgroundColor: {
      default: null,
      ":active": `color-mix(in srgb, ${colors["--surface"]} 50%, transparent)`,
      [media.hover]: {
        ":hover": `color-mix(in srgb, ${colors["--surface"]} 50%, transparent)`,
        ":active": `color-mix(in srgb, ${colors["--surface"]} 50%, transparent)`,
      },
    },
    borderLeftColor: {
      default: "transparent",
      ":active": colors["--border-strong"],
      [media.hover]: {
        ":hover": colors["--border-strong"],
        ":active": colors["--border-strong"],
      },
    },
  },
  linkCurrent: {
    color: colors["--ink"],
    backgroundColor: colors["--surface"],
    borderLeftColor: colors["--accent"],
    fontWeight: 600,
  },
  linkCurrentInSwitcher: {
    backgroundColor: colors["--bg"],
  },
  code: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.35,
    fontVariantNumeric: "tabular-nums",
    color: colors["--ink-faint"],
  },
  // Keeps baseline alignment with the 1rlh title without pushing the grid row
  // to 1rlh + 1px across mixed font sizes.
  codeInSwitcher: {
    lineHeight: 1,
  },
});

interface DocReaderLayoutProps {
  sectionKey: TaxSectionKey | "pitva";
  seriesLabel: string;
  seriesIndexHref?: string;
  sidebarTitle: string;
  sidebarItems: readonly DocMeta[];
  doc: DocMeta;
  type?: ComponentProps<typeof ArticleJsonLd>["type"];
  breadcrumbs: ComponentProps<typeof ArticleJsonLd>["breadcrumbs"];
  /** How to render the Markdown file of the document. */
  markdown?: RenderOptions;
  headerNotice?: ReactNode;
}

interface DocLinkState {
  isCurrent: boolean;
  isCoded?: boolean;
  inSwitcher?: boolean;
}

const docLinkStyles = ({
  isCurrent,
  isCoded,
  inSwitcher,
}: DocLinkState): Styles => [
  docs.link,
  inSwitcher ? docs.linkInSwitcher : docs.linkInSidebar,
  isCoded && docs.linkCoded,
  isCoded && inSwitcher && docs.linkCodedInSwitcher,
  isCurrent ? docs.linkCurrent : [hover.mutedToInk, docs.linkOther],
  isCurrent && inSwitcher && docs.linkCurrentInSwitcher,
];

const SidebarDocList: FC<{
  items: readonly DocMeta[];
  currentUrl: SitePath;
  labelledBy?: string;
  inSwitcher?: boolean;
}> = ({ items, currentUrl, labelledBy, inSwitcher = false }) => (
  <ul
    aria-labelledby={labelledBy}
    {...stylex.props(docs.list, !inSwitcher && docs.listInSidebar)}
  >
    {items.map((item) => {
      const isActive = item.url === currentUrl;
      return (
        <li key={item.url}>
          <a
            href={item.url}
            aria-current={isActive ? "page" : undefined}
            data-grid="sidebar__link"
            {...stylex.props(
              docLinkStyles({
                isCurrent: isActive,
                isCoded: Boolean(item.code),
                inSwitcher,
              }),
            )}
          >
            {item.code && (
              <span
                {...stylex.props(
                  docs.code,
                  isActive && text.metaAccent,
                  inSwitcher && docs.codeInSwitcher,
                )}
              >
                {item.code}
              </span>
            )}
            <span>
              <Cz>{item.shortTitle}</Cz>
            </span>
          </a>
        </li>
      );
    })}
  </ul>
);

/** A document of a series, rendered from its Markdown file next to the list of the others. */
export async function DocReaderLayout({
  sectionKey,
  seriesLabel,
  seriesIndexHref,
  sidebarTitle,
  sidebarItems,
  doc: currentDoc,
  type,
  breadcrumbs,
  markdown,
  headerNotice,
}: DocReaderLayoutProps) {
  const docFilePath = getDocFilePath(currentDoc.url);
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    docFilePath,
    markdown,
  );
  const { prev, next } = getPrevNext(sidebarItems, currentDoc.url);
  const hasLeadEssay =
    sidebarItems.length > 1 && sidebarItems[0].code === "Esej";
  const essayItem = hasLeadEssay ? sidebarItems[0] : null;
  const isEssay = essayItem?.url === currentDoc.url;
  const remainingItems = hasLeadEssay ? sidebarItems.slice(1) : sidebarItems;
  const followupSlugs = new Set([
    "fact-check-danovy-raj-evropy",
    "danime-praci-ale-majetek-temer-vubec",
    "fact-check-svarcsystem",
  ]);
  const followupItems = hasLeadEssay
    ? remainingItems.filter((item) => followupSlugs.has(item.slug))
    : [];
  const numberedItems =
    followupItems.length > 0
      ? remainingItems.filter((item) => !followupSlugs.has(item.slug))
      : remainingItems;
  const auditRange =
    numberedItems.length > 0
      ? `${numberedItems[0].code ?? "00"}–${numberedItems[numberedItems.length - 1].code ?? String(numberedItems.length - 1).padStart(2, "0")}`
      : "";

  return (
    <>
      <ArticleJsonLd
        doc={currentDoc}
        type={type}
        wordCount={wordCount}
        breadcrumbs={breadcrumbs}
      />
      <div {...stylex.props(layout.page)}>
        {sectionKey !== "pitva" && <TaxSubNav active={sectionKey} />}

        <div {...stylex.props(layout.grid)}>
          {/* Desktop sticky sidebar (3 of 12 grid columns) */}
          <aside
            aria-label={`Postranní panel: ${sidebarTitle}`}
            data-print="none"
            {...stylex.props(styles.sidebar)}
          >
            <div
              data-grid="sidebar__sticky"
              {...stylex.props(styles.sidebarScroller)}
            >
              <div {...stylex.props(ruled.underMed, styles.sidebarHead)}>
                <span
                  data-grid="eyebrow"
                  {...stylex.props(text.eyebrow, text.eyebrowMuted)}
                >
                  <Cz>{sidebarTitle}</Cz>
                </span>
                {seriesIndexHref && (
                  <a
                    href={seriesIndexHref}
                    {...stylex.props(
                      text.bl,
                      text.blLink,
                      link.action,
                      styles.overviewLink,
                    )}
                  >
                    Přehled
                  </a>
                )}
              </div>

              <nav aria-label={sidebarTitle}>
                {essayItem && (
                  <div {...stylex.props(docs.groupInSidebar)}>
                    <p
                      id="sidebar-group-essay"
                      data-grid="eyebrow sidebar__group-label"
                      {...stylex.props(
                        text.eyebrow,
                        text.eyebrowMuted,
                        docs.groupLabel,
                      )}
                    >
                      Hlavní esej
                    </p>
                    <ul
                      aria-labelledby="sidebar-group-essay"
                      {...stylex.props(docs.list, docs.listInSidebar)}
                    >
                      <li>
                        <a
                          href={essayItem.url}
                          aria-current={isEssay ? "page" : undefined}
                          data-grid="sidebar__link"
                          {...stylex.props(
                            docLinkStyles({ isCurrent: isEssay }),
                          )}
                        >
                          <Cz>{essayItem.shortTitle}</Cz>
                        </a>
                      </li>
                    </ul>
                  </div>
                )}

                {essayItem && (
                  <p
                    id="sidebar-group-audit"
                    data-grid="eyebrow sidebar__group-label"
                    {...stylex.props(
                      text.eyebrow,
                      text.eyebrowMuted,
                      docs.groupLabel,
                    )}
                  >
                    Forenzní audit ({auditRange})
                  </p>
                )}

                <SidebarDocList
                  items={numberedItems}
                  currentUrl={currentDoc.url}
                  labelledBy={essayItem ? "sidebar-group-audit" : undefined}
                />

                {followupItems.length > 0 && (
                  <div {...stylex.props(docs.lastGroupInSidebar)}>
                    <p
                      id="sidebar-group-followups"
                      data-grid="eyebrow sidebar__group-label"
                      {...stylex.props(
                        text.eyebrow,
                        text.eyebrowMuted,
                        docs.groupLabel,
                      )}
                    >
                      Navazující fact-checky
                    </p>
                    <SidebarDocList
                      items={followupItems}
                      currentUrl={currentDoc.url}
                      labelledBy="sidebar-group-followups"
                    />
                  </div>
                )}
              </nav>
            </div>
          </aside>

          {/* Main reading column (9 of 12 grid columns) */}
          <div {...stylex.props(styles.main)}>
            {/* Mobile zero-JS chapter switcher */}
            <Disclosure
              label={sidebarTitle}
              grid="mobile-switcher"
              style={styles.switcher}
              summaryStyle={styles.switcherLabel}
              bodyStyle={styles.switcherBody}
              summary={
                <>
                  <span
                    {...stylex.props(text.metaAccent, styles.switcherCurrent)}
                  >
                    {currentDoc.code ? `${currentDoc.code} ` : ""}
                    <Cz>{currentDoc.shortTitle}</Cz>
                  </span>
                  <span {...stylex.props(styles.switcherSeries)}>
                    <span {...stylex.props(text.srOnly)}> – </span>
                    <span
                      aria-hidden="true"
                      {...stylex.props(styles.switcherSeparator)}
                    >
                      ·
                    </span>
                    <span>
                      <Cz>{sidebarTitle}</Cz>
                    </span>
                  </span>
                </>
              }
            >
              {essayItem && (
                <div {...stylex.props(ruled.bottom, docs.groupInSwitcher)}>
                  <a
                    href={essayItem.url}
                    aria-current={isEssay ? "page" : undefined}
                    data-grid="sidebar__link"
                    {...stylex.props(
                      docLinkStyles({
                        isCurrent: isEssay,
                        isCoded: true,
                        inSwitcher: true,
                      }),
                    )}
                  >
                    <span
                      {...stylex.props(
                        docs.code,
                        isEssay && text.metaAccent,
                        docs.codeInSwitcher,
                      )}
                    >
                      Esej
                    </span>
                    <span>
                      <Cz>{essayItem.shortTitle}</Cz>
                    </span>
                  </a>
                </div>
              )}
              <SidebarDocList
                items={numberedItems}
                currentUrl={currentDoc.url}
                inSwitcher
              />
              {followupItems.length > 0 && (
                <div {...stylex.props(ruled.top, docs.lastGroupInSwitcher)}>
                  <p
                    id="mobile-group-followups"
                    data-grid="eyebrow sidebar__group-label"
                    {...stylex.props(
                      text.eyebrow,
                      text.eyebrowMuted,
                      docs.groupLabel,
                      docs.groupLabelInSwitcher,
                    )}
                  >
                    Navazující fact-checky
                  </p>
                  <SidebarDocList
                    items={followupItems}
                    currentUrl={currentDoc.url}
                    labelledBy="mobile-group-followups"
                    inSwitcher
                  />
                </div>
              )}
            </Disclosure>

            <article>
              <ArticleHeader
                doc={currentDoc}
                rubric={`${currentDoc.code ? `${currentDoc.code} · ` : ""}${seriesLabel}`}
                leadingMeta={[currentDoc.pages]}
                readingMinutes={readingMinutes}
              />

              {headerNotice}

              <TableOfContents items={toc} />

              <div
                data-grid="prose"
                {...stylex.props(prose.root)}
                dangerouslySetInnerHTML={{ __html: html }}
              />

              <DocRevisions url={currentDoc.url} filePath={docFilePath} />
            </article>

            {/* Bottom Prev / Next navigation */}
            <PrevNextNav
              ariaLabel="Navigace mezi kapitolami"
              prev={
                prev
                  ? {
                      href: prev.url,
                      label: `${prev.code ? `${prev.code} – ` : ""}${prev.shortTitle}`,
                    }
                  : undefined
              }
              next={
                next
                  ? {
                      href: next.url,
                      label: `${next.code ? `${next.code} – ` : ""}${next.shortTitle}`,
                    }
                  : undefined
              }
              prevLabel="Předchozí"
              nextLabel="Další"
            />

            <ArticleFooterCta />
          </div>
        </div>
      </div>
    </>
  );
}
