import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { getBlogEssayNeighbors } from "@/lib/blog-feed";
import type { SitePath } from "@/lib/types";
import { Cz } from "./Cz";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { fonts, media, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    marginBlockStart: sizes["--v-2"],
  },
  cards: {
    display: "grid",
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "repeat(2, minmax(0, 1fr))",
    },
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
  },
  cardNext: {
    gridColumn: {
      default: null,
      [media.sm]: "2",
    },
    textAlign: {
      default: "left",
      [media.sm]: "right",
    },
  },
  title: {
    textWrap: "balance",
    fontSize: fonts["--ds-step-0"],
    fontWeight: 600,
    transition: "color 150ms ease",
  },
  back: {
    display: "flex",
    marginBlockStart: sizes["--v-1"],
  },
});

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
    <nav
      aria-label={ariaLabel}
      data-print="none"
      {...stylex.props(styles.root)}
    >
      {(prev || next) && (
        <div {...stylex.props(styles.cards)}>
          {prev && (
            <a
              href={prev.href}
              data-grid="prevnext__card"
              {...stylex.props(tile.base, stylex.defaultMarker())}
            >
              <div
                data-grid="eyebrow"
                {...stylex.props(text.eyebrow, text.eyebrowMuted)}
              >
                <span aria-hidden="true">←&#160;</span>
                {prevLabel}
              </div>
              <div {...stylex.props(text.bl, styles.title, tile.titleInLink)}>
                <Cz>{prev.label}</Cz>
              </div>
            </a>
          )}

          {next && (
            <a
              href={next.href}
              data-grid="prevnext__card"
              {...stylex.props(
                tile.base,
                styles.cardNext,
                stylex.defaultMarker(),
              )}
            >
              <div
                data-grid="eyebrow"
                {...stylex.props(text.eyebrow, text.eyebrowMuted)}
              >
                {nextLabel}
                <span aria-hidden="true">&#160;→</span>
              </div>
              <div {...stylex.props(text.bl, styles.title, tile.titleInLink)}>
                <Cz>{next.label}</Cz>
              </div>
            </a>
          )}
        </div>
      )}

      {backLink && (
        <div {...stylex.props(styles.back)}>
          <a
            href={backLink.href}
            {...stylex.props(text.bl, text.blLink, link.primary)}
          >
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
