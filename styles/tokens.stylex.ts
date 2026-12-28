import * as stylex from "@stylexjs/stylex";

/**
 * Conditions for `stylex.create()`. Two of them on one property must not overlap with
 * different values, unless one is nested in the other: StyleX orders overlapping `em`
 * queries by their value, not by width. For three steps write `default`, `mdToLg` and
 * `lg`, never `default`, `md` and `lg`.
 * app/global.css, components/GridOverlay.css and app/page.tsx repeat some of these widths.
 */
export const media = stylex.defineConsts({
  sm: "@media (width >= 40em)",
  md: "@media (width >= 48em)",
  lg: "@media (width >= 64em)",
  belowSm: "@media (width < 40em)",
  belowMd: "@media (width < 48em)",
  belowLg: "@media (width < 64em)",
  mdToLg: "@media (48em <= width < 64em)",
  hover: "@media (hover: hover)",
  print: "@media print",
  screen: "@media screen",
  screenColors: "@media screen and (forced-colors: none)",
  forcedColors: "@media (forced-colors: active)",
  screenForcedColors: "@media screen and (forced-colors: active)",
  printOrForcedColors: "@media print, (forced-colors: active)",
  reducedMotion: "@media (prefers-reduced-motion: reduce)",
});

/** Browser features the layout adapts to. */
export const supports = stylex.defineConsts({
  textBoxTrim: "@supports (text-box-trim: trim-both)",
  noTextBoxTrim: "@supports not (text-box-trim: trim-both)",
  calcSize: "@supports (height: calc-size(auto, size))",
  noCalcSize: "@supports not (height: calc-size(auto, size))",
  textBoxTrimAndCalcSize:
    "@supports (text-box-trim: trim-both) and (height: calc-size(auto, size))",
  scrollTimeline: "@supports (animation-timeline: scroll())",
  noScrollTimeline: "@supports not (animation-timeline: scroll())",
  iosSafari: "@supports (-webkit-touch-callout: none)",
});

/* StyleX renames variables unless they start with "--". Plain CSS and the diagrams
   in content/ use these names directly, so they must stay. */

const MORE_CONTRAST = "@media screen and (prefers-contrast: more)";
const WEBKIT = "@supports (hanging-punctuation: first)";
/** Chrome 138+, Safari 26+, Firefox 155+ */
const PROGRESS = "@supports (opacity: progress(100vi, 20rem, 72rem))";

/**
 * Light and dark colors side by side: light-dark() follows color-scheme, see global.css.
 * Print is black on white.
 */
export const colors = stylex.defineVars({
  "--bg": {
    default: "light-dark(#f7f4ed, #141312)",
    [MORE_CONTRAST]: "light-dark(#f7f4ed, #0c0b0a)",
    [media.print]: "#ffffff",
  },
  "--surface": {
    default: "light-dark(#efebe1, #1d1b19)",
    [MORE_CONTRAST]: "light-dark(#efebe1, #171513)",
    [media.print]: "#f5f5f5",
  },
  "--surface-elevated": {
    default: "light-dark(#fcfbf8, #24211e)",
    [MORE_CONTRAST]: "light-dark(#fcfbf8, #201d1a)",
    [media.print]: "#ffffff",
  },
  "--ink": {
    default: "light-dark(#171614, #ebe5da)",
    [MORE_CONTRAST]: "light-dark(#000000, #ffffff)",
    [media.print]: "#000000",
  },
  "--ink-muted": {
    default: "light-dark(#524d46, #a8a095)",
    [MORE_CONTRAST]: "light-dark(#26231f, #ded8cd)",
    [media.print]: "#262626",
  },
  "--ink-faint": {
    default: "light-dark(#666057, #a0988d)",
    [MORE_CONTRAST]: "light-dark(#3b3732, #cbc3b7)",
    [media.print]: "#4a4a4a",
  },
  "--border": {
    default: "light-dark(rgba(23, 22, 20, 0.13), rgba(244, 239, 230, 0.13))",
    [MORE_CONTRAST]:
      "light-dark(rgba(0, 0, 0, 0.35), rgba(255, 255, 255, 0.32))",
    [media.print]: "rgba(0, 0, 0, 0.25)",
  },
  "--border-strong": {
    default: "light-dark(rgba(23, 22, 20, 0.28), rgba(244, 239, 230, 0.28))",
    [MORE_CONTRAST]:
      "light-dark(rgba(0, 0, 0, 0.65), rgba(255, 255, 255, 0.62))",
    [media.print]: "rgba(0, 0, 0, 0.6)",
  },
  // Heavy rules: full ink on paper, softened on the dark background
  "--rule-strong": {
    default: "light-dark(#171614, #aaa69e)",
    [MORE_CONTRAST]: "light-dark(#000000, #ffffff)",
    [media.print]: "#000000",
  },
  "--accent": {
    default: "light-dark(#a81e1e, #ed7368)",
    [MORE_CONTRAST]: "light-dark(#8c1212, #ff8e83)",
    [media.print]: "#000000",
  },
  "--accent-hover": {
    default: "light-dark(#871616, #f58b81)",
    [MORE_CONTRAST]: "light-dark(#690c0c, #ffaaa1)",
    [media.print]: "#000000",
  },
  "--accent-soft": {
    default: "light-dark(rgba(168, 30, 30, 0.08), rgba(237, 115, 104, 0.12))",
    [media.print]: "#f5f5f5",
  },
  "--pos": "light-dark(#146c37, #68d391)",
  "--pos-soft":
    "light-dark(rgba(20, 108, 55, 0.08), rgba(104, 211, 145, 0.13))",
  "--b-blue": "light-dark(#1d63b8, #6aa9f0)",
  "--b-blue-tint":
    "light-dark(rgba(29, 99, 184, 0.08), rgba(106, 169, 240, 0.16))",
  "--b-yellow": "light-dark(#d9a11b, #e8bd4a)",
  "--b-ochre": "light-dark(#9e6b06, #d48a3a)",
  "--b-ochre-ink": "light-dark(#8a5d04, #eba75e)",
  "--b-on-yellow": "#171614",
  "--scroll-shadow": "light-dark(rgba(23, 22, 20, 0.14), rgba(0, 0, 0, 0.45))",
  // Cover backdrop; the dark value matches the cover's brightness(0.85)
  "--cover-bg": "light-dark(#c8aa87, color-mix(in srgb, #c8aa87 85%, #000))",
});

