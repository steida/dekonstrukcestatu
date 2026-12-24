import * as stylex from "@stylexjs/stylex";
import { colors, media } from "@/styles/tokens.stylex";

/** Parts of a metadata line (`text.meta`). */
export const meta = stylex.create({
  // The visual "/" or "·" carries the spacing: glued to the segment before (no-break
  // space), breakable after (space). A wrapped line starts flush and never with "/".
  separator: {
    "::before": { content: '"\\00a0"' },
    "::after": { content: '" "' },
  },
  // The comma before each "/" is for screen readers only; keep it out of copied text.
  spokenComma: {
    userSelect: "none",
  },
  link: {
    color: {
      default: "inherit",
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    textDecoration: "underline",
    textDecorationColor: {
      default: colors["--border-strong"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    textUnderlineOffset: "3px",
    transition: "color 150ms ease, text-decoration-color 150ms ease",
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
});
