import * as stylex from "@stylexjs/stylex";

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
  // On top of `link.base`: keeps the metadata underline quiet until hovered.
  link: {
    textDecorationColor: "currentColor",
  },
});
