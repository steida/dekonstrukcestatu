import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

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
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    color: colors["--accent"],
    ...underlineOnHover,
    whiteSpace: "nowrap",
    transition: "text-decoration-color 150ms ease",
  },
  primaryBottomNav: {
    whiteSpace: "normal",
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
