import "katex/dist/katex.min.css";
import Link from "next/link";
import type { FC, ReactNode } from "react";
import { Cz } from "./Cz";
import type { DocMeta } from "@/lib/documents";
import type { TocItem } from "@/lib/markdown";
import { ArticleFooterCta } from "./ArticleFooterCta";
import { ArticleHeader } from "./ArticleHeader";
import { DisclosureChevron } from "./DisclosureChevron";
import { TableOfContents } from "./TableOfContents";
import { type TaxSectionKey, TaxSubNav } from "./TaxSubNav";

interface DocReaderLayoutProps {
  sectionKey: TaxSectionKey | "pitva";
  seriesLabel: string;
  seriesIndexHref?: string;
  sidebarTitle: string;
  sidebarItems: DocMeta[];
  currentDoc: DocMeta;
  html: string;
  toc: TocItem[];
  readingMinutes: number;
  headerNotice?: ReactNode;
  prev?: DocMeta;
  next?: DocMeta;
}

const SidebarDocList: FC<{
  items: DocMeta[];
  currentUrl: string;
  labelledBy?: string;
}> = ({ items, currentUrl, labelledBy }) => (
  <ul aria-labelledby={labelledBy} className="ds-sidebar__list">
    {items.map((item) => {
      const isActive = item.url === currentUrl;
      return (
        <li key={item.url}>
          <Link
            href={item.url}
            prefetch={false}
            aria-current={isActive ? "page" : undefined}
            className={
              item.code
                ? "ds-sidebar__link ds-sidebar__link--coded"
                : "ds-sidebar__link"
            }
          >
            {item.code && <span className="ds-sidebar__code">{item.code}</span>}
            <span><Cz>{item.shortTitle}</Cz></span>
          </Link>
        </li>
      );
    })}
  </ul>
);

export const DocReaderLayout: FC<DocReaderLayoutProps> = ({
  sectionKey,
  seriesLabel,
  seriesIndexHref,
  sidebarTitle,
  sidebarItems,
  currentDoc,
  html,
  toc,
  readingMinutes,
  headerNotice,
  prev,
  next,
}) => {
  const hasLeadEssay =
    sidebarItems.length > 1 && sidebarItems[0].code === "Esej";
  const essayItem = hasLeadEssay ? sidebarItems[0] : null;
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
    <div className="ds-page">
      {sectionKey !== "pitva" && <TaxSubNav active={sectionKey} />}

      <div className="ds-grid">
        {/* Desktop sticky sidebar (3 of 12 grid columns) */}
        <aside
          aria-label={`Postranní panel: ${sidebarTitle}`}
          className="ds-reader__sidebar no-print"
        >
          <div className="ds-sidebar__sticky">
            <div className="ds-sidebar__head">
              <span className="ds-eyebrow ds-eyebrow--muted">
                <Cz>{sidebarTitle}</Cz>
              </span>
              {seriesIndexHref && (
                <Link href={seriesIndexHref} className="ds-action-link ds-bl">
                  Přehled
                </Link>
              )}
            </div>

            <nav aria-label={sidebarTitle}>
              {essayItem && (
                <div className="ds-sidebar__group">
                  <p
                    id="sidebar-group-essay"
                    className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
                  >
                    Hlavní esej
                  </p>
                  <ul
                    aria-labelledby="sidebar-group-essay"
                    className="ds-sidebar__list"
                  >
                    <li>
                      <Link
                        href={essayItem.url}
                        prefetch={false}
                        aria-current={
                          essayItem.url === currentDoc.url ? "page" : undefined
                        }
                        className="ds-sidebar__link"
                      >
                        <Cz>{essayItem.shortTitle}</Cz>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}

              {essayItem && (
                <p
                  id="sidebar-group-audit"
                  className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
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
                <div className="ds-sidebar__group--top">
                  <p
                    id="sidebar-group-followups"
                    className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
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
        <div className="ds-reader__main">
          {/* Mobile zero-JS chapter switcher */}
          <details className="ds-mobile-switcher no-print">
            <summary className="ds-disclosure__summary">
              <span className="ds-meta">
                <span className="ds-meta__accent">
                  {currentDoc.code ? `${currentDoc.code} ` : ""}
                  <Cz>{currentDoc.shortTitle}</Cz>
                </span>
                <span className="sr-only"> – </span>
                <span aria-hidden="true">·</span>
                <span>
                  <Cz>{sidebarTitle}</Cz>
                </span>
              </span>
              <DisclosureChevron />
            </summary>
            <nav aria-label={sidebarTitle} className="ds-disclosure__body">
              {essayItem && (
                <div className="ds-sidebar__group">
                  <Link
                    href={essayItem.url}
                    prefetch={false}
                    aria-current={
                      essayItem.url === currentDoc.url ? "page" : undefined
                    }
                    className="ds-sidebar__link ds-sidebar__link--coded"
                  >
                    <span className="ds-sidebar__code">Esej</span>
                    <span><Cz>{essayItem.shortTitle}</Cz></span>
                  </Link>
                </div>
              )}
              <SidebarDocList
                items={numberedItems}
                currentUrl={currentDoc.url}
              />
              {followupItems.length > 0 && (
                <div className="ds-sidebar__group--top">
                  <p
                    id="mobile-group-followups"
                    className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
                  >
                    Navazující fact-checky
                  </p>
                  <SidebarDocList
                    items={followupItems}
                    currentUrl={currentDoc.url}
                    labelledBy="mobile-group-followups"
                  />
                </div>
              )}
            </nav>
          </details>

          <article>
            <ArticleHeader
              rubric={`${currentDoc.code ? `${currentDoc.code} · ` : ""}${seriesLabel}`}
              title={currentDoc.title}
              leadingMeta={[currentDoc.pages]}
              date={currentDoc.date}
              isoDate={currentDoc.isoDate}
              readingMinutes={readingMinutes}
            />

            {headerNotice}

            <TableOfContents items={toc} />

            <div
              className="ds-prose"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </article>

          {/* Bottom Prev / Next navigation */}
          {(prev || next) && (
            <nav
              aria-label="Navigace mezi kapitolami"
              className="ds-prevnext no-print"
            >
              {prev ? (
                <Link href={prev.url} className="ds-prevnext__card">
                  <div className="ds-eyebrow ds-eyebrow--muted">
                    <span aria-hidden="true">←</span> Předchozí
                  </div>
                  <div className="ds-prevnext__title ds-bl">
                    <Cz>
                      {prev.code ? `${prev.code} – ` : ""}
                      {prev.shortTitle}
                    </Cz>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link
                  href={next.url}
                  prefetch={false}
                  className="ds-prevnext__card ds-prevnext__card--next"
                >
                  <div className="ds-eyebrow ds-eyebrow--muted">
                    Další <span aria-hidden="true">→</span>
                  </div>
                  <div className="ds-prevnext__title ds-bl">
                    <Cz>
                      {next.code ? `${next.code} – ` : ""}
                      {next.shortTitle}
                    </Cz>
                  </div>
                </Link>
              )}
            </nav>
          )}

          <ArticleFooterCta />
        </div>
      </div>
    </div>
  );
};
