import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

// The width of one postcard.
const TINY = "@container (width <= 16rem)";
const SMALL = "@container (width <= 24rem)";
const SMALL_ONLY = "@container (16rem < width <= 24rem)";

const cardPadding = "clamp(12px, 2vi, 16px)";

// The writing line of a fillable field, 2px below the text baseline.
const lineIdle = `0 2px 0 ${colors["--surface-elevated"]}, 0 3px 0 ${colors["--ink-muted"]}`;
const lineHover = `0 2px 0 ${colors["--surface-elevated"]}, 0 3px 0 ${colors["--ink"]}`;
const lineFocus = `0 2px 0 ${colors["--surface-elevated"]}, 0 4px 0 ${colors["--accent"]}`;

/** The place of an amount in a row. A very narrow card moves it to a second line. */
const amount = {
  gridColumn: {
    default: null,
    [TINY]: "3",
  },
  gridRow: {
    default: null,
    [TINY]: "2",
  },
  alignSelf: "end",
} as const;

export const styles = stylex.create({
  root: {
    marginBlockEnd: sizes["--v-1"],
    height: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: sizes["--bl-snap"],
      },
    },
  },
  heading: {
    minWidth: 0,
  },
  grid: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (width >= 60em)": "repeat(2, minmax(0, 1fr))",
    },
  },
  // A postcard and its footnote. Side by side, both columns share the same two rows.
  column: {
    display: {
      default: "flex",
      "@media (width >= 60em)": "grid",
    },
    flexDirection: "column",
    minWidth: 0,
    gridTemplateRows: {
      default: null,
      "@media (width >= 60em)": "subgrid",
    },
    gridRow: {
      default: null,
      "@media (width >= 60em)": "span 2",
    },
    rowGap: {
      default: null,
      "@media (width >= 60em)": 0,
    },
  },
  card: {
    alignSelf: {
      default: null,
      "@media (width >= 60em)": "start",
    },
    paddingInline: cardPadding,
  },

  // --pc-col is the width of the amounts. A narrow card trims it, so the labels
  // keep clean air before the sign. A very narrow one (16rem, for example with an
  // enlarged root font) puts the sign and the amount under the label, so Czech
  // words never break. Every line stays on the 1rlh grid.
  rows: {
    "--pc-col": {
      default: "7.6rem",
      [SMALL]: "7.125rem",
    },
  },
  row: {
    display: "grid",
    gridTemplateColumns: {
      default:
        "1.2rem minmax(0, 1fr) 0.75rem minmax(var(--pc-col), max-content)",
      [TINY]: "1.2rem 0.75rem minmax(0, 1fr)",
    },
    alignItems: "start",
    columnGap: "0.25rem",
    lineHeight: sizes["--v-1"],
  },
  rowGapTop: {
    marginBlockStart: sizes["--v-1"],
  },
  cell: {
    display: "block",
    lineHeight: sizes["--v-1"],
    textBox: "trim-both cap alphabetic",
    paddingBlockStart: sizes["--bl-lock"],
    height: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: sizes["--bl-snap"],
      },
    },
  },
  number: {
    gridColumn: {
      default: null,
      [TINY]: "1",
    },
    gridRow: {
      default: null,
      [TINY]: "1",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
  label: {
    gridColumn: {
      default: null,
      [TINY]: "2 / -1",
    },
    gridRow: {
      default: null,
      [TINY]: "1",
    },
    minWidth: 0,
    paddingInlineEnd: {
      default: "0.375rem",
      [SMALL_ONLY]: "0.25rem",
      [TINY]: 0,
    },
  },
  labelTotal: {
    fontWeight: 700,
  },
  sign: {
    gridColumn: {
      default: null,
      [TINY]: "2",
    },
    gridRow: {
      default: null,
      [TINY]: "2",
    },
    alignSelf: "end",
    textAlign: "center",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    color: colors["--ink-muted"],
  },
  value: {
    ...amount,
    width: "100%",
    paddingInline: {
      default: "0.35rem",
      [SMALL]: "0.2rem",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    fontWeight: 600,
    textAlign: "right",
    color: colors["--ink"],
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  valueTotal: {
    fontSize: {
      default: fonts["--ds-step-0"],
      [SMALL]: fonts["--ds-step--1"],
    },
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  // Accounting double underline under a final total, without any layout height.
  valueDouble: {
    position: "relative",
    "::after": {
      content: '""',
      position: "absolute",
      insetInline: 0,
      top: "calc(100% + 2px)",
      height: "4px",
      borderBlockWidth: "1px",
      borderBlockStyle: "solid",
      borderBlockColor: {
        default: colors["--ink"],
        [media.forcedColors]: "CanvasText",
      },
      pointerEvents: "none",
    },
  },
  muted: {
    color: colors["--ink-muted"],
  },
  accent: {
    color: colors["--accent"],
  },
  positive: {
    color: colors["--pos"],
  },
  inactive: {
    color: colors["--ink-faint"],
    fontWeight: 400,
  },

  // A field of a paper form: no fill or box, only a writing line, and a hit area of 1rlh.
  input: {
    scrollMarginTop: "var(--calc-dock-h)",
    ...amount,
    display: "block",
    width: {
      default: "var(--pc-col)",
      [TINY]: "100%",
    },
    minWidth: 0,
    height: sizes["--v-1"],
    marginBlock: 0,
    // Text in an <input> cannot be trimmed. This pushes the digits down to the
    // baseline that they share with the label and the computed amounts.
    paddingBlockStart: {
      default: 0,
      [supports.textBoxTrim]: "calc(1rlh - 0.75em)",
      [media.print]: {
        [supports.textBoxTrim]: "calc(1rlh - 0.75em - 3px)",
      },
      [media.screenForcedColors]: {
        [supports.textBoxTrim]: "calc(1rlh - 0.75em - 5px)",
      },
    },
    paddingBlockEnd: {
      default: 0,
      [media.printOrForcedColors]: "3px",
    },
    paddingInline: {
      default: "0.35rem",
      [SMALL]: "0.2rem",
    },
    borderWidth: 0,
    borderBottomWidth: {
      default: 0,
      [media.print]: "1px",
      [media.screenForcedColors]: "2px",
    },
    borderBottomStyle: "solid",
    borderBottomColor: {
      default: null,
      [media.print]: colors["--ink"],
      [media.screenForcedColors]: "CanvasText",
    },
    borderRadius: 0,
    background: "transparent",
    boxShadow: {
      default: null,
      [media.screen]: {
        default: lineIdle,
        ":focus": lineFocus,
        ":active": lineFocus,
        [media.hover]: {
          ":hover": lineHover,
          ":focus": lineFocus,
          ":active": lineFocus,
        },
      },
    },
    transition: "box-shadow 150ms ease",
    outline: {
      default: null,
      ":focus": "2px solid transparent",
      [media.forcedColors]: {
        ":focus-visible": "2px solid Highlight",
      },
    },
    outlineOffset: {
      default: null,
      [media.forcedColors]: {
        ":focus-visible": 0,
      },
    },
    color: colors["--ink"],
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 700,
    lineHeight: 1,
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },

  // Sits on the same writing line as the inputs.
  stepper: {
    ...amount,
    position: {
      default: null,
      [media.printOrForcedColors]: "relative",
    },
    display: "grid",
    gridTemplateColumns: {
      default: "2rem minmax(0, 1fr) 2rem",
      [media.print]: "minmax(0, 1fr)",
    },
    alignItems: "start",
    width: {
      default: "var(--pc-col)",
      [TINY]: "100%",
    },
    height: sizes["--v-1"],
    boxShadow: {
      default: null,
      [media.screen]: {
        default: lineIdle,
        ":has(:focus-visible)": lineFocus,
        [media.hover]: {
          ":hover": {
            default: lineHover,
            ":has(:focus-visible)": lineFocus,
          },
        },
      },
    },
    "::after": {
      content: {
        default: null,
        [media.printOrForcedColors]: '""',
      },
      position: "absolute",
      insetInline: 0,
      top: {
        default: "calc(100% + 1px)",
        [media.print]: "calc(100% + 2px)",
      },
      borderTopWidth: { default: "2px", [media.print]: "1px" },
      borderTopStyle: "solid",
      borderTopColor: {
        default: "CanvasText",
        [media.print]: colors["--ink"],
        [media.forcedColors]: {
          ":has(:focus-visible)": "Highlight",
        },
      },
      pointerEvents: "none",
    },
  },
  stepButton: {
    scrollMarginTop: "var(--calc-dock-h)",
    display: {
      default: "block",
      [media.print]: "none",
    },
    width: "100%",
    height: sizes["--v-1"],
    padding: 0,
    paddingBlockStart: sizes["--bl-lock"],
    borderWidth: 0,
    background: "transparent",
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
      [media.forcedColors]: {
        ":focus-visible": 0,
      },
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step-0"],
    fontWeight: 600,
    lineHeight: sizes["--v-1"],
    textAlign: "center",
    textBox: "trim-both cap alphabetic",
  },
  stepButtonOn: {
    backgroundColor: {
      default: null,
      ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
    },
    color: {
      default: colors["--ink-muted"],
      ":focus-visible": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--ink"],
      },
    },
    transition: "background-color 150ms ease, color 150ms ease",
    cursor: "pointer",
  },
  stepButtonOff: {
    color: {
      default: colors["--ink-muted"],
      ":focus-visible": colors["--accent"],
      [media.forcedColors]: "GrayText",
    },
    cursor: "not-allowed",
    opacity: {
      default: "0.28",
      ":focus-visible": "1",
      [media.forcedColors]: "1",
    },
  },
  stepValue: {
    paddingInline: {
      default: null,
      [media.print]: "0.35rem",
    },
    textAlign: {
      default: "center",
      [media.print]: "right",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 700,
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
  },

  footnote: {
    alignSelf: {
      default: null,
      "@media (width >= 60em)": "start",
    },
    marginBlockStart: {
      default: null,
      [supports.noTextBoxTrim]: "0.5rlh",
    },
    paddingBlockStart: sizes["--bl-lock"],
    paddingInline: cardPadding,
    height: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: sizes["--bl-snap"],
      },
    },
    fontSize: fonts["--ds-step--1"],
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.4",
      },
    },
    color: colors["--ink-muted"],
    textBox: "trim-both cap alphabetic",
    textWrap: "pretty",
  },
  after: {
    marginBlockStart: sizes["--v-1"],
  },
  punchline: {
    maxWidth: sizes["--ds-measure"],
  },
});
