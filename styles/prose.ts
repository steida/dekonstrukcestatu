import * as stylex from "@stylexjs/stylex";
import { headingMarker } from "./prose.stylex";
import { colors, fonts, media, rules, sizes, supports } from "@/styles/tokens.stylex";

const SCREEN_COLORS_BELOW_MD = "@media screen and (forced-colors: none) and (width < 48em)";
const SCREEN_BELOW_MD = "@media screen and (width < 48em)";
const NO_HOVER = "@media (hover: none)";
const MD_WITH_MOUSE = "@media (hover: hover) and (width >= 48em)";

/** Puts the text on the 1rlh grid, like `text.bl`. */
const baseline = {
  height: {
    default: null,
    [supports.textBoxTrim]: sizes["--bl-snap"],
  },
  textBox: "trim-both cap alphabetic",
  paddingBlockStart: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
} as const;

const heading = {
  ...baseline,
  position: "relative",
  maxWidth: sizes["--ds-measure"],
  marginBlockStart: sizes["--v-1"],
  marginBlockEnd: sizes["--v-1"],
  textWrap: "balance",
} as const;

const footnoteFlash = stylex.keyframes({
  "0%, 50%": { backgroundColor: `color-mix(in srgb, ${colors["--accent"]} 18%, transparent)` },
  "100%": { backgroundColor: "transparent" },
});

/** A formula or a listing that scrolls sideways. A classic scrollbar gets a line of its own. */
const scrollBox = {
  maxWidth: "100%",
  height: {
    default: null,
    [media.screenColors]: {
      [supports.calcSize]: sizes["--bl-snap"],
    },
  },
  marginBlockStart: sizes["--v-1"],
  marginBlockEnd: sizes["--v-1"],
  overflowX: {
    default: "auto",
    [media.print]: "visible",
  },
} as const;

/**
 * Long-form text. `root` goes on the wrapper and sets the font size, line height and
 * color, the rest goes on the elements inside. Markdown gets them from
 * `rehypeProseStyles`, which also picks the variants that depend on the neighbors.
 */