/** A true geometric modular scale between the viewport widths --ds-min-w and --ds-max-w. */
export const fonts = stylex.defineVars({
  "--font-sans":
    'var(--font-ibm-plex-sans), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  "--font-mono":
    "var(--font-ibm-plex-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",

  // Viewport interpolation bounds: 320px (20rem) -> 1152px (72rem)
  "--ds-min-w": "20rem",
  "--ds-max-w": "72rem",

  // 4 core typographic constants: base (18 -> 20px) & geometric ratio (1.15 -> 1.22)
  "--ds-base-min": "1.125rem",
  "--ds-base-max": "1.25rem",
  "--ds-ratio-min": "1.15",
  "--ds-ratio-max": "1.22",

  // Fluid root baseline unit (1rlh): 30px (320px) -> 33px (1152px), integer px.
  // Slope 1.8029rem + 0.3606vi interpolates 30 -> 33px over 20 -> 72rem;
  // recompute it if --ds-rlh-min/max or viewport bounds change.
  "--ds-rlh-min": "1.875rem",
  "--ds-rlh-max": "2.0625rem",
  "--ds-rlh": () =>
    `round(nearest, clamp(${fonts["--ds-rlh-min"]}, 1.8029rem + 0.3606vi, ${fonts["--ds-rlh-max"]}), 1px)`,

  // Live scale: adjusting --ds-base-min/max or --ds-ratio-min/max recalculates every step.
  "--ds-t": {
    default: null,
    [PROGRESS]: "progress(100vi, var(--ds-min-w), var(--ds-max-w))",
  },
  "--ds-base": {
    default: null,
    [PROGRESS]:
      "calc(var(--ds-base-min) + (var(--ds-base-max) - var(--ds-base-min)) * var(--ds-t))",
  },
  "--ds-ratio": {
    default: null,
    [PROGRESS]:
      "calc(var(--ds-ratio-min) + (var(--ds-ratio-max) - var(--ds-ratio-min)) * var(--ds-t))",
  },

  // The steps are base * ratio^n. The default is a Utopia clamp() computed from it
  // (<1px max diff) for older Safari 18 / Firefox ESR without progress().
  "--ds-step--2": {
    default: "clamp(0.8398rem, 0.8548rem - 0.0208vi, 0.8507rem)", // 13.6 -> 13.4px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), -2))",
  },
  "--ds-step--1": {
    default: "clamp(0.9783rem, 0.9604rem + 0.0891vi, 1.0246rem)", // 15.7 -> 16.4px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), -1))",
  },
  "--ds-step-0": {
    default: "clamp(1.125rem, 1.0769rem + 0.2404vi, 1.25rem)", // 18.0 -> 20.0px
    [PROGRESS]: "var(--ds-base)",
  },
  "--ds-step-1": {
    default: "clamp(1.2937rem, 1.2048rem + 0.4447vi, 1.525rem)", // 20.7 -> 24.4px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), 1))",
  },
  "--ds-step-2": {
    default: "clamp(1.4878rem, 1.3445rem + 0.7167vi, 1.8605rem)", // 23.8 -> 29.8px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), 2))",
  },
  "--ds-step-3": {
    default: "clamp(1.711rem, 1.4961rem + 1.0747vi, 2.2698rem)", // 27.4 -> 36.3px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), 3))",
  },
  "--ds-step-4": {
    default: "clamp(1.9676rem, 1.6593rem + 1.5414vi, 2.7692rem)", // 31.5 -> 44.3px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), 4))",
  },
  "--ds-step-5": {
    default: "clamp(2.2628rem, 1.8337rem + 2.1454vi, 3.3784rem)", // 36.2 -> 54.1px
    [PROGRESS]: "calc(var(--ds-base) * pow(var(--ds-ratio), 5))",
  },
});

