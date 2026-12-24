import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, rules, sizes, supports } from "@/styles/tokens.stylex";

const darkScheme = "@media (prefers-color-scheme: dark)";
const inDarkTheme = ":is(.dark *)";
// Without JavaScript <html> has no theme class and the system scheme decides.
const notInLightTheme = ":is(:root:not(.light) *)";

export const hero = stylex.create({
  // Marked with stylex.defaultMarker() for the open state of portrait.
  root: {
    rowGap: 0,
    paddingBlockEnd: sizes["--v-2"],
  },
  eyebrow: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    gridRow: {
      default: null,
      [media.lg]: "1",
    },
  },
  statement: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    containerType: "inline-size",
    maxWidth: {
      default: sizes["--ds-measure"],
      [media.lg]: "none",
    },
    gridRow: {
      default: null,
      [media.lg]: "2",
    },
  },
  lead: {
    marginBlockStart: sizes["--v-1"],
  },
  // Phones and tablets show the avatar beside the byline, desktop the portrait.
  // The portrait spans all 3 rows: its top meets the eyebrow cap height, its
  // bottom the byline baseline. 17rem keeps it in column 12, clear of column 8.
  portrait: {
    display: {
      default: "none",
      [media.lg]: "block",
    },
    position: "relative",
    // An open definition must not stretch the portrait. HeroHeading measures
    // the closed height, the fallback holds until then.
    alignSelf: {
      default: "stretch",
      [media.lg]: {
        [stylex.when.ancestor(':has([aria-expanded="true"])')]: "start",
      },
    },
    height: {
      default: null,
      [media.lg]: {
        [stylex.when.ancestor(':has([aria-expanded="true"])')]:
          "var(--ds-portrait-locked-h, calc(10.5rlh + 0.5cap))",
        [supports.textBoxTrim]: {
          [stylex.when.ancestor(':has([aria-expanded="true"])')]:
            "var(--ds-portrait-locked-h, calc(10rlh + 1cap))",
        },
      },
    },
    gridColumn: {
      default: null,
      [media.lg]: "9 / span 4",
    },
    gridRow: {
      default: null,
      [media.lg]: "1 / span 3",
    },
    justifySelf: {
      default: null,
      [media.lg]: "end",
    },
    width: {
      default: null,
      [media.lg]: "100%",
    },
    maxWidth: {
      default: null,
      [media.lg]: "17rem",
    },
    fontFamily: {
      default: null,
      [media.lg]: fonts["--font-mono"],
    },
    fontSize: {
      default: null,
      [media.lg]: fonts["--ds-step--2"],
    },
    fontWeight: {
      default: null,
      [media.lg]: "600",
    },
    marginBlockStart: {
      default: null,
      [media.lg]: {
        default: "calc((1rlh - 1cap) / 2)",
        [supports.textBoxTrim]: sizes["--bl-lock"],
      },
    },
  },
  portraitFrame: {
    position: "absolute",
    inset: 0,
    containerType: "size",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "flex-end",
  },
  portraitPicture: {
    width: "min(100cqw, calc(100cqh * 4 / 5))",
    aspectRatio: "4 / 5",
    overflow: "hidden",
  },
  // A flex container is not trimmed, so below 64em the trim moves to the text
  // beside the avatar: its baselines stay on the 1rlh grid.
  byline: {
    textBox: {
      default: "normal",
      [media.lg]: "trim-both cap alphabetic",
    },
    paddingBlockStart: {
      default: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
      [media.belowLg]: {
        [supports.textBoxTrim]: 0,
      },
    },
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    marginBlockStart: sizes["--v-1"],
    display: {
      default: "flex",
      [media.lg]: "block",
    },
    alignItems: "flex-start",
    gap: "0.75rem",
    gridRow: {
      default: null,
      [media.lg]: "3",
    },
  },
  bylineText: {
    textBox: {
      default: "trim-both cap alphabetic",
      [media.lg]: "normal",
    },
    paddingBlockStart: {
      default: null,
      [media.belowLg]: {
        [supports.textBoxTrim]: sizes["--bl-lock"],
      },
    },
  },
  avatar: {
    flex: "none",
    display: {
      default: "block",
      [media.lg]: "none",
    },
    width: sizes["--v-2"],
    height: sizes["--v-2"],
    overflow: "hidden",
  },
  avatarPicture: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  lightOnly: {
    display: {
      default: "block",
      [inDarkTheme]: "none",
      [darkScheme]: { [notInLightTheme]: "none" },
      [media.print]: "block !important",
    },
  },
  darkOnly: {
    display: {
      default: "none",
      [inDarkTheme]: "block",
      [darkScheme]: { [notInLightTheme]: "block" },
      [media.print]: "none !important",
    },
  },
  // Each image holds two poses side by side, the browser picks one at random.
  image: {
    display: "block",
    width: "200%",
    maxWidth: "none",
    height: "100%",
    translate: stylex.firstThatWorks("random(--ds-hero-pose, -50%, 0%, 50%) 0", "0% 0"),
  },
});

