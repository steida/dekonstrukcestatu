"use client";

import * as stylex from "@stylexjs/stylex";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { DOPLNENI_LABEL } from "@/lib/doplneni";
import { ruled } from "@/styles/layout";
import { hover } from "@/styles/link";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

// --ds-fade-l and --ds-fade-r are registered as lengths in global.css, so they animate.
const scrollFade = stylex.keyframes({
  "0%": {
    "--ds-fade-l": "0px",
    "--ds-fade-r": "1.5rem",
  } as stylex.CSSProperties,
  "5%, 95%": {
    "--ds-fade-l": "1.5rem",
    "--ds-fade-r": "1.5rem",
  } as stylex.CSSProperties,
  "100%": {
    "--ds-fade-l": "1.5rem",
    "--ds-fade-r": "0px",
  } as stylex.CSSProperties,
});

const styles = stylex.create({
  root: {
    marginBlockEnd: sizes["--v-1"],
  },
  // Links carry 0.375rem side padding for an inset focus ring; the gap and
  // negative margin keep every label where it was.
  list: {
    display: "flex",
    flexWrap: "nowrap",
    columnGap: "0.75rem",
    marginInline: "-0.375rem",
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollPaddingInline: "1.5rem",
    whiteSpace: "nowrap",
    // Room for a classic scrollbar, so it never pushes the page off the grid.
    height: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: sizes["--bl-snap"],
      },
    },
    overflowY: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "hidden",
      },
    },
    alignItems: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "flex-end",
      },
    },
  },
  // Fades the edges that hide more tabs. Browsers without scroll-driven animations
  // get shadows that scroll away with the content.
  scrollFade: {
    backgroundColor: {
      default: colors["--bg"],
      [media.screen]: {
        [supports.scrollTimeline]: "transparent",
      },
    },
    backgroundImage: {
      default: `linear-gradient(to right, ${colors["--bg"]}, ${colors["--bg"]}), linear-gradient(to right, ${colors["--bg"]}, ${colors["--bg"]}), linear-gradient(to right, ${colors["--scroll-shadow"]}, transparent), linear-gradient(to left, ${colors["--scroll-shadow"]}, transparent)`,
      [media.forcedColors]: "none",
      [media.screenColors]: {
        [supports.scrollTimeline]: "none",
      },
    },
    backgroundPosition: "left center, right center, left center, right center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "20px 100%, 20px 100%, 14px 100%, 14px 100%",
    backgroundAttachment: "local, local, scroll, scroll",
    maskImage: {
      default: null,
      [media.screenColors]: {
        [supports.scrollTimeline]:
          "linear-gradient(to right, transparent, #000 var(--ds-fade-l), #000 calc(100% - var(--ds-fade-r)), transparent)",
      },
    },
    animationName: {
      default: null,
      [media.screenColors]: {
        [supports.scrollTimeline]: scrollFade,
      },
    },
    animationTimingFunction: "linear",
    animationFillMode: "both",
    animationTimeline: {
      default: null,
      [media.screen]: {
        [supports.scrollTimeline]: "scroll(self inline)",
      },
    },
    // The fade follows the scroll position, it is not timed motion: keep the timeline
    // when global.css shortens all animations.
    animationDuration: {
      default: null,
      [media.reducedMotion]: {
        [media.screen]: {
          [supports.scrollTimeline]: "auto !important",
        },
      },
    },
  },
  link: {
    display: "inline-flex",
    alignItems: "center",
    height: sizes["--v-2"],
    paddingInline: "0.375rem",
    fontSize: fonts["--ds-step--1"],
    fontWeight: 500,
    lineHeight: sizes["--v-1"],
    // The underline spans the label only, not the side padding.
    background: {
      default: null,
      [media.hover]: {
        ":hover": `linear-gradient(${colors["--border-strong"]} 0 0) bottom center / calc(100% - 0.75rem) 2px no-repeat`,
      },
    },
    textDecoration: "none",
    // The scrolling list would clip an outer ring.
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
    transition: "color 150ms ease",
  },
  linkActive: {
    color: colors["--ink"],
    background: `linear-gradient(${colors["--accent"]} 0 0) bottom center / calc(100% - 0.75rem) 2px no-repeat`,
    textDecoration: {
      default: "none",
      [media.forcedColors]: "underline",
    },
    textDecorationThickness: {
      default: null,
      [media.forcedColors]: "2px",
    },
    textUnderlineOffset: {
      default: null,
      [media.forcedColors]: "6px",
    },
    outline: {
      default: null,
      [media.forcedColors]: {
        default: "1px solid Highlight",
        ":focus-visible": "2px solid Highlight",
      },
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
      [media.forcedColors]: {
        default: "-4px",
        ":focus-visible": "-2px",
      },
    },
  },
  badge: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1,
    color: colors["--accent"],
    marginInlineStart: "0.45em",
    letterSpacing: "0.02em",
  },
});

export type TaxSectionKey = "clanek" | "doplneni" | "implementace" | "vyzkum";

const TABS: {
  key: TaxSectionKey;
  href: string;
  label: string;
  badge?: string;
}[] = [
  { key: "clanek", href: "/danova-reforma", label: "Daňová reforma" },
  {
    key: "doplneni",
    href: "/danova-reforma/doplneni",
    label: DOPLNENI_LABEL,
  },
  {
    key: "implementace",
    href: "/danova-reforma/implementace",
    label: "Implementace",
  },
  {
    key: "vyzkum",
    href: "/danova-reforma/vyzkum",
    label: "Výzkum",
  },
];

const SCROLL_TO_ACTIVE_TAB = `document.currentScript.previousElementSibling
  .querySelector("[data-active]")
  .scrollIntoView({ block: "nearest", inline: "nearest" })`;

export const TaxSubNav: FC<{ active: TaxSectionKey }> = ({ active }) => {
  const rawPathname = usePathname() || "/";
  const pathname =
    rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;

  return (
    <nav
      aria-label="Sekce daňové reformy"
      data-print="none"
      {...stylex.props(ruled.under, styles.root)}
    >
      <ul {...stylex.props(styles.list, styles.scrollFade)}>
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          const isExact = pathname === tab.href;
          return (
            <li key={tab.key}>
              <a
                href={tab.href}
                aria-current={isExact ? "page" : isActive ? "true" : undefined}
                data-active={isActive ? "true" : undefined}
                data-grid="subnav__link"
                {...stylex.props(
                  hover.mutedToInk,
                  styles.link,
                  isActive && styles.linkActive,
                )}
              >
                {tab.label}
                {tab.badge && (
                  <span {...stylex.props(styles.badge)}>{tab.badge}</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      {/* Inline, so that a phone shows the active tab from the first paint */}
      <script dangerouslySetInnerHTML={{ __html: SCROLL_TO_ACTIVE_TAB }} />
    </nav>
  );
};
