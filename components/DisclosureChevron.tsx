import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { colors, media } from "@/styles/tokens.stylex";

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

/** Goes into a `<summary>` that carries `stylex.defaultMarker()`. */
export const DisclosureChevron: FC = () => (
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
);