export const latest = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.lg]: "minmax(0, 1fr) auto",
    },
    rowGap: {
      default: 0,
      [media.print]: "0.35rem",
    },
    paddingBlock: {
      default: `0 ${sizes["--v-1"]}`,
      [media.print]: "0.75rem",
      [media.screen]: {
        [supports.noTextBoxTrim]: "0.5rlh",
      },
    },
    columnGap: {
      default: null,
      [media.lg]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.lg]: "start",
    },
  },
  list: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    rowGap: {
      default: 0,
      [media.print]: "0.35rem",
    },
    minWidth: 0,
  },
  row: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "16.5rem minmax(0, 1fr)",
    },
    minWidth: 0,
    columnGap: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.belowMd]: {
        [media.print]: "baseline",
      },
      [media.md]: {
        default: "start",
        [media.print]: "baseline",
      },
    },
  },
  // Trimmed on screen, plain text lines in print.
  printUntrimmed: {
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
      [media.print]: 0,
    },
  },
  // A hit box of at least 1rlh, shifted 0.25rlh down: descenders and taps just
  // below the baseline stay inside while the baselines keep the 1rlh grid.
  hitBox: {
    "--bl-pad": {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "-0.25rlh",
      },
    },
    marginBlock: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "0.25rlh -0.25rlh",
      },
    },
    paddingBlockEnd: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "0.25rlh",
      },
    },
    "::after": {
      insetBlock: {
        default: null,
        [media.screen]: {
          [supports.textBoxTrim]: {
            ":focus-visible": `calc(${sizes["--bl-lock"]} - 0.25rlh - 0.25em) calc(0.25rlh - 0.3em)`,
          },
        },
      },
    },
  },
  title: {
    textWrap: "balance",
    display: "block",
    justifySelf: "start",
    minWidth: 0,
    fontSize: fonts["--ds-step-0"],
  },
  all: {
    justifySelf: {
      default: "start",
      [media.lg]: "end",
    },
  },
});

export const section = stylex.create({
  head: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    justifyContent: "space-between",
    columnGap: sizes["--ds-gutter"],
  },
  headRuled: {
    paddingBlockEnd: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
  },
  headActions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "1rem",
    rowGap: 0,
  },
  // On top of link.action.
  mutedAction: {
    textDecoration: {
      default: "none",
      ":active": "underline",
    },
  },
});

