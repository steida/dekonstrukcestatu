import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

/** The look all buttons share. The snap keeps the outer edges on the 1rlh grid. */
const base = {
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

/** A press shows at once. Goes after `transition`, which would reset it. */
const instantPress = {
  transitionDuration: { default: null, ":active": "0s" },
} as const;

/** An inset ring instead of a border, which would take layout height. */
const ringed = {
  ...base,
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
  transition: "color 150ms ease, box-shadow 150ms ease, background-color 150ms ease",
  ...instantPress,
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

const large = {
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
    ...base,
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
    ...large,
    transition: "background-color 150ms ease",
    ...instantPress,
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
    ...ringed,
    backgroundColor: {
      default: "transparent",
      ":active": colors["--accent-soft"],
    },
    ...large,
  },
  small: {
    ...ringed,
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
    transitionDuration: null,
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
