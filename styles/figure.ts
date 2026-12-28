import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

const WIDE = "@container (width >= 60rem)";
const COARSE = "@media (pointer: coarse)";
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
    display: "flex",
    alignItems: "center",
    justifyContent: { default: null, [WIDE]: { [media.screen]: "center" } },
    aspectRatio: { default: null, [WIDE]: { [media.screen]: "5 / 2" } },
    width: "100%",
    height: {
      default: "round(up, var(--ds-figure-h), 1rlh)",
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
    height: { default: "round(nearest, 40cqi, 1rlh)", [media.print]: "auto" },
    aspectRatio: { default: null, [WIDE]: "5 / 2", [media.print]: "5 / 2" },
    justifyContent: "center",
    overflowX: "hidden",
    maskImage: "none",
    animationName: "none",
  },
  // Pure rem, so browser zoom enlarges the text in the artwork.
  svg: {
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

/** Buttons that set a diagram to a prepared state. */
export const presets = stylex.create({
  group: {
    maxWidth: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.4rem",
  },
  // Diagrams override the side padding on a phone where their labels would leave ragged rows.
  button: {
    flex: { default: null, [media.belowSm]: "1 1 auto" },
    minWidth: 0,
    maxWidth: "100%",
    padding: { default: "0.32rem 0.36rem", [media.sm]: "0.3rem 0.6rem" },
    borderWidth: "1.5px",
    borderStyle: "solid",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1.25,
    textAlign: "center",
    overflowWrap: "break-word",
    cursor: "pointer",
    transition:
      "border-color 160ms ease, background-color 160ms ease, color 160ms ease",
  },
  buttonIdle: {
    borderColor: {
      default: colors["--border-strong"],
      ":active": colors["--b-blue"],
      [media.hover]: {
        ":hover": colors["--ink"],
        ":active": colors["--b-blue"],
      },
    },
    backgroundColor: {
      default: colors["--surface-elevated"],
      ":active": colors["--b-blue-tint"],
    },
    color: { default: colors["--ink"], ":active": colors["--b-blue"] },
  },
  buttonActive: {
    borderColor: {
      default: colors["--b-blue"],
      [media.forcedColors]: "Highlight",
    },
    backgroundColor: colors["--surface"],
    color: colors["--b-blue"],
  },
});