export const card = stylex.create({
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: sizes["--v-1"],
  },
  root: {
    background: colors["--surface-elevated"],
    transition: "box-shadow 150ms ease",
    "--box-border": {
      default: null,
      [media.hover]: {
        ":hover": colors["--border-strong"],
      },
    },
  },
  flagship: {
    boxShadow: "none",
    position: "relative",
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.lg]: "repeat(12, minmax(0, 1fr))",
    },
    "--box-edge": `inset 0 2px 0 ${colors["--rule-strong"]}`,
    columnGap: {
      default: null,
      [media.lg]: sizes["--ds-gutter"],
    },
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--rule-strong"],
    // The frame sits above the opaque banner, so its rules are never painted over.
    "::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      boxShadow: `var(--box-edge), inset 0 0 0 1px var(--box-border, ${colors["--border"]})`,
      transition: "box-shadow 150ms ease",
      display: {
        default: null,
        [media.printOrForcedColors]: "none",
      },
    },
  },
  row: {
    display: "flex",
    flexDirection: {
      default: "column",
      [media.md]: "row",
    },
    justifyContent: "space-between",
    gap: sizes["--v-1"],
    alignItems: {
      default: null,
      [media.md]: "flex-end",
    },
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
    pageBreakInside: {
      default: null,
      [media.print]: "avoid",
    },
    paddingInline: sizes["--ds-card-pad"],
  },
  rowCopy: {
    maxWidth: sizes["--ds-measure"],
  },
  // Trimmed text leaves (1rlh - 1cap) above its caps and 0 below its baseline.

  body: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gridColumn: {
      default: null,
      [media.lg]: "1 / span 6",
    },
    paddingInlineStart: sizes["--ds-card-pad"],
    paddingInlineEnd: {
      default: sizes["--ds-card-pad"],
      [media.lg]: 0,
    },
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "1rem",
    marginBlockStart: sizes["--v-1"],
  },
  companion: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 6",
    },
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 0,
    background: colors["--surface"],
    boxShadow: {
      default: rules["--rule-top"],
      [media.printOrForcedColors]: "none",
    },
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border-strong"],
    marginInlineEnd: {
      default: null,
      [media.lg]: `calc(-1 * ${sizes["--ds-gutter"]})`,
    },
    paddingInlineStart: sizes["--ds-card-pad"],
    paddingInlineEnd: {
      default: sizes["--ds-card-pad"],
      [media.lg]: sizes["--ds-gutter"],
    },
  },
  companionCopy: {
    width: "100%",
    maxWidth: sizes["--ds-measure"],
    minWidth: 0,
  },
  // Marked with stylex.defaultMarker() for bannerImage.
  banner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    containerType: "inline-size",
    background: colors["--cover-bg"],
    boxShadow: {
      default: null,
      [media.belowLg]: {
        default: rules["--rule-top"],
        [media.printOrForcedColors]: "none",
      },
      [media.lg]: {
        default: `inset 1px 0 0 ${colors["--border"]}`,
        [media.printOrForcedColors]: "none",
      },
    },
    overflow: "hidden",
    borderTopWidth: { default: 0, [media.belowLg]: { [media.printOrForcedColors]: "1px" } },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
    gridColumn: {
      default: null,
      [media.lg]: "7 / span 6",
    },
    gridRow: {
      default: null,
      [media.lg]: "1 / span 2",
    },
    borderLeftWidth: { default: 0, [media.lg]: { [media.printOrForcedColors]: "1px" } },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--border"],
  },
  bannerImage: {
    display: "block",
    width: {
      default: "100%",
      [media.lg]: "130%",
    },
    height: {
      default: "round(nearest, 40cqi, 1rlh)",
      [media.lg]: "auto",
    },
    objectFit: "contain",
    objectPosition: "center",
    transition: "opacity 150ms ease",
    opacity: {
      default: null,
      [stylex.when.ancestor(":active")]: "0.84",
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "0.92",
        [stylex.when.ancestor(":active")]: "0.84",
      },
    },
    transitionDuration: {
      default: null,
      [stylex.when.ancestor(":active")]: "0s",
    },
    // The light raster cover glares on the dark background.
    filter: {
      default: null,
      [inDarkTheme]: "brightness(0.85)",
      [darkScheme]: { [notInLightTheme]: "brightness(0.85)" },
      [media.print]: "none !important",
    },
    maxWidth: {
      default: null,
      [media.lg]: "none",
    },
    flexShrink: {
      default: null,
      [media.lg]: 0,
    },
  },
});

export const book = stylex.create({
  column: {
    gridColumn: {
      default: "1 / -1",
      [media.md]: "1 / span 7",
    },
    display: "flex",
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    gap: {
      default: sizes["--v-1"],
      [media.sm]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.sm]: "flex-start",
    },
  },
  copy: {
    flex: "1",
    minWidth: 0,
  },
  nextParagraph: {
    marginBlockStart: sizes["--v-1"],
  },
  cover: {
    display: "block",
    width: sizes["--v-4"],
    height: sizes["--v-4"],
    flexShrink: 0,
    background: colors["--surface"],
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    transition: "opacity 150ms ease",
    marginBlockStart: {
      default: null,
      [media.sm]: sizes["--v-1"],
    },
    opacity: {
      default: null,
      ":active": "0.8",
      [media.hover]: {
        ":hover": "0.9",
        ":active": "0.8",
      },
    },
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
});

export const links = stylex.create({
  column: {
    gridColumn: {
      default: "1 / -1",
      [media.md]: "8 / span 5",
    },
    paddingBlockStart: {
      default: sizes["--v-1"],
      [media.md]: 0,
    },
    boxShadow: {
      default: null,
      [media.belowMd]: {
        default: rules["--rule-top"],
        [media.printOrForcedColors]: "none",
      },
    },
    paddingInlineStart: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    borderLeftWidth: { default: 0, [media.md]: "1px" },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--border"],
    borderTopWidth: { default: 0, [media.belowMd]: { [media.printOrForcedColors]: "1px" } },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  item: {
    display: "block",
  },
  // A smaller inline box with the inherited 1rlh leading sits lower and grows
  // its line by 0.5px. A line height of 1 keeps it inside.
  note: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: 1,
    color: colors["--ink-muted"],
  },
});
