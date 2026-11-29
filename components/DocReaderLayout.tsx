import "katex/dist/katex.min.css";
import Link from "next/link";
import type { FC, ReactNode } from "react";
import type { DocMeta } from "@/lib/documents";
import type { TocItem } from "@/lib/markdown";
import { czechNbsp } from "@/lib/czech-typography";
import { ArticleFooterCta } from "./ArticleFooterCta";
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
                {sidebarTitle}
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
                        {czechNbsp(essayItem.shortTitle)}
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
                  Forenzní audit (00–06)
                </p>
              )}

              <ul
                aria-labelledby={essayItem ? "sidebar-group-audit" : undefined}
                className="ds-sidebar__list"
              >
                {numberedItems.map((item) => {
                  const isActive = item.url === currentDoc.url;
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
                        {item.code && (
                          <span className="ds-sidebar__code">{item.code}</span>
                        )}
                        <span>{czechNbsp(item.shortTitle)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {followupItems.length > 0 && (
                <div className="ds-sidebar__group--top">
                  <p
                    id="sidebar-group-followups"
                    className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
                  >
                    Navazující fact-checky
                  </p>
                  <ul
                    aria-labelledby="sidebar-group-followups"
                    className="ds-sidebar__list"
                  >
                    {followupItems.map((item) => {
                      const isActive = item.url === currentDoc.url;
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
                            {item.code && (
                              <span className="ds-sidebar__code">
                                {item.code}
                              </span>
                            )}
                            <span>{czechNbsp(item.shortTitle)}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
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
                  {czechNbsp(currentDoc.shortTitle)}
                </span>
                <span className="sr-only"> — </span>
                <span aria-hidden="true">·</span>
                <span>{sidebarTitle}</span>
              </span>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="ds-disclosure__chevron"
                aria-hidden="true"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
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
                    <span>{czechNbsp(essayItem.shortTitle)}</span>
                  </Link>
                </div>
              )}
              <ul className="ds-sidebar__list">
                {numberedItems.map((item) => {
                  const isActive = item.url === currentDoc.url;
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
                        {item.code && (
                          <span className="ds-sidebar__code">{item.code}</span>
                        )}
                        <span>{czechNbsp(item.shortTitle)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {followupItems.length > 0 && (
                <div className="ds-sidebar__group--top">
                  <p
                    id="mobile-group-followups"
                    className="ds-eyebrow ds-eyebrow--muted ds-sidebar__group-label"
                  >
                    Navazující fact-checky
                  </p>
                  <ul
                    aria-labelledby="mobile-group-followups"
                    className="ds-sidebar__list"
                  >
                    {followupItems.map((item) => {
                      const isActive = item.url === currentDoc.url;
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
                            {item.code && (
                              <span className="ds-sidebar__code">
                                {item.code}
                              </span>
                            )}
                            <span>{czechNbsp(item.shortTitle)}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </nav>
          </details>

          <article>
            <header className="ds-article-head">
              <div className="ds-meta">
                <span className="ds-meta__accent">
                  {currentDoc.code ? `${currentDoc.code} · ` : ""}
                  {czechNbsp(seriesLabel)}
                </span>
                <span className="ds-meta__rest">
                  {currentDoc.pages && (
                    <>
                      <span>{currentDoc.pages}</span>
                      <span aria-hidden="true">/</span>
                    </>
                  )}
                  <time dateTime={currentDoc.isoDate}>{czechNbsp(currentDoc.date)}</time>
                  <span aria-hidden="true">/</span>
                  <span>cca&nbsp;{readingMinutes}&nbsp;min&nbsp;čtení</span>
                </span>
              </div>

              <h1 className="ds-h1">{czechNbsp(currentDoc.title)}</h1>
            </header>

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
                    {prev.code ? `${prev.code} — ` : ""}
                    {prev.shortTitle}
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
                    {next.code ? `${next.code} — ` : ""}
                    {next.shortTitle}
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
