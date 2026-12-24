import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

// StyleX ranks a `:hover` in a media query above a plain `:active`, so `:active` repeats
// inside: https://github.com/meta/stylex/pull/1789
const inkToAccent = {
  color: {
    default: colors["--ink"],
    ":active": colors["--accent"],
    [media.hover]: { ":hover": colors["--accent"], ":active": colors["--accent"] },
  },
} as const;
const mutedToAccent = {
  color: {
    default: colors["--ink-muted"],
    ":active": colors["--accent"],
    [media.hover]: { ":hover": colors["--accent"], ":active": colors["--accent"] },
  },
} as const;
const underlineToAccent = {
  textDecorationColor: {
    default: colors["--ink-muted"],
    ":active": colors["--accent"],
    [media.hover]: { ":hover": colors["--accent"], ":active": colors["--accent"] },
  },
} as const;
const inheritToAccent = {
  color: {
    default: "inherit",
    ":active": colors["--accent"],
    [media.hover]: { ":hover": colors["--accent"], ":active": colors["--accent"] },
  },
} as const;

/** What the color of a link or a button changes to under the pointer. */
export const hover = stylex.create({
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

const underlineOnHover = {
  textDecoration: {
    default: "none",
    ":active": "underline",
    [media.hover]: { ":hover": "underline", ":active": "underline" },
  },
  textUnderlineOffset: {
    default: null,
    ":active": "3px",
    [media.hover]: { ":hover": "3px", ":active": "3px" },
  },
};

/** A press shows at once. Goes after `transition`, which would reset it. */
const instantPress = {
  transitionDuration: { default: null, ":active": "0s" },
};

/** Inline and stand-alone links. */
export const link = stylex.create({
  base: {
    color: {
      default: colors["--accent"],
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    fontWeight: 500,
    textDecoration: "underline",
    textDecorationColor: {
      default: `color-mix(in srgb, ${colors["--accent"]} 42%, transparent)`,
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    textUnderlineOffset: "3px",
    textDecorationThickness: {
      default: "1px",
      ":active": "2px",
    },
    transition: "color 150ms ease, text-decoration-color 150ms ease",
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
    },
    ...instantPress,
  },
  mono: {
    color: {
      default: colors["--ink"],
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    fontWeight: 600,
    textDecorationColor: {
      default: `color-mix(in srgb, ${colors["--accent"]} 50%, transparent)`,
      ":active": colors["--accent-hover"],
      [media.hover]: {
        ":hover": colors["--accent-hover"],
        ":active": colors["--accent-hover"],
      },
    },
    fontFamily: fonts["--font-mono"],
  },
  ink: {
    ...inkToAccent,
    ...underlineToAccent,
    textDecorationThickness: {
      default: "1px",
      ":active": "2px",
    },
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
    },
    ...instantPress,
  },
  title: {
    ...inheritToAccent,
    textDecoration: "none",
    transition: "color 150ms ease",
    ...instantPress,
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
    transition: "color 150ms ease",
    ...instantPress,
  },
  primary: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    color: colors["--accent"],
    ...underlineOnHover,
    whiteSpace: "nowrap",
    ...instantPress,
  },
  primaryBottomNav: {
    whiteSpace: "normal",
  },
  secondary: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    ...mutedToAccent,
    textDecoration: {
      default: "none",
      ":active": "underline",
    },
    transition: "color 150ms ease",
    textUnderlineOffset: {
      default: null,
      ":active": "3px",
    },
    ...instantPress,
  },
  listItem: {
    ...inkToAccent,
    fontWeight: 500,
    textDecoration: "underline",
    ...underlineToAccent,
    textUnderlineOffset: "3px",
    overflowWrap: "anywhere",
    transition: "color 150ms ease, text-decoration-color 150ms ease",
    textDecorationThickness: {
      default: null,
      ":active": "2px",
    },
    ...instantPress,
  },
  listItemSpaced: {
    marginInlineEnd: "0.5rem",
  },
});
