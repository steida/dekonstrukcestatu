import * as stylex from "@stylexjs/stylex";
import {
  colors,
  fonts,
  headingMarker,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";

// ---------------------------------------------------------------------------
// Text & SVG typography
// ---------------------------------------------------------------------------

/**
 * Puts the first baseline on the 1rlh grid and rounds the block up to whole rlh: browsers
 * round the trimmed box differently at each pixel density, which adds up on a long page.
 */
const baseline = {
  lineHeight: sizes["--v-1"],
  margin: 0,
  height: {
    default: null,
    [supports.textBoxTrim]: sizes["--bl-snap"],
  },
  textBox: "trim-both cap alphabetic",
  paddingBlockStart: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
} as const;

/** In print, text that only looks like a heading gets the rules global.css has for h1-h4. */
const headingBaseline = {
  ...baseline,
  maxWidth: sizes["--ds-measure"],
  lineHeight: {
    default: sizes["--v-1"],
    [media.print]: "1.25",
  },
  textBox: {
    default: "trim-both cap alphabetic",
    [media.print]: "normal",
  },
  paddingBlockStart: {
    default: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
    [media.print]: "var(--bl-pad, 0rlh)",
  },
} as const;

/**
 * Text keeps a leading of whole rlh as long as that is about 1.1-1.5x its size. For the h1
 * 1rlh is too little and 2rlh too much, so it takes its own. The block still snaps to whole
 * rlh, with the last baseline on its bottom edge and the remainder above the heading.
 * "unsafe", so that a sub-pixel overflow does not fall back to `start`.
 */
const displayHeading = {
  margin: 0,
  height: baseline.height,
  textBox: "trim-both cap alphabetic",
  fontWeight: 700,
  letterSpacing: "-0.025em",
  color: colors["--ink"],
  textWrap: "balance",
} as const;

/**
 * Small text takes leading from its own size, because 1rlh is over 2x of it. The block
 * still snaps to whole rlh, with the remainder below.
 */
const smallLeading = {
  default: sizes["--v-1"],
  [media.screen]: {
    [supports.textBoxTrimAndCalcSize]: "1.4",
  },
} as const;

/**
 * A small line that introduces a heading has the remainder above it, to stay close to that
 * heading. "unsafe", so that a sub-pixel overflow does not fall back to `start`.
 */
const endBeforeHeading = {
  alignContent: {
    default: null,
    [media.screen]: {
      [supports.textBoxTrimAndCalcSize]: {
        ":has(+ :is(h1, h2, h3, h4))": "unsafe end",
      },
    },
  },
} as const;

const eyebrowLook = {
  fontFamily: fonts["--font-mono"],
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  fontVariantNumeric: "tabular-nums",
} as const;

const metaLook = {
  display: "block",
  fontFamily: fonts["--font-mono"],
  fontSize: fonts["--ds-step--2"],
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: colors["--ink-faint"],
  fontVariantNumeric: "tabular-nums",
} as const;

type FontStep = Extract<keyof typeof fonts, `--ds-step-${string}`>;

const svgStep = (step: FontStep) => `calc(${fonts[step]} * var(--svg-scale))`;

/** Text on the 1rlh baseline grid. Never put these on a flex or grid container. */
export const text = stylex.create({
  bl: {
    ...baseline,
  },
  // A trimmed link has its baseline on the bottom edge, so the focus ring is drawn around
  // the text by ::after.
  blLink: {
    position: {
      default: null,
      [supports.textBoxTrim]: "relative",
    },
    outline: {
      default: null,
      [supports.textBoxTrim]: {
        ":focus-visible": "none",
      },
    },
    "::after": {
      content: {
        default: null,
        [supports.textBoxTrim]: {
          ":focus-visible": '""',
        },
      },
      position: "absolute",
      inset: `calc(${sizes["--bl-lock"]} - 0.25em) -4px -0.3em`,
      outline: {
        default: `2px solid ${colors["--accent"]}`,
        [media.forcedColors]: "2px solid Highlight",
      },
      pointerEvents: "none",
    },
  },
  eyebrow: {
    ...baseline,
    lineHeight: smallLeading,
    display: "block",
    ...eyebrowLook,
    fontSize: fonts["--ds-step--2"],
    color: colors["--accent"],
    textWrap: "balance",
    ...endBeforeHeading,
  },
  // A heading that looks like an eyebrow keeps that look in print, where
  // global.css restyles raw headings.
  eyebrowHeading: {
    lineHeight: {
      default: sizes["--v-1"],
      [media.print]: `${sizes["--v-1"]} !important`,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.4",
      },
    },
    textBox: {
      default: "trim-both cap alphabetic",
      [media.print]: "trim-both cap alphabetic !important",
    },
    paddingBlockStart: {
      default: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
      [media.print]: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]}) !important`,
    },
  },
  eyebrowMuted: {
    color: colors["--ink-faint"],
  },
  eyebrowInkMuted: {
    color: colors["--ink-muted"],
  },
  h1: {
    ...displayHeading,
    lineHeight: {
      default: sizes["--v-2"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.15",
        [supports.noCalcSize]: "1.15",
      },
    },
    paddingBlockStart: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "calc(var(--bl-pad, 0rlh) + 0.5rlh)",
      },
    },
    alignContent: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "unsafe end",
        [supports.noCalcSize]: "unsafe end",
      },
    },
    minHeight: {
      default: null,
      [media.screen]: {
        [supports.noCalcSize]: sizes["--v-2"],
      },
    },
    fontSize: fonts["--ds-step-4"],
  },
  // Without calc-size() it keeps a leading of 2rlh from 64em.
  h1Hero: {
    ...displayHeading,
    lineHeight: {
      default: sizes["--v-2"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.15",
        [media.belowLg]: {
          [supports.noCalcSize]: "1.15",
        },
      },
    },
    paddingBlockStart: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: {
          default: "calc(var(--bl-pad, 0rlh) + 0.5rlh)",
          [media.lg]: {
            [supports.noCalcSize]: `calc(var(--bl-pad, 0rlh) + 1rlh + ${sizes["--bl-lock"]})`,
          },
        },
      },
    },
    alignContent: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "unsafe end",
        [media.belowLg]: {
          [supports.noCalcSize]: "unsafe end",
        },
      },
    },
    minHeight: {
      default: null,
      [media.screen]: {
        [media.belowLg]: {
          [supports.noCalcSize]: sizes["--v-2"],
        },
      },
    },
    fontSize: `min(${fonts["--ds-step-5"]}, 15.8cqi)`,
  },
  h2: {
    ...headingBaseline,
    fontSize: fonts["--ds-step-2"],
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: colors["--ink"],
    textWrap: "balance",
  },
  h3: {
    ...headingBaseline,
    fontSize: fonts["--ds-step-1"],
    fontWeight: 700,
    letterSpacing: "-0.015em",
    color: colors["--ink"],
    textWrap: "balance",
  },
  h4: {
    ...headingBaseline,
    fontSize: fonts["--ds-step-0"],
    fontWeight: 700,
    color: colors["--ink"],
    textWrap: "balance",
  },
  lead: {
    ...baseline,
    fontSize: fonts["--ds-step-1"],
    color: colors["--ink"],
    textWrap: "pretty",
  },
  leadMuted: {
    color: colors["--ink-muted"],
  },
  leadPageHead: {
    marginBlockStart: sizes["--v-1"],
    maxWidth: "56ch",
    textWrap: "balance",
  },
  paragraph: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: {
      default: null,
      ":not(:first-child)": sizes["--v-1"],
    },
  },
  paragraphBelow: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
  },
  body: {
    ...baseline,
    maxWidth: sizes["--ds-measure"],
    fontSize: fonts["--ds-step-0"],
    color: colors["--ink"],
    textWrap: "pretty",
  },
  bodyMuted: {
    color: colors["--ink-muted"],
  },
  bodyPageHead: {
    marginBlockStart: sizes["--v-1"],
    maxWidth: "70ch",
  },
  small: {
    ...baseline,
    maxWidth: sizes["--ds-measure"],
    fontSize: fonts["--ds-step--1"],
    color: colors["--ink-muted"],
    textWrap: "pretty",
  },
  mono: {
    fontFamily: fonts["--font-mono"],
    fontVariantNumeric: "tabular-nums",
  },
  monoSmall: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
  },
  meta: {
    ...baseline,
    lineHeight: smallLeading,
    ...metaLook,
    overflowWrap: "break-word",
    ...endBeforeHeading,
  },
  // Off the baseline grid, for a line that is centered in its box.
  metaPlain: metaLook,
  // The rubric and the rest wrap as two units. The rest moves down whole when it does not fit,
  // so no "/" ever hangs after the rubric. A flex container is not trimmed, so the baseline
  // lock moves to the two parts.
  metaSplit: {
    textBox: "normal",
    paddingBlockStart: {
      default: 0,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: sizes["--bl-lock"],
      },
    },
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "2ch",
    rowGap: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "calc(1lh - 1cap)",
      },
    },
  },
  metaPart: {
    textBox: "trim-both cap alphabetic",
    paddingBlockStart: {
      default: sizes["--bl-lock"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: 0,
      },
    },
  },
  metaAccent: {
    color: colors["--accent"],
    fontWeight: 600,
  },
  metaMuted: {
    color: colors["--ink-muted"],
    fontWeight: 600,
  },
  nowrap: {
    whiteSpace: {
      default: null,
      "@media (width >= 18em)": "nowrap",
    },
  },
  nowrapMd: {
    whiteSpace: {
      default: null,
      "@media (width >= 24em)": "nowrap",
    },
  },
  wbrNarrow: {
    display: {
      default: null,
      "@media (width >= 24em)": "none",
    },
  },
  srOnly: {
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
  strong: {
    fontWeight: 600,
    color: colors["--ink"],
  },
  bold: {
    fontWeight: 700,
    color: colors["--ink"],
  },
  // Printed headings right after an eyebrow or a meta line.
  headingAfterMeta: {
    marginBlockStart: { default: null, [media.print]: "0.25em" },
  },
});

/**
 * Semantic typography roles for SVG diagrams (shared scale via `--svg-scale`).
 * Keep weights strictly in `400 | 500 | 600 | 700` (IBM Plex Mono lacks 650).
 */
export const svgText = stylex.create({
  eyebrow: {
    ...eyebrowLook,
    fontSize: svgStep("--ds-step--2"),
    fill: colors["--ink-muted"],
  },
  title: {
    fontFamily: fonts["--font-sans"],
    fontSize: svgStep("--ds-step-0"),
    fontWeight: 700,
    letterSpacing: "-0.02em",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink"],
  },
  head: {
    fontFamily: fonts["--font-sans"],
    fontSize: svgStep("--ds-step--1"),
    fontWeight: 600,
    letterSpacing: "-0.01em",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink"],
  },
  point: {
    fontFamily: fonts["--font-sans"],
    fontSize: svgStep("--ds-step--1"),
    fontWeight: 400,
    letterSpacing: "normal",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink"],
  },
  label: {
    fontFamily: fonts["--font-sans"],
    fontSize: svgStep("--ds-step--2"),
    fontWeight: 400,
    letterSpacing: "normal",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink"],
  },
  data: {
    fontFamily: fonts["--font-mono"],
    fontSize: svgStep("--ds-step--2"),
    fontWeight: 500,
    letterSpacing: "normal",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink-muted"],
  },
  metric: {
    fontFamily: fonts["--font-mono"],
    fontSize: svgStep("--ds-step-0"),
    fontWeight: 700,
    letterSpacing: "-0.015em",
    textTransform: "none",
    fontVariantNumeric: "tabular-nums",
    fill: colors["--ink"],
  },
});

/** Semantic fill tones for SVG diagram text. */
export const svgTone = stylex.create({
  ink: { fill: colors["--ink"] },
  muted: { fill: colors["--ink-muted"] },
  faint: { fill: colors["--ink-faint"] },
  accent: { fill: colors["--accent"] },
  blue: { fill: colors["--b-blue"] },
  ochre: { fill: colors["--b-ochre-ink"] },
  inv: { fill: colors["--bg"] },
  onYellow: { fill: colors["--b-on-yellow"] },
});

/**
 * Composable modifiers for SVG diagram text and inline `<tspan>` runs.
 * Allowed weights: `400 | 500 | 600 | 700` (IBM Plex Mono lacks 650).
 */
export const svgMod = stylex.create({
  regular: { fontWeight: 400 },
  strong: { fontWeight: 600 },
  bold: { fontWeight: 700 },
  mono: {
    fontFamily: fonts["--font-mono"],
    fontVariantNumeric: "tabular-nums",
  },
  italic: { fontStyle: "italic" },
  halo: {
    paintOrder: "stroke",
    stroke: { default: colors["--bg"], [media.print]: "none" },
    strokeWidth: "5px",
    strokeOpacity: 0.88,
    strokeLinejoin: "round",
  },
  step1: { fontSize: svgStep("--ds-step-1") },
});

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

// ---------------------------------------------------------------------------
// Links & hover
// ---------------------------------------------------------------------------

// StyleX ranks a `:hover` in a media query above a plain `:active`, so `:active` repeats
// inside: https://github.com/meta/stylex/pull/1789
const inkToAccent = {
  color: {
    default: colors["--ink"],
    ":active": colors["--accent"],
    [media.hover]: {
      ":hover": colors["--accent"],
      ":active": colors["--accent"],
    },
  },
} as const;
const mutedToAccent = {
  color: {
    default: colors["--ink-muted"],
    ":active": colors["--accent"],
    [media.hover]: {
      ":hover": colors["--accent"],
      ":active": colors["--accent"],
    },
  },
} as const;
const inheritToAccent = {
  color: {
    default: null,
    ":active": colors["--accent"],
    [media.hover]: {
      ":hover": colors["--accent"],
      ":active": colors["--accent"],
    },
  },
} as const;

const thickerOnPress = {
  textDecorationThickness: { default: "1px", ":active": "2px" },
} as const;

// The line is always there, only its color fades in. Forced colors would show it all the time.
const underlineOnHover = {
  textDecoration: {
    default: "underline",
    [media.forcedColors]: {
      default: "none",
      ":active": "underline",
      [media.hover]: { ":hover": "underline" },
    },
  },
  textDecorationColor: {
    default: "transparent",
    ":active": "currentColor",
    [media.hover]: { ":hover": "currentColor" },
  },
  textDecorationThickness: "1px",
  textUnderlineOffset: "0.19em",
} as const;

/** What a link or a button changes to under the pointer. */
export const hover = stylex.create({
  underline: { ...underlineOnHover },
  // Needs stylex.defaultMarker() on the link.
  underlineInLink: {
    textDecoration: {
      default: "underline",
      [media.forcedColors]: {
        default: "none",
        [media.hover]: { [stylex.when.ancestor(":hover")]: "underline" },
      },
    },
    textDecorationColor: {
      default: "transparent",
      [media.hover]: { [stylex.when.ancestor(":hover")]: "currentColor" },
    },
    textDecorationThickness: "1px",
    textUnderlineOffset: "0.19em",
  },
  inkToAccent: { ...inkToAccent },
  mutedToAccent: { ...mutedToAccent },
  mutedToInk: {
    color: {
      default: colors["--ink-muted"],
      ":active": colors["--ink"],
      [media.hover]: { ":hover": colors["--ink"], ":active": colors["--ink"] },
    },
  },
  inheritToAccent: { ...inheritToAccent },
});

/** Inline and stand-alone links. */
export const link = stylex.create({
  base: {
    ...inheritToAccent,
    textDecoration: "underline",
    textDecorationColor: colors["--accent"],
    textUnderlineOffset: "0.19em",
    overflowWrap: "anywhere",
    ...thickerOnPress,
    transition:
      "color 150ms ease, background-color 150ms ease, text-decoration-color 150ms ease, text-decoration-thickness 150ms ease",
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
    },
  },
  title: {
    ...inheritToAccent,
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  action: {
    display: "block",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
    fontWeight: 500,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: colors["--accent"],
    ...underlineOnHover,
    whiteSpace: "nowrap",
    transition: "color 150ms ease, text-decoration-color 150ms ease",
  },
  primary: {
    flexShrink: 0,
    maxWidth: "100%",
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    color: colors["--accent"],
    ...underlineOnHover,
    transition: "text-decoration-color 150ms ease",
  },
  secondary: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    ...mutedToAccent,
    ...underlineOnHover,
    transition: "color 150ms ease, text-decoration-color 150ms ease",
  },
  listItem: {
    ...inkToAccent,
    ...underlineOnHover,
    overflowWrap: "anywhere",
    ...thickerOnPress,
    transition:
      "color 150ms ease, text-decoration-color 150ms ease, text-decoration-thickness 150ms ease",
  },
  listItemSpaced: {
    marginInlineEnd: "0.5rem",
  },
});

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

/** The look all buttons share. The snap keeps the outer edges on the 1rlh grid. */
const buttonBase = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.375rem",
  flexShrink: 0,
  maxWidth: "100%",
  height: {
    default: null,
    [media.screen]: {
      [supports.calcSize]: sizes["--bl-snap"],
    },
  },
  fontFamily: fonts["--font-mono"],
  fontSize: fonts["--ds-step--2"],
  lineHeight: {
    default: sizes["--v-1"],
    [media.screen]: {
      [supports.calcSize]: "1.35",
    },
  },
  textAlign: "center",
  textDecoration: "none",
  cursor: "pointer",
} as const;

/** An inset ring instead of a border, which would take layout height. */
const buttonRinged = {
  ...buttonBase,
  borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderStyle: "solid",
  borderColor: {
    default: null,
    [media.screenForcedColors]: "CanvasText",
    [media.print]: colors["--border-strong"],
  },
  boxShadow: {
    default: null,
    [media.screenColors]: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      ":active": `inset 0 0 0 1px ${colors["--accent"]}`,
      [media.hover]: {
        ":hover": `inset 0 0 0 1px ${colors["--accent"]}`,
        ":active": `inset 0 0 0 1px ${colors["--accent"]}`,
      },
    },
  },
  color: {
    default: colors["--ink"],
    ":active": colors["--accent"],
    [media.hover]: {
      ":hover": colors["--accent"],
      ":active": colors["--accent"],
    },
  },
  transition:
    "color 150ms ease, box-shadow 150ms ease, background-color 150ms ease",
} as const;

const largePadding = {
  default: 0,
  [media.screen]: {
    [supports.calcSize]: "0.5rem",
  },
} as const;

const smallPadding = {
  default: 0,
  [media.screen]: {
    [supports.calcSize]: "0.25rem",
  },
} as const;

const highlightRing = {
  outline: { default: null, [media.forcedColors]: "2px solid Highlight" },
  outlineOffset: {
    default: null,
    [media.forcedColors]: { default: "-4px", ":focus-visible": "2px" },
  },
} as const;

/** What marks the selected button or tab in forced colors, where backgrounds are gone. */
export const selected = stylex.create({
  ring: highlightRing,
  underline: {
    textDecoration: { default: null, [media.forcedColors]: "underline" },
    textUnderlineOffset: { default: null, [media.forcedColors]: "2px" },
  },
});

/** Selected text in a filled button. */
const selection = {
  "::selection": {
    backgroundColor: colors["--accent"],
    color: colors["--bg"],
  },
} as const;

const buttonLarge = {
  minHeight: sizes["--v-2"],
  paddingBlockStart: largePadding,
  paddingBlockEnd: largePadding,
  paddingInlineStart: "1.25rem",
  paddingInlineEnd: "1.25rem",
  fontWeight: 600,
  letterSpacing: "0.05em",
} as const;

/** Buttons and links that look like them. */
export const button = stylex.create({
  // Looks like the text around it. StyleX drops `all: unset`.
  reset: {
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: 0,
    background: "none",
    font: "inherit",
    letterSpacing: "inherit",
    textAlign: "inherit",
    color: "inherit",
    cursor: "pointer",
  },
  primary: {
    ...buttonBase,
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.screenForcedColors]: "CanvasText",
      [media.print]: "#000000",
    },
    // Printed links are black, so a filled button would print as a black bar.
    background: {
      default: colors["--ink"],
      [media.print]: "none !important",
    },
    backgroundColor: {
      default: null,
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent-hover"],
      },
    },
    color: colors["--bg"],
    ...buttonLarge,
    transition: "background-color 150ms ease",
    ...selection,
  },
  primaryCta: {
    marginBlockStart: {
      default: null,
      [media.md]: {
        [supports.textBoxTrim]: sizes["--v-1"],
      },
    },
  },
  outline: {
    ...buttonRinged,
    backgroundColor: {
      default: "transparent",
      ":active": colors["--accent-soft"],
    },
    ...buttonLarge,
  },
  small: {
    ...buttonRinged,
    minHeight: sizes["--v-1"],
    paddingBlockStart: smallPadding,
    paddingBlockEnd: smallPadding,
    paddingInlineStart: "0.75rem",
    paddingInlineEnd: "0.75rem",
    backgroundColor: {
      default: colors["--bg"],
      ":active": colors["--accent-soft"],
    },
    fontWeight: 500,
  },
  smallActive: {
    boxShadow: {
      default: null,
      [media.screenColors]: {
        default: `inset 0 0 0 1px ${colors["--ink"]}`,
        [media.hover]: {
          ":hover": `inset 0 0 0 1px ${colors["--accent"]}`,
        },
      },
    },
    background: colors["--ink"],
    color: colors["--bg"],
    textDecoration: {
      default: "none",
      [media.forcedColors]: "underline",
    },
    backgroundColor: {
      default: null,
      [media.hover]: {
        ":hover": colors["--accent"],
      },
    },
    borderColor: {
      default: null,
      [media.screenForcedColors]: "Highlight",
      [media.print]: colors["--border-strong"],
    },
    ...highlightRing,
    textUnderlineOffset: {
      default: null,
      [media.forcedColors]: "2px",
    },
  },
  // The global ::selection rule matches the arrow itself, so it needs the button colors again.
  arrow: {
    ...selection,
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    columnGap: "0.75rem",
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
});

// ---------------------------------------------------------------------------
// Layout & rules
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

/** An item with a rule above, except for the first one. */
const ruledItem = {
  paddingBlock: sizes["--v-1"],
  boxShadow: {
    default: null,
    ":not(:first-child)": rules["--rule-top"],
    [media.printOrForcedColors]: {
      ":not(:first-child)": "none",
    },
  },
  borderTopWidth: {
    default: 0,
    [media.printOrForcedColors]: { ":not(:first-child)": "1px" },
  },
  borderTopStyle: "solid",
  borderTopColor: colors["--border"],
} as const;

/** Streams, news and numbered lists. */
export const list = stylex.create({
  stream: {
    "--stream-top": rules["--rule-top"],
    "--stream-under": rules["--rule-under"],
    boxShadow: {
      default: "var(--stream-top), var(--stream-under)",
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  streamNoTop: {
    "--stream-top": rules["--no-rule"],
    borderTopWidth: null,
    borderTopStyle: null,
    borderTopColor: null,
  },
  // When a section opening with its own ruled group head follows, the list ends
  // in white space so the head's label is not framed by two rules.
  streamPlainEnd: {
    borderBottomWidth: 0,
    "--stream-under": rules["--no-rule"],
  },
  streamItem: { ...ruledItem },
  streamLinks: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "1.25rem",
  },
  streamItemH2: {
    fontSize: fonts["--ds-step-1"],
  },
  // The one shared style of notes in streams. Keep it even when it holds a single line.
  streamItemNote: {
    textWrap: "balance",
  },
  newsItem: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: `${sizes["--ds-date-col"]} minmax(0, 1fr)`,
    },
    ...ruledItem,
    columnGap: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.md]: "start",
    },
  },
  newsItemBody: {
    minWidth: 0,
  },
  newsItemTitle: {
    maxWidth: sizes["--ds-measure"],
    textWrap: "balance",
    fontSize: fonts["--ds-step-0"],
    fontWeight: 500,
    color: colors["--ink"],
  },
  numberedItem: {
    display: "grid",
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "3.5rem minmax(0, 1fr)",
    },
    ...ruledItem,
    columnGap: {
      default: null,
      [media.sm]: "1rem",
    },
    alignItems: {
      default: null,
      [media.sm]: "start",
    },
    scrollMarginTop: sizes["--v-2"],
  },
  numberedItemNum: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step-0"],
    fontWeight: 700,
    color: colors["--accent"],
    fontVariantNumeric: "tabular-nums",
  },
  numberedItemBody: {
    minWidth: 0,
  },
  numberedItemText: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: {
      default: null,
      ":not(:first-of-type)": sizes["--v-1"],
    },
  },
});

// ---------------------------------------------------------------------------
// Tiles & callouts
// ---------------------------------------------------------------------------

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
  paddingBlockEnd: {
    default: sizes["--v-1"],
    [supports.noTextBoxTrim]: "0.5rlh",
  },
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
    transition: "color 150ms ease",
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
    maxWidth: "none",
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
});

// ---------------------------------------------------------------------------
// Calculator controls & disclosure
// ---------------------------------------------------------------------------

/** An inset ring or background draws the frame on screen; print & forced-colors need a border. */
const controlFramed = {
  borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderStyle: "solid",
  borderColor: colors["--border-strong"],
} as const;

/** Focus outline drawn inside the control and raised above adjacent siblings. */
const focusInside = {
  outlineOffset: {
    default: null,
    ":focus-visible": "-2px",
  },
  position: {
    default: null,
    ":focus-visible": "relative",
  },
  zIndex: {
    default: null,
    ":focus-visible": 1,
  },
} as const;

const controlButtonActiveBase = {
  borderWidth: {
    default: 0,
    [media.screenForcedColors]: "1px",
    [media.print]: "2px",
  },
  borderStyle: "solid",
  borderColor: {
    default: null,
    [media.screenForcedColors]: "Highlight",
    [media.print]: colors["--ink"],
  },
  boxShadow: {
    default: `inset 0 0 0 1px ${colors["--b-blue"]}`,
    [media.printOrForcedColors]: "none",
  },
  backgroundColor: {
    default: colors["--b-blue"],
    [media.print]: "transparent",
  },
  color: {
    default: colors["--bg"],
    [media.print]: colors["--ink"],
  },
  textDecoration: {
    default: null,
    [media.printOrForcedColors]: "underline",
  },
  textUnderlineOffset: {
    default: null,
    [media.printOrForcedColors]: "2px",
  },
  outline: {
    default: null,
    [media.forcedColors]: "2px solid Highlight",
  },
  outlineOffset: {
    default: null,
    ":focus-visible": "-2px",
    [media.forcedColors]: {
      default: "-4px",
      ":focus-visible": "2px",
    },
  },
} as const;

/** Shared primitives for interactive calculators, segmented controls, and inputs. */
export const control = stylex.create({
  framed: controlFramed,
  focusInside,
  smallText: {
    fontSize: fonts["--ds-step--2"],
    lineHeight: smallLeading,
  },
  fieldLabel: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    lineHeight: sizes["--v-1"],
    color: colors["--ink-muted"],
  },
  input: {
    width: "100%",
    minHeight: sizes["--v-1"],
    height: sizes["--v-1"],
    paddingBlock: 0,
    paddingInline: "0.55rem",
    ...controlFramed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      ":active": `inset 0 0 0 1px ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    backgroundColor: colors["--bg"],
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 600,
    lineHeight: sizes["--v-1"],
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
    transition: "box-shadow 140ms ease",
    outlineColor: {
      default: null,
      [media.screenColors]: {
        ":focus-visible": colors["--b-blue"],
      },
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
  },
  buttonActive: {
    ...controlButtonActiveBase,
    zIndex: {
      default: 1,
      ":focus-visible": 2,
    },
  },
  topAccent: {
    boxShadow: {
      default: `inset 0 3px 0 ${colors["--accent"]}, inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  topPos: {
    boxShadow: {
      default: `inset 0 3px 0 ${colors["--pos"]}, inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  topBlue: {
    boxShadow: {
      default: `inset 0 3px 0 ${colors["--b-blue"]}, inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
});

/**
 * Framed `<details>` (chapter switcher, table of contents, calculator accordions).
 * The summary in `Disclosure` also needs `stylex.defaultMarker()`.
 */
export const disclosure = stylex.create({
  // The inset ring paints under the children, so 1px of padding keeps them inside it.
  // In print and forced colors a border takes the place of that slot.
  box: {
    marginBlock: `0.5rlh ${sizes["--v-1"]}`,
    padding: {
      default: "1px",
      [media.printOrForcedColors]: 0,
    },
  },
  // Any `<summary>` that looks like a bar with a mark at its end.
  toggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    cursor: "pointer",
    listStyle: "none",
    userSelect: "none",
    color: colors["--ink"],
    // oxlint-disable-next-line stylex/valid-styles -- The rule does not know this one.
    "::-webkit-details-marker": {
      display: "none",
    },
  },
  summary: {
    height: "calc(1.5rlh - 2px)",
    paddingInline: "1rem",
    fontSize: fonts["--ds-step-0"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    transition: "background-color 150ms ease",
    // No darker press: the box opens under the pointer, so the bar would only blink.
    backgroundColor: {
      default: null,
      ":active": colors["--surface"],
      [media.hover]: { ":hover": colors["--surface"] },
    },
  },
  // One line, centered in the summary. Goes with `text.metaPlain`.
  label: {
    position: "relative",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    lineHeight: sizes["--v-1"],
    overflowWrap: "break-word",
  },
  // No empty line above the first entry: the baseline lock already leaves (1rlh - 1cap)
  // above its caps. The 1px top padding is the slot of the rule drawn in it.
  body: {
    padding: `1px 1rem calc(${sizes["--v-1"]} - 1px)`,
  },
  calcRoot: {
    height: sizes["--bl-snap"],
    paddingBlockStart: { default: "1px", [media.printOrForcedColors]: 0 },
    paddingBlockEnd: { default: "1px", [media.printOrForcedColors]: 0 },
    paddingInline: { default: "1px", [media.printOrForcedColors]: 0 },
    ...controlFramed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
    backgroundColor: colors["--surface-elevated"],
  },
  calcSummary: {
    // With the 1px slots of the frame, whole rows of the grid.
    height: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]:
          "calc-size(auto, calc(round(up, size + 1.5px, 1rlh) - 2px))",
      },
    },
    minHeight: {
      default: `calc(${sizes["--v-1"]} - 2px)`,
      [media.printOrForcedColors]: sizes["--v-1"],
    },
    paddingBlock: {
      default: 0,
      [media.screenColors]: {
        [supports.calcSize]: "0.2rem",
      },
    },
    paddingInline: "0.85rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: {
      default: sizes["--v-1"],
      [media.screenColors]: {
        [supports.calcSize]: "1.4",
      },
    },
    letterSpacing: "0.04em",
    transition: "background-color 150ms ease",
    backgroundColor: {
      default: null,
      ":is([open] > *)": colors["--surface"],
      ":active": colors["--surface"],
      [media.hover]: { ":hover": colors["--surface"] },
    },
    boxShadow: {
      default: null,
      ":is([open] > *)": rules["--rule-bottom"],
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: {
      default: 0,
      [media.printOrForcedColors]: { ":is([open] > *)": "1px" },
    },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  calcChevron: {
    display: {
      default: null,
      [media.print]: "none",
    },
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    color: colors["--ink-muted"],
    transform: {
      default: null,
      ":is([open] > summary > *)": "rotate(180deg)",
    },
    transition: "transform 150ms ease",
  },
});

// ---------------------------------------------------------------------------
// Postcards
// ---------------------------------------------------------------------------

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
      default: `inset 4px 0 0 ${colors["--b-blue"]}, inset 0 0 0 1px ${colors["--border-strong"]}`,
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
    borderLeftColor: colors["--b-blue"],
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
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
    color: colors["--b-blue"],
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
    height: "max(1.5rlh, round(up, 2.8em, 0.5rlh))",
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

// ---------------------------------------------------------------------------
// Scrollable tables
// ---------------------------------------------------------------------------

const fadeIn = stylex.keyframes({ "5%, 100%": { opacity: 1 } });
const fadeOut = stylex.keyframes({ "0%, 95%": { opacity: 1 } });

/** What the tables of an article and of the calculator share: sideways scrolling. */
export const scrollTable = stylex.create({
  // Shadows show which edge scrolls, unless the browser can fade the text, see `row`.
  wrap: {
    "--row-bg": colors["--surface-elevated"],
    position: "relative",
    isolation: {
      default: null,
      [media.screenColors]: {
        [supports.scrollTimeline]: "isolate",
      },
    },
    overscrollBehaviorX: "contain",
    borderInlineWidth: "1px",
    borderInlineStyle: "solid",
    borderBlockStyle: "solid",
    backgroundColor: colors["--surface-elevated"],
    backgroundImage: {
      default: null,
      [media.screenColors]: {
        [supports.noScrollTimeline]: rules["--scroll-edges"],
      },
    },
    backgroundPosition: "left center, right center, left center, right center",
    backgroundRepeat: "no-repeat",
    backgroundSize:
      "20px 100%, 20px 100%, 14px calc(100% - 2px), 14px calc(100% - 2px)",
    backgroundAttachment: "local, local, scroll, scroll",
  },
  // Only the text fades at the edges, each row into its own color, so the frame, the
  // header and the rules stay whole. The fades are shadows of empty sticky cells,
  // clipped to 1.5rem of the row without its rules. A mask would move with the table,
  // and iOS Safari corrects its position too late.
  row: {
    "::before": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          [media.screenColors]: '""',
        },
      },
      display: "table-cell",
      position: "sticky",
      left: 0,
      zIndex: 1,
      padding: 0,
      opacity: 0,
      pointerEvents: "none",
      boxShadow: "-1.25rem 0 1rem 2rem var(--row-bg)",
      clipPath: "inset(3px -1.5rem 3px 0)",
      animationName: fadeIn,
      animationTimingFunction: "linear",
      animationTimeline: "scroll(nearest inline)",
      // It shows a position, not motion, and 0.01ms could collapse the timeline.
      animationDuration: {
        default: null,
        [media.reducedMotion]: "auto !important",
      },
    },
    "::after": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          [media.screenColors]: '""',
        },
      },
      display: "table-cell",
      position: "sticky",
      right: 0,
      zIndex: 1,
      padding: 0,
      opacity: 0,
      pointerEvents: "none",
      boxShadow: "1.25rem 0 1rem 2rem var(--row-bg)",
      clipPath: "inset(3px 0 3px -1.5rem)",
      animationName: fadeOut,
      animationTimingFunction: "linear",
      animationTimeline: "scroll(nearest inline)",
      animationDuration: {
        default: null,
        [media.reducedMotion]: "auto !important",
      },
    },
  },
  // A bounce in iOS reveals empty space next to the table, where the rows would end. The
  // outer cells continue their backgrounds and rules there. Layout containment keeps that
  // from widening the table, and the table has its own layer because the scrolled one ends
  // at its edge.
  firstCell: {
    contain: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "layout",
      },
    },
    "::before": {
      content: {
        default: null,
        [supports.iosSafari]: {
          [media.screen]: '""',
        },
      },
      position: "absolute",
      insetBlock: 0,
      right: "100%",
      width: "50vw",
      background: "inherit",
      backgroundColor: "var(--row-bg)",
    },
  },
  lastCell: {
    contain: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "layout",
      },
    },
    "::after": {
      content: {
        default: null,
        [supports.iosSafari]: {
          [media.screen]: '""',
        },
      },
      position: "absolute",
      insetBlock: 0,
      left: "100%",
      width: "50vw",
      background: "inherit",
      backgroundColor: "var(--row-bg)",
    },
  },
});

// ---------------------------------------------------------------------------
// Prose, code blocks & article tables
// ---------------------------------------------------------------------------

const SCREEN_COLORS_BELOW_MD =
  "@media screen and (forced-colors: none) and (width < 48em)";
const SCREEN_BELOW_MD = "@media screen and (width < 48em)";
const NO_HOVER = "@media (hover: none)";
const MD_WITH_MOUSE = "@media (hover: hover) and (width >= 48em)";

/** Puts prose elements on the 1rlh grid (inherits lineHeight from `prose.root`, keeps margins). */
const proseBaseline = {
  height: {
    default: null,
    [supports.textBoxTrim]: sizes["--bl-snap"],
  },
  textBox: "trim-both cap alphabetic",
  paddingBlockStart: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
} as const;

const proseHeading = {
  ...proseBaseline,
  position: "relative",
  maxWidth: sizes["--ds-measure"],
  marginBlockStart: sizes["--v-1"],
  marginBlockEnd: sizes["--v-1"],
  textWrap: "balance",
} as const;

const footnoteFlash = stylex.keyframes({
  "0%, 50%": {
    backgroundColor: `color-mix(in srgb, ${colors["--accent"]} 18%, transparent)`,
  },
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
    ...proseBaseline,
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
    textWrap: "pretty",
  },
  // 1rlh above the rule, 2rlh from the rule to the heading, 1rlh to the text:
  // the heading belongs to its text, the rule closes the previous section.
  h2: {
    ...proseHeading,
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
    ...proseHeading,
    marginBlockStart: sizes["--v-2"],
    fontSize: fonts["--ds-step-1"],
    fontWeight: 650,
    letterSpacing: "-0.015em",
  },
  // Also for h5.
  h4: {
    ...proseHeading,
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
  linkInHeading: {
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
    color: {
      default: colors["--accent"],
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    fontWeight: 500,
    paddingBlock: "0.15em",
    paddingInline: "0.15em",
    marginInline: "-0.15em",
    lineHeight: 0,
    whiteSpace: "nowrap",
    overflowWrap: "normal",
    scrollMarginTop: sizes["--v-1"],
    textDecorationLine: {
      default: null,
      [media.print]: "none !important",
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
      [supports.textBoxTrim]: {
        default: 0,
        [media.printOrForcedColors]: "2px",
      },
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
    ...proseBaseline,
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
    borderInlineColor: {
      default: colors["--border"],
      [media.print]: "#000000",
    },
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

// ---------------------------------------------------------------------------
// Figures, diagram tabs & sliders
// ---------------------------------------------------------------------------

const WIDE = "@container (width >= 60rem)";
const NARROW = "@container (width < 60rem)";
const COARSE = "@media (pointer: coarse)";
const FINE = "@media (pointer: fine)";
const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";
const HOVER_MOTION_OK =
  "@media (hover: hover) and (prefers-reduced-motion: no-preference)";

const scrollHint = stylex.keyframes({ to: { maskPosition: "0 0" } });

// WebKit and Firefox name the parts of a slider differently.
const track = {
  height: "3px",
  background: {
    default: colors["--ink-faint"],
    [media.forcedColors]: "CanvasText",
  },
  forcedColorAdjust: { default: null, [media.forcedColors]: "none" },
} as const;
const thumb = {
  width: { default: "16px", [COARSE]: "24px" },
  height: { default: "16px", [COARSE]: "24px" },
  borderRadius: 0,
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: { default: colors["--ink"], [media.forcedColors]: "CanvasText" },
  background: {
    default: colors["--b-blue"],
    [media.forcedColors]: "Highlight",
  },
  forcedColorAdjust: { default: null, [media.forcedColors]: "none" },
  transform: { default: null, [MOTION_OK]: { ":active": "scale(1.16)" } },
  transition: {
    default: "transform 120ms ease",
    [media.reducedMotion]: "none",
  },
} as const;
// Only over the thumb itself. A pressed thumb wins, `:active` has a higher priority.
const thumbHover = {
  transform: { default: null, [HOVER_MOTION_OK]: "scale(1.12)" },
} as const;

/** Charts and their scrollable frame. */
export const figure = stylex.create({
  root: {
    containerType: "inline-size",
    marginInline: 0,
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: {
      default: sizes["--v-2"],
      [media.print]: { ":last-child": 0 },
    },
    scrollMarginTop: sizes["--v-1"],
    breakInside: { default: null, [media.print]: "avoid" },
  },
  rootHero: {
    marginBlockStart: 0,
    marginBlockEnd: sizes["--v-1"],
  },
  // In a narrow container the 1600×640 artwork keeps a readable 60rem × 24rem size
  // and scrolls sideways.
  frame: {
    "--ds-figure-h": "24rem",
    // Fluid geometric web scale translated into SVG user units (default 1600×640).
    // Dividing by max(100cqi, 60rem) cancels SVG scaling on screen and lifts print
    // labels from ~5.5–6.2pt to ~6.3–7.1pt (staying below the screen peaks).
    "--svg-scale":
      "calc(var(--svg-w, 1600px) / max(100cqi, var(--svg-min-w, 60rem)))",
    display: "flex",
    alignItems: "center",
    justifyContent: { default: null, [WIDE]: { [media.screen]: "center" } },
    aspectRatio: { default: null, [WIDE]: { [media.screen]: "5 / 2" } },
    width: "100%",
    height: {
      default: "round(up, var(--ds-figure-h), 1rlh)",
      [NARROW]: {
        default: null,
        [FINE]: {
          default: "round(up, calc(var(--ds-figure-h) + 1rem), 1rlh)",
          [media.print]: "auto",
        },
      },
      [media.print]: "auto",
      [WIDE]: { default: "round(up, 40cqi, 1rlh)", [media.print]: "auto" },
    },
    overflowX: { default: "auto", [media.print]: "hidden", [WIDE]: "hidden" },
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    // Fades out the edge that scrolls. It would hide the focus ring, so not on focus.
    maskImage: {
      default: "linear-gradient(to left, transparent, #000 2rem)",
      ":focus-visible": "none",
      [media.print]: "none",
      [WIDE]: "none",
    },
    maskSize: "calc(100% + 2rem) 100%",
    maskPosition: "100% 0",
    maskRepeat: "no-repeat",
    animationName: {
      default: null,
      [supports.scrollTimeline]: {
        default: scrollHint,
        [media.print]: "none",
        [WIDE]: "none",
      },
    },
    animationTimingFunction: "linear",
    animationFillMode: "both",
    animationTimeline: {
      default: null,
      [supports.scrollTimeline]: {
        default: "scroll(self inline)",
        [media.print]: "auto",
        [WIDE]: "auto",
      },
    },
    outlineOffset: { default: null, ":focus-visible": "-2px" },
  },
  // Artwork that scales on mobile instead of scrolling sideways.
  frameHero: {
    height: { default: "round(up, 40cqi, 1rlh)", [media.print]: "auto" },
    aspectRatio: { default: null, [WIDE]: "5 / 2", [media.print]: "5 / 2" },
    justifyContent: "center",
    overflowX: "hidden",
    maskImage: "none",
    animationName: "none",
  },
  // Pure rem, so browser zoom enlarges the text in the artwork.
  svg: {
    // Keep red-vs-blue semantics on printouts while print prose stays black.
    "--accent": { default: null, [media.print]: "#a81e1e" },
    fontFamily: fonts["--font-sans"],
    // Readable ~13–15px fallback if a browser outside browserslist ignores typed calc().
    fontSize: "22px",
    fill: colors["--ink"],
    color: colors["--ink"],
    backgroundColor: { default: null, [media.forcedColors]: colors["--bg"] },
    forcedColorAdjust: { default: null, [media.forcedColors]: "none" },
    display: "block",
    flexShrink: { default: 0, [WIDE]: { [media.screen]: 1 } },
    width: {
      default: "calc(var(--ds-figure-h) * 2.5)",
      [WIDE]: "100%",
      [media.print]: "100%",
    },
    maxWidth: { default: "none", [WIDE]: "100%", [media.print]: "100%" },
    height: {
      default: "var(--ds-figure-h)",
      [WIDE]: "auto",
      [media.print]: "auto",
    },
    maxHeight: { default: null, [WIDE]: { [media.screen]: "100%" } },
  },
  svgHero: {
    flexShrink: 1,
    width: "100%",
    maxWidth: "100%",
    height: "100%",
    maxHeight: "100%",
  },
  hint: {
    display: { default: null, [WIDE]: "none", [media.print]: "none" },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    color: colors["--ink-faint"],
  },
  // Takes leading from its own small size, not the body's 1rlh. The first baseline
  // stays locked under the figure and the block still snaps up to whole rlh.
  caption: {
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.4",
      },
    },
    textWrap: "pretty",
    textAlign: { default: null, [media.sm]: "end", [media.print]: "end" },
    fontSize: fonts["--ds-step--2"],
    color: colors["--ink-muted"],
  },
  credit: {
    color: colors["--ink-faint"],
  },
  controls: {
    display: { default: null, [media.print]: "none" },
    height: sizes["--bl-snap"],
  },
  range: {
    appearance: "none",
    width: "100%",
    height: "1.35rem",
    margin: 0,
    padding: 0,
    background: "transparent",
    cursor: "pointer",
    "::-webkit-slider-runnable-track": { ...track },
    "::-webkit-slider-thumb": {
      ...thumb,
      appearance: "none",
      marginTop: { default: "-6.5px", [COARSE]: "-10.5px" },
    },
    // oxlint-disable-next-line stylex/valid-styles -- The rule does not know :hover after a pseudo-element.
    "::-webkit-slider-thumb:hover": { ...thumbHover },
    "::-moz-range-track": { ...track, borderWidth: 0, borderRadius: 0 },
    "::-moz-range-thumb": { ...thumb, boxSizing: "border-box" },
    // oxlint-disable-next-line stylex/valid-styles -- Same.
    "::-moz-range-thumb:hover": { ...thumbHover },
  },
});

/** Tabs that switch what a diagram shows. */
export const tabs = stylex.create({
  // Browsers without calc-size() reserve whole rows here instead of `controls` snapping.
  controls2: {
    minHeight: {
      default: null,
      [supports.noCalcSize]: { [media.belowSm]: "6rlh", [media.sm]: "3rlh" },
    },
  },
  controls3: {
    minHeight: {
      default: null,
      [supports.noCalcSize]: { [media.belowSm]: "8rlh", [media.sm]: "3rlh" },
    },
  },
  // Centered in its 1rlh row, not on the baseline: parentheses would touch the tabs.
  label: {
    margin: 0,
    minHeight: sizes["--v-1"],
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: sizes["--v-1"],
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: colors["--ink-muted"],
  },
  list: {
    maxWidth: "100%",
    display: "grid",
    gap: { default: "0.35rem", [media.sm]: "0.45rem" },
  },
  list2: {
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "repeat(2, minmax(0, 1fr))",
    },
  },
  list3: {
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "repeat(3, minmax(0, 1fr))",
    },
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    minWidth: { default: null, [media.belowSm]: 0 },
    minHeight: sizes["--v-2"],
    padding: { default: "0.4rem 0.6rem", [media.sm]: "0.15rem 0.6rem" },
    borderWidth: { default: 0, [media.printOrForcedColors]: "1.5px" },
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    background: colors["--surface-elevated"],
    color: colors["--ink"],
    textAlign: "left",
    cursor: "pointer",
    overflow: "hidden",
    transition: "box-shadow 160ms ease, background-color 160ms ease",
  },
  tabIdle: {
    boxShadow: {
      default: null,
      [media.screenColors]: {
        default: `inset 0 0 0 1.5px ${colors["--border-strong"]}`,
        ":active": `inset 0 0 0 1.5px ${colors["--b-blue"]}`,
        [media.hover]: {
          ":hover": `inset 0 0 0 1.5px ${colors["--ink"]}`,
          ":active": `inset 0 0 0 1.5px ${colors["--b-blue"]}`,
        },
      },
    },
    backgroundColor: { default: null, ":active": colors["--b-blue-tint"] },
  },
  tabActive: {
    boxShadow: {
      default: `inset 0 0 0 1.5px ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    borderColor: {
      default: colors["--border-strong"],
      [media.forcedColors]: "Highlight",
    },
    background: colors["--surface"],
    outline: { default: null, [media.forcedColors]: "2px solid Highlight" },
    outlineOffset: {
      default: null,
      [media.forcedColors]: { default: "-4px", ":focus-visible": "2px" },
    },
  },
  num: {
    flexShrink: 0,
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.25,
    color: colors["--ink-faint"],
    transition: "color 160ms ease",
  },
  numActive: {
    color: colors["--b-blue"],
  },
  body: {
    display: "flex",
    flexDirection: "column",
    flex: { default: null, [media.belowSm]: "1 1 auto" },
    gap: "0.1rem",
    minWidth: 0,
  },
  title: {
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.25,
    color: colors["--ink"],
  },
  meta: {
    display: "flex",
    flexDirection: { default: "row", [media.sm]: "column" },
    flexWrap: { default: null, [media.belowSm]: "wrap" },
    gap: { default: null, [media.belowSm]: "0.1em 3ch" },
    overflowX: { default: null, [media.belowSm]: "clip" },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.25,
    color: colors["--ink-muted"],
  },
  // On one line the dot hangs in the gap, so a wrapped second part starts flush.
  metaSecond: {
    marginInlineStart: { default: null, [media.belowSm]: "-2ch" },
    "::before": { content: { default: null, [media.belowSm]: '"·\u00a0"' } },
  },
});

/**
 * Card around a diagram's slider. Its head stays in each diagram, because every
 * label needs a different width before it stacks.
 */
export const slider = stylex.create({
  card: {
    containerType: "inline-size",
    display: "flex",
    flexDirection: "column",
    gap: { default: "0.25rem", [media.sm]: "0.35rem" },
    minWidth: 0,
    padding: {
      default: "0.42rem 0.5rem 0.45rem",
      [media.sm]: "0.5rem 0.65rem 0.55rem",
    },
    borderWidth: "1.5px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    background: colors["--surface-elevated"],
  },
  label: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    lineHeight: 1.25,
    color: colors["--ink-muted"],
  },
  value: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.25,
    color: colors["--b-blue"],
    fontVariantNumeric: "tabular-nums",
  },
  bounds: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "0.5rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.2,
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
});
