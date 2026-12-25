import * as stylex from "@stylexjs/stylex";
import { colors, media, rules, sizes } from "@/styles/tokens.stylex";

// Rules are shadows, which take no layout height. Forced colors and some print engines drop
// shadows, so there they turn into borders.
const topBorder = {
  borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderTopStyle: "solid",
} as const;
const bottomBorder = {
  borderBottomWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderBottomStyle: "solid",
} as const;

const top = {
  ...topBorder,
  borderTopColor: colors["--border"],
  boxShadow: {
    default: rules["--rule-top"],
    [media.printOrForcedColors]: "none",
  },
} as const;
const topMed = {
  ...topBorder,
  borderTopColor: colors["--border-strong"],
  boxShadow: {
    default: rules["--rule-top-med"],
    [media.printOrForcedColors]: "none",
  },
} as const;
const topStrong = {
  borderTopWidth: { default: 0, [media.printOrForcedColors]: "2px" },
  borderTopStyle: "solid",
  borderTopColor: colors["--rule-strong"],
  boxShadow: {
    default: rules["--rule-top-strong"],
    [media.printOrForcedColors]: "none",
  },
} as const;
const underMed = {
  ...bottomBorder,
  borderBottomColor: colors["--border-strong"],
  boxShadow: {
    default: rules["--rule-under-med"],
    [media.printOrForcedColors]: "none",
  },
} as const;
const underStrong = {
  borderBottomWidth: { default: 0, [media.printOrForcedColors]: "2px" },
  borderBottomStyle: "solid",
  borderBottomColor: colors["--rule-strong"],
  boxShadow: {
    default: rules["--rule-under-strong"],
    [media.printOrForcedColors]: "none",
  },
} as const;

/**
 * Rules along an edge of a block. `top` and `bottom` are drawn inside it, `under` right
 * below it, on the grid row of the next line.
 */
export const ruled = stylex.create({
  top,
  topMed,
  topStrong,
  under: {
    ...bottomBorder,
    borderBottomColor: colors["--border"],
    boxShadow: {
      default: rules["--rule-under"],
      [media.printOrForcedColors]: "none",
    },
  },
  underMed,
  underStrong,
  bottom: {
    ...bottomBorder,
    borderBottomColor: colors["--border"],
    boxShadow: {
      default: rules["--rule-bottom"],
      [media.printOrForcedColors]: "none",
    },
  },
  bottomMed: {
    ...bottomBorder,
    borderBottomColor: colors["--border-strong"],
    boxShadow: {
      default: rules["--rule-bottom-med"],
      [media.printOrForcedColors]: "none",
    },
  },
});

/** Page frames, sections and rows. */
export const layout = stylex.create({
  container: {
    width: "100%",
    maxWidth: sizes["--ds-container"],
    marginInline: "auto",
    paddingInline: sizes["--ds-pad-x"],
  },
  page: {
    width: "100%",
    maxWidth: sizes["--ds-container"],
    marginInline: "auto",
    paddingInlineEnd: sizes["--ds-pad-x"],
    paddingInlineStart: sizes["--ds-pad-x"],
    paddingBlockStart: {
      default: sizes["--v-1"],
      [media.print]: "0 !important",
    },
    paddingBlockEnd: {
      default: sizes["--v-2"],
      [media.print]: "0 !important",
    },
  },
  narrow: {
    width: "100%",
    maxWidth: {
      default: "54rem",
      [media.print]: "100% !important",
    },
    marginInline: "auto",
  },
  // An image that fills its frame.
  fillImage: {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  narrowLeft: {
    marginInline: 0,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: {
      default: "repeat(4, minmax(0, 1fr))",
      [media.md]: "repeat(12, minmax(0, 1fr))",
    },
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
  },
  section: {
    paddingBlock: sizes["--v-2"],
    paddingBlockEnd: {
      default: null,
      ":last-child": 0,
    },
  },
  sectionCompact: {
    marginBlockEnd: sizes["--v-2"],
  },
  sectionStrong: {
    ...topStrong,
    paddingBlock: `${sizes["--v-2"]} 0`,
  },
  groupHead: {
    ...underMed,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: "1rem",
    rowGap: 0,
    paddingBlockEnd: "0.5rlh",
    marginBlockEnd: "0.5rlh",
  },
  sectionAnchor: {
    scrollMarginTop: sizes["--v-2"],
  },
  pageHead: {
    ...underStrong,
    paddingBlockEnd: sizes["--v-1"],
    marginBlockEnd: sizes["--v-2"],
  },
  // The first item of the list below brings its own 1rlh.
  pageHeadBeforeList: {
    marginBlockEnd: sizes["--v-1"],
  },
  pageHeadRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: sizes["--v-1"],
  },
  subblock: {
    marginBlockStart: sizes["--v-1"],
  },
  continuation: {
    ...topMed,
    marginBlockStart: sizes["--v-2"],
    paddingBlockStart: sizes["--v-1"],
  },
  // An empty <span> that only marks where a link jumps to.
  anchorSpan: {
    position: "absolute",
    width: 0,
    height: 0,
    pointerEvents: "none",
  },
});
