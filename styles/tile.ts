import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

/** An inset shadow, because a border would take layout height. */
const framed = {
  borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderStyle: "solid",
  borderColor: colors["--border"],
  boxShadow: {
    default: `var(--box-edge, 0 0 0 0 transparent), inset 0 0 0 1px var(--box-border, ${colors["--border"]})`,
    [media.printOrForcedColors]: "none",
  },
} as const;

/**
 * Trimmed text leaves 1rlh - 1cap above its caps and nothing below its baseline, hence the
 * padding of 0 on top and 1rlh below.
 */
const padded = {
  paddingBlockStart: { default: 0, [supports.noTextBoxTrim]: "0.5rlh" },
  paddingBlockEnd: { default: sizes["--v-1"], [supports.noTextBoxTrim]: "0.5rlh" },
} as const;

const box = {
  ...framed,
  ...padded,
  paddingInline: "1.25rem",
  background: colors["--surface-elevated"],
  breakInside: { default: null, [media.print]: "avoid" },
  pageBreakInside: { default: null, [media.print]: "avoid" },
} as const;

/** A wide box: its parts stack on phones and stand side by side once there is room. */
const wideBox = {
  ...box,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: sizes["--v-1"],
  paddingInline: sizes["--ds-card-pad"],
} as const;

/** Boxes, navigation tiles and callouts. */
export const tile = stylex.create({
  framed,
  padded,
  box,
  wideBox,
  base: {
    ...box,
    display: "block",
    height: "100%",
    textDecoration: "none",
    transition: "box-shadow 150ms ease, background-color 150ms ease",
    "--box-border": {
      default: null,
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    backgroundColor: {
      default: null,
      ":active": colors["--surface"],
    },
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
  solo: {
    paddingBlock: "0.5rlh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  title: {
    textWrap: "balance",
    fontSize: fonts["--ds-step--1"],
    fontWeight: 600,
    color: colors["--ink"],
    transition: "color 150ms ease",
  },
  // Needs stylex.defaultMarker() on the tile.
  titleInLink: {
    color: {
      default: colors["--ink"],
      [stylex.when.ancestor(":active")]: colors["--accent"],
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: colors["--accent"],
        [stylex.when.ancestor(":active")]: colors["--accent"],
      },
    },
    transitionDuration: {
      default: null,
      [stylex.when.ancestor(":active")]: "0s",
    },
  },
  // Alone in a tile the title is a label, not running text: shifted so that its x-height
  // sits in the middle between the edges.
  titleSolo: {
    position: {
      default: null,
      [supports.textBoxTrim]: "relative",
    },
    insetBlockStart: {
      default: null,
      [supports.textBoxTrim]: "calc((1ex - 1rlh) / 2)",
    },
  },
  code: {
    marginInlineEnd: "0.5rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1,
    fontWeight: 600,
    color: colors["--accent"],
    fontVariantNumeric: "tabular-nums",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
  grid2: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.sm]: "repeat(2, minmax(0, 1fr))",
    },
  },
  callout: {
    ...box,
    marginBlock: sizes["--v-1"],
    background: `color-mix(in srgb, ${colors["--surface"]} 70%, transparent)`,
    "--box-edge": `inset 2px 0 0 ${colors["--accent"]}`,
    borderLeftWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderLeftColor: colors["--accent"],
  },
  calloutParagraph: {
    marginBlockStart: {
      default: null,
      ":not(:first-child)": sizes["--v-1"],
    },
  },
  cta: {
    ...wideBox,
    flexDirection: {
      default: "column",
      [media.md]: "row",
    },
    alignItems: {
      default: null,
      [media.md]: "center",
    },
    "--box-edge": `inset 4px 0 0 ${colors["--accent"]}`,
    borderLeftWidth: { default: 0, [media.printOrForcedColors]: "4px" },
    borderLeftColor: colors["--accent"],
  },
  ctaCopy: {
    maxWidth: "66ch",
  },
});
