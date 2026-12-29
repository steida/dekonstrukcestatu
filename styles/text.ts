import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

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

const metaLook = {
  display: "block",
  fontFamily: fonts["--font-mono"],
  fontSize: fonts["--ds-step--2"],
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: colors["--ink-faint"],
  fontVariantNumeric: "tabular-nums",
} as const;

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
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: colors["--accent"],
    fontVariantNumeric: "tabular-nums",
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
  // Printed headings right after an eyebrow or a meta line.
  headingAfterMeta: {
    marginBlockStart: { default: null, [media.print]: "0.25em" },
  },
});
