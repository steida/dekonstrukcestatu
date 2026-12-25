import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { DisclosureChevron } from "./DisclosureChevron";
import { disclosure } from "@/styles/disclosure";
import { ruled } from "@/styles/layout";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import type { Styles } from "@/styles/types";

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
      <DisclosureChevron />
    </summary>
    <nav
      aria-label={label}
      {...stylex.props(ruled.top, disclosure.body, bodyStyle)}
    >
      {children}
    </nav>
  </details>
);