export const prose = stylex.create({
  root: {
    maxWidth: {
      default: null,
      [media.print]: "100%",
    },
    fontSize: fonts["--ds-step-0"],
    lineHeight: sizes["--v-1"],
    color: colors["--ink"],
    overflowWrap: "break-word",
  },

  p: {
    ...baseline,
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    textWrap: "pretty",
  },
  // 1rlh above the rule, 2rlh from the rule to the heading, 1rlh to the text:
  // the heading belongs to its text, the rule closes the previous section.
  h2: {
    ...heading,
    "--bl-pad": sizes["--v-2"],
    fontSize: fonts["--ds-step-2"],
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  h2First: {
    "--bl-pad": null,
    marginBlockStart: 0,
    boxShadow: null,
    borderTopWidth: null,
    borderTopStyle: null,
    borderTopColor: null,
  },
  h3: {
    ...heading,
    marginBlockStart: sizes["--v-2"],
    fontSize: fonts["--ds-step-1"],
    fontWeight: 650,
    letterSpacing: "-0.015em",
  },
  // Also for h5.
  h4: {
    ...heading,
    fontSize: fonts["--ds-step-0"],
    fontWeight: 650,
  },

  // The space around an element, on top of its own margins.
  first: { marginBlockStart: 0 },
  last: { marginBlockEnd: 0 },
  lineBefore: { marginBlockStart: sizes["--v-1"] },
  // A trimmed quote box ends with 1rlh of padding, which already is the empty line after it.
  afterQuote: {
    marginBlockStart: {
      default: sizes["--v-1"],
      [supports.textBoxTrim]: 0,
    },
  },
  // The same after a quote that ends a list or its item. Print and forced colors draw a
  // symmetric box with no such line, so they keep the margin.
  afterListedQuote: {
    marginBlockStart: {
      default: sizes["--v-1"],
      [media.screenColors]: {
        [supports.textBoxTrim]: 0,
      },
    },
  },
  endsWithQuote: {
    marginBlockEnd: {
      default: sizes["--v-1"],
      [media.screenColors]: {
        [supports.textBoxTrim]: 0,
      },
    },
  },
  lastOnPaper: {
    marginBlockEnd: {
      default: sizes["--v-1"],
      [media.print]: 0,
    },
  },
  // Essays center their reading measure on the shared axis with wide diagrams.
  centered: {
    maxWidth: sizes["--ds-measure"],
    marginInline: "auto",
  },
  // Keeps an item's label with the sublist or quote it introduces.
  keepWithNext: {
    breakAfter: {
      default: null,
      [media.print]: "avoid",
    },
  },

  strong: { fontWeight: 650 },

  // On top of `link.base`.
  link: { overflowWrap: "anywhere" },
  linkInHeading: {
    color: {
      default: "inherit",
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    fontWeight: "inherit",
    textDecoration: "none",
  },
  anchor: {
    display: {
      default: null,
      [media.print]: "none",
      "@media screen and (hover: none)": "inline-flex",
    },
    alignItems: {
      default: null,
      [NO_HOVER]: "center",
    },
    justifyContent: {
      default: null,
      [NO_HOVER]: "center",
    },
    minWidth: {
      default: null,
      [NO_HOVER]: "1.5rem",
    },
    minHeight: {
      default: null,
      [NO_HOVER]: "1.5rem",
    },
    verticalAlign: {
      default: null,
      [NO_HOVER]: "top",
    },
    // With a mouse the "#" stays out of the inline flow, so an invisible link never
    // pushes the last word of a heading onto a new line, and its baseline is pinned to
    // the last line of the heading.
    position: {
      default: null,
      [MD_WITH_MOUSE]: "absolute",
    },
    bottom: {
      default: null,
      [MD_WITH_MOUSE]: 0,
    },
    // In the flow the smaller mono glyph must not grow the line of the heading.
    lineHeight: {
      default: 0,
      [MD_WITH_MOUSE]: {
        default: sizes["--v-1"],
        [supports.textBoxTrim]: "1",
      },
    },
    textBox: {
      default: null,
      [MD_WITH_MOUSE]: {
        [supports.textBoxTrim]: "trim-both cap alphabetic",
      },
    },
    marginInlineStart: "0.45rem",
    fontFamily: fonts["--font-mono"],
    fontSize: "0.8em",
    fontWeight: 400,
    textDecoration: "none",
    color: {
      default: colors["--ink-faint"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    backgroundColor: null,
    opacity: {
      default: 0,
      ":active": "1",
      [NO_HOVER]: "1",
      [media.hover]: {
        [stylex.when.ancestor(":hover", headingMarker)]: "1",
        ":active": "1",
      },
    },
    transition: "opacity 150ms ease, color 150ms ease",
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
  // The last word of a heading with its "#", which must never wrap onto its own line.
  headingTail: {
    whiteSpace: {
      default: null,
      "@media (width >= 20em)": "nowrap",
    },
    overflowWrap: {
      default: "anywhere",
      "@media (width >= 20em)": "normal",
    },
  },
  // Zero line height keeps the glyph inside the 1rlh line, the padding widens the tap area.
  footnoteRef: {
    paddingBlock: "0.15em",
    paddingInline: "0.15em",
    marginInline: "-0.15em",
    lineHeight: 0,
    whiteSpace: "nowrap",
    overflowWrap: "normal",
    scrollMarginTop: sizes["--v-1"],
    textDecoration: {
      default: "none",
      ":active": "underline",
      [media.hover]: {
        ":hover": "underline",
        ":active": "underline",
      },
      [media.print]: "none !important",
    },
    textDecorationThickness: {
      default: null,
      ":active": "2px",
    },
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
      [media.print]: "transparent !important",
    },
    animationName: {
      default: null,
      ":target": footnoteFlash,
    },
    animationDuration: "5s",
    animationTimingFunction: "ease-out",
    animationFillMode: "forwards",
    outline: {
      default: null,
      [media.forcedColors]: {
        ":target": "1px solid Highlight",
      },
    },
  },
  footnote: {
    position: "relative",
    scrollMarginTop: sizes["--v-1"],
    "::before": {
      content: {
        default: null,
        [media.screen]: {
          ":target": '""',
        },
      },
      position: "absolute",
      inset: {
        default: "0.25em auto 0.25em -0.625rem",
        [supports.textBoxTrim]: `${sizes["--bl-lock"]} auto 0 -0.625rem`,
      },
      width: "2px",
      background: {
        default: colors["--accent"],
        [media.forcedColors]: "Highlight",
      },
    },
  },
  footnoteBack: {
    paddingBlock: "0.15em",
    paddingInline: "0.25em",
    marginInline: "-0.15em",
    lineHeight: 0,
    whiteSpace: "nowrap",
    overflowWrap: "normal",
    color: {
      default: colors["--ink-muted"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    textDecoration: "none",
  },

  quote: {
    position: "relative",
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: {
      default: sizes["--v-1"],
      [media.screenColors]: {
        [supports.textBoxTrim]: 0,
      },
    },
    // Optically equal padding, 1rlh - 1cap, above and below the text.
    paddingBlockStart: {
      default: sizes["--v-1"],
      [supports.textBoxTrim]: {
        default: 0,
        [media.printOrForcedColors]: sizes["--v-1"],
      },
    },
    paddingBlockEnd: sizes["--v-1"],
    paddingInlineStart: {
      default: "1.25rem",
      [supports.textBoxTrim]: {
        default: "calc(1.25rem + 2px)",
        [media.printOrForcedColors]: "1.25rem",
      },
    },
    paddingInlineEnd: "1.25rem",
    borderLeftWidth: {
      default: "2px",
      [supports.textBoxTrim]: { default: 0, [media.printOrForcedColors]: "2px" },
    },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--accent"],
    background: {
      default: colors["--surface"],
      [supports.textBoxTrim]: {
        default: `linear-gradient(to bottom, ${colors["--surface"]} 0 calc(100% - 1cap), transparent calc(100% - 1cap))`,
        [media.printOrForcedColors]: colors["--surface"],
      },
    },
    "::before": {
      content: {
        default: null,
        [media.screenColors]: {
          [supports.textBoxTrim]: '""',
        },
      },
      position: "absolute",
      inset: "0 auto 1cap 0",
      width: "2px",
      background: colors["--accent"],
    },
  },
  // On top of `quote`. In an essay a quotation is a pull quote: larger and with no box.
  pullQuote: {
    marginBlockEnd: sizes["--v-1"],
    paddingBlockStart: 0,
    paddingBlockEnd: 0,
    paddingInlineStart: "1.25rem",
    paddingInlineEnd: 0,
    background: null,
    fontSize: fonts["--ds-step-1"],
    "::before": {
      // From the cap height of the first line to the last baseline.
      inset: "calc(1rlh - 1cap) auto 0 0",
    },
  },

  ul: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    paddingInlineStart: "1.5rem",
    listStyleType: "square",
  },
  ol: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    paddingInlineStart: "1.5rem",
    listStyleType: "decimal",
  },
  li: {
    ...baseline,
    textWrap: "pretty",
  },
  // An item with paragraphs, sublists or quotes: they sit on the grid themselves.
  liBlocks: {
    textBox: null,
    paddingBlockStart: null,
  },
  ulItem: {
    "::marker": { color: colors["--accent"] },
  },
  olItem: {
    "::marker": {
      color: colors["--ink-muted"],
      fontVariantNumeric: "tabular-nums",
    },
  },

  hr: {
    height: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    borderWidth: 0,
    background: `linear-gradient(to bottom, transparent calc(50% - 0.5px), ${colors["--border-strong"]} calc(50% - 0.5px), ${colors["--border-strong"]} calc(50% + 0.5px), transparent calc(50% + 0.5px))`,
  },
  // Every h2 has its own rule.
  hrBeforeH2: { display: "none" },

  code: {
    padding: "0.1em 0.35em",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border"],
    background: colors["--surface"],
    // A chip that must wrap keeps its border and padding on both pieces.
    boxDecorationBreak: "clone",
    fontFamily: fonts["--font-mono"],
    fontSize: "0.85em",
    lineHeight: 1,
    fontWeight: 500,
    fontVariantNumeric: "tabular-nums",
    overflowWrap: "anywhere",
  },
  codeInLink: { color: colors["--ink"] },
  codeInQuote: { background: colors["--surface-elevated"] },
  codeNowrap: {
    whiteSpace: "nowrap",
    overflowWrap: "normal",
  },
  codeNowrapMd: {
    whiteSpace: {
      default: null,
      "@media (width >= 24em)": "nowrap",
    },
    overflowWrap: {
      default: "anywhere",
      "@media (width >= 24em)": "normal",
    },
  },
  codeNowrapLg: {
    whiteSpace: {
      default: null,
      [media.sm]: "nowrap",
    },
    overflowWrap: {
      default: "anywhere",
      [media.sm]: "normal",
    },
  },

  // Math (KaTeX).
  math: {
    display: "flex",
    alignItems: "center",
    minHeight: sizes["--v-2"],
    paddingInline: "0.5rem",
    backgroundColor: colors["--bg"],
    ...scrollBox,
    overflowY: {
      default: "hidden",
      [media.print]: "visible",
    },
  },
});

/** Highlighted code blocks. Every line of code sits on the same 1rlh grid as the text. */
export const codeBlock = stylex.create({
  // The 1px padding is a slot for the frame, so that the bar never covers it.
  root: {
    maxWidth: "100%",
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    padding: {
      default: "1px",
      [media.printOrForcedColors]: 0,
    },
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.screenForcedColors]: "CanvasText",
      [media.print]: "#000000",
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border"]}`,
      [media.print]: "none",
    },
    background: `light-dark(${colors["--surface-elevated"]}, ${colors["--surface"]})`,
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
  },
  bar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: `calc(${sizes["--v-1"]} - 1px)`,
    paddingInline: "1.25rem",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: {
      default: colors["--border"],
      [media.screenForcedColors]: "CanvasText",
      [media.print]: "#000000",
    },
    background: `light-dark(${colors["--surface"]}, ${colors["--surface-elevated"]})`,
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: `calc(${sizes["--v-1"]} - 2px)`,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: colors["--ink-muted"],
    userSelect: "none",
  },
  lang: { lineHeight: 1 },
  // The number of lines (--lines, set at build time) gives a fixed height, so a
  // horizontal scrollbar does not add to it.
  pre: {
    height: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: `calc((var(--lines, 1) + 1) * ${sizes["--v-1"]} - 1px)`,
      },
    },
    paddingBlockStart: {
      default: sizes["--v-1"],
      [supports.textBoxTrim]: 0,
    },
    paddingBlockEnd: {
      default: `calc(${sizes["--v-1"]} - 1px)`,
      [media.print]: sizes["--v-1"],
      [media.screen]: {
        [supports.textBoxTrim]: 0,
      },
    },
    paddingInline: "1.25rem",
    overflowX: {
      default: "auto",
      [media.print]: "visible",
    },
    overflowY: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "hidden",
      },
    },
    overscrollBehaviorX: "contain",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    tabSize: 2,
    whiteSpace: {
      default: null,
      [media.print]: "pre-wrap",
    },
    overflowWrap: {
      default: null,
      [media.print]: "anywhere",
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
  },
  // The baseline lock is here, because Chromium does not trim a scroll container.
  code: {
    display: "block",
    minWidth: {
      default: "max-content",
      [media.print]: 0,
    },
    paddingBlockStart: sizes["--bl-lock"],
    textBox: "trim-both cap alphabetic",
    fontFamily: "inherit",
    fontSize: "inherit",
    fontWeight: 400,
    fontVariantNumeric: "tabular-nums",
    overflowWrap: {
      default: "normal",
      [media.print]: "anywhere",
    },
  },
});

