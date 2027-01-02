import * as stylex from "@stylexjs/stylex";
import { media, sizes, supports } from "@/styles/tokens.stylex";

/** A heading with something at the other end of the row. */
const headRow = {
  display: "flex",
  flexWrap: "wrap",
  // On screen, baselines of two text sizes could make the row a pixel taller.
  // Print does not trim headings, so only baselines line them up.
  alignItems: {
    default: "baseline",
    [media.screen]: {
      [supports.textBoxTrim]: "flex-start",
    },
  },
  justifyContent: "space-between",
  rowGap: 0,
  marginBlockEnd: sizes["--v-1"],
  height: {
    default: null,
    [media.screen]: {
      [supports.calcSize]: sizes["--bl-snap"],
    },
  },
} as const;

/** Section heads shared by the calculator and the interactive postcards. */
export const calcSection = stylex.create({
  block: {
    marginBlockEnd: {
      default: sizes["--v-2"],
      ":last-child": 0,
    },
  },
  blockHead: {
    ...headRow,
    columnGap: sizes["--ds-gutter"],
  },
  intro: {
    maxWidth: sizes["--ds-measure"],
    marginBlock: sizes["--v-1"],
  },
  implHead: {
    ...headRow,
    columnGap: "1rem",
    paddingBlockStart: sizes["--v-1"],
  },
  // For links, controls and anchors that scroll under the sticky panel, so that
  // focus and fragment links do not end up behind it (WCAG 2.2, 2.4.11).
  belowDock: {
    scrollMarginTop: "var(--calc-dock-h)",
  },
  // Form fields carry a 1–2rlh label directly above them; add 1rlh so both the
  // label and control land clear below the sticky panel on Shift+Tab.
  fieldBelowDock: {
    scrollMarginTop: `calc(var(--calc-dock-h) + ${sizes["--v-1"]})`,
  },
});
