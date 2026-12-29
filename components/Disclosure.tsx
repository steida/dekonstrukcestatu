import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { disclosure } from "@/styles/disclosure";
import { ruled } from "@/styles/layout";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, media } from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

const styles = stylex.create({
  chevron: {
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    color: {
      default: colors["--ink-muted"],
      [stylex.when.ancestor(":active")]: colors["--accent"],
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: colors["--accent"],
        [stylex.when.ancestor(":active")]: colors["--accent"],
      },
    },
    transition: "transform 150ms ease, color 150ms ease",
    transform: {
      default: null,
      [stylex.when.ancestor(":is([open] > *)")]: "rotate(180deg)",
    },
  },
});

/** Framed `<details>` with navigation (chapter switcher, table of contents). */
export const Disclosure: FC<{
  /** The name of the navigation. */
  label: string;
  /** What the closed box shows. */
  summary: ReactNode;
  grid: string;
  defaultOpen?: boolean;
  style?: Styles;
  summaryStyle?: Styles;
  bodyStyle?: Styles;
  children: ReactNode;
}> = ({
  label,
  summary,
  grid,
  defaultOpen,
  style,
  summaryStyle,
  bodyStyle,
  children,
}) => (
  <details
    open={defaultOpen}
    data-grid={grid}
    data-print="none"
    {...stylex.props(tile.framed, disclosure.box, style)}
  >
    <summary
      data-grid="disclosure__summary"
      {...stylex.props(
        disclosure.toggle,
        disclosure.summary,
        stylex.defaultMarker(),
      )}
    >
      <span
        data-grid="meta"
        {...stylex.props(text.metaPlain, disclosure.label, summaryStyle)}
      >
        {summary}
      </span>
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        {...stylex.props(styles.chevron)}
        aria-hidden="true"
      >
        <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </summary>
    <nav
      aria-label={label}
      {...stylex.props(ruled.top, disclosure.body, bodyStyle)}
    >
      {children}
    </nav>
  </details>
);