/**
 * Tables. The cells take their padding and width from custom properties of the table,
 * its head and its body, which keeps the classes in every cell few.
 */
export const table = stylex.create({
  // A scroller, so a full ring would sit under the table scrolled into its padding: the
  // sides are borders instead, which never move text vertically. The top and bottom are
  // inset rules in a 1px padding slot.
  wrap: {
    paddingBlock: {
      default: "1px",
      [media.printOrForcedColors]: 0,
    },
    ...scrollBox,
    // The rounded height can be 0.5px short, which must not add a vertical scrollbar.
    overflowY: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "hidden",
      },
    },
    borderInlineColor: { default: colors["--border"], [media.print]: "#000000" },
    borderBlockWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderBlockColor: {
      default: null,
      [media.screenForcedColors]: colors["--border"],
      [media.print]: "#000000",
    },
    boxShadow: {
      default: `${rules["--rule-top"]}, ${rules["--rule-bottom"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  root: {
    "--cell-x": {
      default: "0.875rem",
      [media.print]: "0.4rem",
    },
    "--first-cell-min": {
      default: "auto",
      [media.print]: "0",
    },
    width: "100%",
    minWidth: "100%",
    // Cells of a collapsed table cannot have the shadows that fade the text.
    borderCollapse: {
      default: "collapse",
      [media.screenColors]: {
        [supports.scrollTimeline]: "separate",
      },
    },
    borderSpacing: {
      default: null,
      [media.screenColors]: {
        [supports.scrollTimeline]: 0,
      },
    },
    fontSize: {
      default: fonts["--ds-step--1"],
      [media.print]: "8.5pt",
    },
    lineHeight: {
      default: sizes["--v-1"],
      [media.print]: "1.35",
      [SCREEN_COLORS_BELOW_MD]: {
        [supports.calcSize]: "1.45",
      },
    },
    fontVariantNumeric: "tabular-nums",
    // iOS Safari: see `firstCell`.
    willChange: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "transform",
      },
    },
  },
  // Long sentences in the cells: compact at every width.
  rootSentences: {
    lineHeight: {
      default: sizes["--v-1"],
      [media.print]: "1.35",
      [media.screenColors]: {
        [supports.calcSize]: "1.45",
      },
    },
  },
  // Four or more columns scroll on narrow screens, so their cells get a readable width.
  rootWide: {
    "--text-cell-min": {
      default: null,
      [SCREEN_BELOW_MD]: "11rem",
    },
  },
  rootWideSentences: {
    "--text-cell-min": {
      default: null,
      [SCREEN_BELOW_MD]: "14rem",
    },
  },
  rootWideFirst: {
    "--first-cell-min": {
      default: "auto",
      [media.print]: "0",
      [SCREEN_BELOW_MD]: "10.5rem",
    },
  },
  head: {
    "--row-bg": `color-mix(in srgb, ${colors["--surface"]} 88%, ${colors["--surface-elevated"]})`,
    "--cell-min": {
      default: "7rem",
      [media.print]: "0",
    },
    "--cell-y": {
      default: "calc(0.5rlh - 1px)",
      [media.print]: "0.3rem",
      [SCREEN_COLORS_BELOW_MD]: {
        [supports.calcSize]: "0.55em",
      },
    },
    background: `color-mix(in srgb, ${colors["--surface"]} 88%, transparent)`,
  },
  headSentences: {
    "--cell-y": {
      default: "calc(0.5rlh - 1px)",
      [media.print]: "0.3rem",
      [media.screenColors]: {
        [supports.calcSize]: "0.55em",
      },
    },
  },
  body: {
    "--cell-min": {
      default: "6.5rem",
      [media.print]: "0",
    },
    "--cell-y": {
      default: "0",
      [media.print]: "0.3rem",
      [SCREEN_COLORS_BELOW_MD]: {
        [supports.calcSize]: "0.45em",
      },
    },
  },
  bodySentences: {
    "--cell-y": {
      default: "0",
      [media.print]: "0.3rem",
      [media.screenColors]: {
        [supports.calcSize]: "0.45em",
      },
    },
  },

  rowEven: {
    "--row-bg": `color-mix(in srgb, ${colors["--surface"]} 45%, ${colors["--surface-elevated"]})`,
    background: `color-mix(in srgb, ${colors["--surface"]} 45%, transparent)`,
  },

  th: {
    minWidth: "var(--cell-min)",
    padding: "var(--cell-y) var(--cell-x)",
    lineHeight: {
      default: null,
      [SCREEN_COLORS_BELOW_MD]: {
        [supports.calcSize]: "1.35",
      },
    },
    fontWeight: 650,
    textAlign: "left",
    verticalAlign: "bottom",
  },
  thSentences: {
    lineHeight: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "1.35",
      },
    },
  },
  td: {
    minWidth: "var(--cell-min)",
    padding: "var(--cell-y) var(--cell-x)",
    verticalAlign: "top",
  },
  textCell: { minWidth: "var(--text-cell-min, var(--cell-min))" },
  right: { textAlign: "right" },
  center: { textAlign: "center" },
  firstCell: { minWidth: "var(--first-cell-min)" },
});
