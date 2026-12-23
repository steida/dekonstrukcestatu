import type { FC } from "react";
import { getBlogEssayNeighbors } from "@/lib/blog-feed";
import type { SitePath } from "@/lib/types";
import { Cz } from "./Cz";

export interface PrevNextItem {
  href: string;
  label: string;
}

interface PrevNextNavProps {
  ariaLabel: string;
  prev?: PrevNextItem;
  next?: PrevNextItem;
  prevLabel: string;
  nextLabel: string;
  backLink?: PrevNextItem;
}

export const PrevNextNav: FC<PrevNextNavProps> = ({
  ariaLabel,
  prev,
  next,
  prevLabel,
  nextLabel,
  backLink,
}) => {
  if (!prev && !next && !backLink) return null;

  return (
    <nav aria-label={ariaLabel} className="ds-prevnext-wrap no-print">
      {(prev || next) && (
        <div className="ds-prevnext">
          {prev && (
            <a href={prev.href} className="ds-prevnext__card">
              <div className="ds-eyebrow ds-eyebrow--muted">
                <span aria-hidden="true">←&#160;</span>
                {prevLabel}
              </div>
              <div className="ds-prevnext__title ds-bl">
                <Cz>{prev.label}</Cz>
              </div>
            </a>
          )}

          {next && (
            <a href={next.href} className="ds-prevnext__card ds-prevnext__card--next">
              <div className="ds-eyebrow ds-eyebrow--muted">
                {nextLabel}
                <span aria-hidden="true">&#160;→</span>
              </div>
              <div className="ds-prevnext__title ds-bl">
                <Cz>{next.label}</Cz>
              </div>
            </a>
          )}
        </div>
      )}

      {backLink && (
        <div className="ds-prevnext__back">
          <a href={backLink.href} className="ds-card__action-primary ds-bl">
            <span aria-hidden="true">←&#160;</span>
            <Cz>{backLink.label}</Cz>
          </a>
        </div>
      )}
    </nav>
  );
};

export const BlogEssayNav: FC<{ currentUrl: SitePath }> = ({ currentUrl }) => {
  const { newer, older } = getBlogEssayNeighbors(currentUrl);
  return (
    <PrevNextNav
      ariaLabel="Navigace mezi esejemi"
      prev={newer ? { href: newer.url, label: newer.shortTitle } : undefined}
      next={older ? { href: older.url, label: older.shortTitle } : undefined}
      prevLabel="Novější esej"
      nextLabel="Starší esej"
      backLink={{ href: "/blog", label: "Zpět na blog" }}
    />
  );
};
