import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";
import { layout, ruled } from "@/styles/layout";
import { hover } from "@/styles/link";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    position: {
      default: "sticky",
      "@media (width >= 20em)": {
        [media.screen]: {
          [supports.iosSafari]: "fixed",
        },
      },
    },
    zIndex: 40,
    background: `color-mix(in srgb, ${colors["--bg"]} 94%, transparent)`,
    backdropFilter: "blur(6px)",
    top: 0,
    right: {
      default: null,
      "@media (width >= 20em)": {
        [media.screen]: {
          [supports.iosSafari]: 0,
        },
      },
    },
    bottom: {
      default: null,
      "@media (width >= 20em)": {
        [media.screen]: {
          [supports.iosSafari]: "auto",
        },
      },
    },
    left: {
      default: null,
      "@media (width >= 20em)": {
        [media.screen]: {
          [supports.iosSafari]: 0,
        },
      },
    },
  },
  bar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    height: sizes["--v-2"],
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    flexShrink: 0,
  },
  separator: {
    display: {
      default: "none",
      "@media (width >= 48em) and (scripting: enabled)": "block",
    },
    width: "1px",
    height: "1rem",
    background: colors["--border"],
  },
  mobileRow: {
    display: {
      default: null,
      [media.md]: "none",
    },
  },
  brand: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.625rem",
    height: sizes["--v-2"],
    minWidth: 0,
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  mark: {
    width: "1.375rem",
    height: "1.375rem",
    flexShrink: 0,
  },
  name: {
    fontSize: fonts["--ds-step-0"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    letterSpacing: "-0.015em",
  },
});

export const SiteHeader: FC = () => (
  <header data-print="none" {...stylex.props(ruled.under, styles.root)}>
    {/* Primary bar – exact 2rlh height */}
    <div {...stylex.props(layout.container, styles.bar)}>
      <a
        href="/"
        data-grid-logo="true"
        {...stylex.props(hover.inkToAccent, styles.brand)}
      >
        <svg
          viewBox="0 0 100 100"
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          aria-hidden="true"
          {...stylex.props(styles.mark)}
        >
          <path d="M 38,100 L 0,100 L 0,0 L 17.649,0 A 39.5,39.5 0 0 0 30.826,52.845 L 48.453,64.038 A 19.5,19.5 0 0 1 38,100 Z" />
          <path d="M 52,0 A 48,50 0 0 1 75.205,93.769 A 39.5,39.5 0 0 0 59.174,47.155 L 41.547,35.962 A 19.5,19.5 0 0 1 52,0 Z" />
        </svg>
        <span {...stylex.props(styles.name)}>Dekonstrukce státu</span>
      </a>

      {/* Desktop navigation + theme toggle */}
      <div {...stylex.props(styles.right)}>
        <SiteNav variant="desktop" />
        <span {...stylex.props(styles.separator)} aria-hidden="true" />
        <ThemeToggle />
      </div>
    </div>

    {/* Compact mobile navigation row – exact 1rlh height */}
    <div {...stylex.props(ruled.top, styles.mobileRow)}>
      <div {...stylex.props(layout.container)}>
        <SiteNav variant="mobile" />
      </div>
    </div>
  </header>
);
