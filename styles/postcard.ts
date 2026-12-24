import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

// The width of one postcard.
const TINY = "@container (width <= 16rem)";

/** The two postcards, as an example (TwoPostcards) and as a calculator (InteractivePostcards). */
export const postcard = stylex.create({
  grid: {
    display: "grid",
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
  },
  card: {
    "--postcard-edge": colors["--accent"],
    containerType: "inline-size",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    paddingBlock: {
      default: `0 ${sizes["--v-1"]}`,
      [supports.noTextBoxTrim]: "0.5rlh",
    },
    paddingInline: "1.25rem",
    background: colors["--surface-elevated"],
    boxShadow: {
      default: `inset 4px 0 0 var(--postcard-edge), inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: {
      default: colors["--border"],
      [media.print]: "#000000",
    },
    borderLeftWidth: { default: 0, [media.printOrForcedColors]: "4px" },
    borderLeftStyle: "solid",
    borderLeftColor: "var(--postcard-edge)",
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
  },
  cardBiz: {
    "--postcard-edge": colors["--ink"],
  },
  // The eyebrow spans the full card width above title + stamp, so
  // "POHLEDNICE 02 · FIRMY A OSVČ" stays on one line and rows 1–4 align
  // horizontally across both postcards.
  top: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr) auto",
      [TINY]: "minmax(0, 1fr)",
    },
    alignItems: "start",
    columnGap: "0.5rem",
    rowGap: 0,
    paddingBlockEnd: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
  },
  topText: {
    display: "contents",
  },
  eyebrow: {
    gridColumn: "1 / -1",
    gridRow: "1",
  },
  title: {
    gridColumn: "1",
    gridRow: "2",
    minWidth: 0,
  },
  stamp: {
    gridColumn: {
      default: "2",
      [TINY]: "1",
    },
    gridRow: {
      default: "2",
      [TINY]: "3",
    },
    justifySelf: "end",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    marginBlock: {
      default: "0.25rlh -0.75rlh",
      [TINY]: "0.5rlh 0",
    },
    height: "1.5rlh",
    paddingInline: "0.5rem",
    outline: `1px dashed ${colors["--border-strong"]}`,
    outlineOffset: "-1px",
    textAlign: "right",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.25,
    textTransform: "uppercase",
    color: colors["--ink-faint"],
  },
  rows: {
    fontSize: fonts["--ds-step--1"],
    color: colors["--ink"],
  },
});