export const sizes = stylex.defineVars({
  "--ds-container": () => fonts["--ds-max-w"],
  "--ds-gutter": "1.5rem",
  // px bounds so large root font doesn't squeeze text
  "--ds-pad-x": "clamp(16px, 3vi, 24px)",
  // fluid 16 -> 32px over 320 -> 1152px, px bounds match --ds-pad-x
  "--ds-card-pad": "clamp(16px, 9.85px + 1.9231vi, 32px)",

  // Reading measure: 56ch of body text. 1ch is the width of "0" (0.6em in
  // IBM Plex Sans), so this is ~70 Czech characters per line. Shared by text,
  // headings and quotes so they end on one right edge.
  "--ds-measure": () => `calc(${fonts["--ds-step-0"]} * 33.6)`,

  // Date column of news lists: 3 of the 12 columns of a full-width page, so titles start
  // on the 4th. Fixed, because 3 columns are too narrow for the dates on smaller screens.
  "--ds-date-col": "16.125rem",

  // Integer vertical rhythm currency (any paired half-steps sum to integer 1rlh)
  "--v-1": "1rlh",
  "--v-2": "2rlh",
  "--v-3": "3rlh",
  "--v-4": "4rlh",

  // Baseline-lock padding (1rlh - 1cap), rounded to the 1/64px layout unit the
  // way the engine rounds the trimmed text box, so n locked blocks add up to
  // exactly n rlh instead of drifting 1/64px per block. 1cap resolves where it
  // is used, on each text element. DPR 2 and 3 screens round the box finer;
  // --bl-snap keeps that from adding up. Without text-box-trim nothing is
  // trimmed, so there is nothing to make up for.
  "--bl-lock": {
    default: "0px",
    [supports.textBoxTrim]: {
      default: "round(nearest, 1rlh - 1cap, 0.015625px)",
      // WebKit rounds the trimmed text box the other way. hanging-punctuation is
      // a standard property only WebKit ships, so it marks WebKit here.
      [WEBKIT]: "round(up, 1rlh - 1cap, 0.015625px)",
    },
  },

  // Block snap: a height that rounds a block up to whole rlh. Not in print.
  "--bl-snap": {
    default: "auto",
    [media.screen]: {
      default: "auto",
      [supports.calcSize]: "calc-size(auto, round(up, size - 0.5px, 1rlh))",
    },
  },
});

/**
 * 0px-height inset rules. Rules and frames on the grid never use a top or
 * bottom border: on a fractional-DPR screen (Android, Windows at 125-150 %)
 * the browser snaps a border to whole device pixels (1px is 0.711px at DPR
 * 2.8125), while the padding beside it still subtracts a whole pixel, so
 * every bordered box moved the text below it up and off the grid. A shadow
 * takes no layout height. Where the old border's pixel was part of the
 * rhythm, it stays as padding, which is never snapped, and a frame draws its
 * ring in it (see `disclosure.box`).
 */
export const rules = stylex.defineVars({
  "--rule-top": () => `inset 0 1px 0 ${colors["--border"]}`,
  "--rule-top-med": () => `inset 0 1px 0 ${colors["--border-strong"]}`,
  "--rule-top-strong": () => `inset 0 2px 0 ${colors["--rule-strong"]}`,
  "--rule-bottom": () => `inset 0 -1px 0 ${colors["--border"]}`,
  "--rule-bottom-med": () => `inset 0 -1px 0 ${colors["--border-strong"]}`,
  // A separator drawn just under its box, on the grid row where the next
  // line starts (as the grid overlay and text baselines do); 0px layout height
  "--rule-under": () => `0 1px 0 ${colors["--border"]}`,
  "--rule-under-med": () => `0 1px 0 ${colors["--border-strong"]}`,
  "--rule-under-strong": () => `0 2px 0 ${colors["--rule-strong"]}`,
  "--rule-box": () => `inset 0 0 0 1px ${colors["--border"]}`,
  // Shadows at both edges of a scroller (the last two), covered by the first two at its ends
  "--scroll-edges": () =>
    `linear-gradient(to right, ${colors["--surface-elevated"]}, ${colors["--surface-elevated"]}), linear-gradient(to right, ${colors["--surface-elevated"]}, ${colors["--surface-elevated"]}), linear-gradient(to right, ${colors["--scroll-shadow"]}, transparent), linear-gradient(to left, ${colors["--scroll-shadow"]}, transparent)`,
  // An empty entry for a shadow list whose rules switch off one by one
  "--no-rule": "0 0 transparent",
});
