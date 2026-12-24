import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, rules, sizes, supports } from "@/styles/tokens.stylex";

/** Landscape phones, 200% zoom, or an enlarged root font on a phone. */
const SHORT = "@media (height <= 34em), (width <= 19em)";
/** A phone with an enlarged root font, e.g. 390px at 24px. */
const NARROW = "@media (width <= 19em)";

// The first column of the household table sticks on phones, but not below 19em,
// where it would take half the viewport.
const STICKY_COLUMN = "@media (19em < width < 48em)";
const STICKY_COLUMN_SCREEN = "@media screen and (19em < width < 48em)";
const STICKY_COLUMN_COLORS = "@media screen and (forced-colors: none) and (19em < width < 48em)";
const STICKY_COLUMN_FORCED = "@media screen and (forced-colors: active) and (19em < width < 48em)";
// On narrower phones a rate such as "45,1 % → 25,0 %" fills all the space next to
// the first column, so the fade would always cover some digits.
const STICKY_COLUMN_FADE = "@media screen and (forced-colors: none) and (22.5em <= width < 48em)";

const CELL_PADDING_X = "var(--calc-cell-x)";
const RULE_ABOVE = `linear-gradient(to bottom, ${colors["--border-strong"]} 1px, transparent 1px)`;
const RULE_BELOW = `linear-gradient(to top, ${colors["--border"]} 1px, transparent 1px)`;
const RULE_BELOW_MEDIUM = `linear-gradient(to top, ${colors["--border-strong"]} 1px, transparent 1px)`;
const RULE_BELOW_STRONG = `linear-gradient(to top, ${colors["--rule-strong"]} 2px, transparent 2px)`;
const RULE_ABOVE_STRONG = `linear-gradient(to bottom, ${colors["--rule-strong"]} 2px, transparent 2px)`;

/** An inset ring or a background draws the frame on screen, print and forced colors need a border. */
const framed = {
  borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderStyle: "solid",
  borderColor: colors["--border-strong"],
} as const;

/** A press shows at once. Goes after `transition`, which would reset it. */
const instantPress = {
  transitionDuration: { default: null, ":active": "0s" },
} as const;

/** The focus outline inside, above the neighbours. */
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

/** Marks what is selected or open in forced colors. Focus is a thicker ring further inside. */
const markedOutline = {
  outline: {
    default: null,
    [media.forcedColors]: {
      default: "1px solid Highlight",
      ":focus-visible": "2px solid Highlight",
    },
  },
  outlineOffset: {
    default: null,
    ":focus-visible": "-2px",
    [media.forcedColors]: {
      default: "-3px",
      ":focus-visible": "-5px",
    },
  },
} as const;

const smallText = {
  fontSize: fonts["--ds-step--2"],
  lineHeight: {
    default: sizes["--v-1"],
    [media.screen]: {
      [supports.textBoxTrimAndCalcSize]: "1.4",
    },
  },
} as const;

const tableLabel = {
  padding: `0 ${CELL_PADDING_X}`,
  height: sizes["--v-1"],
  lineHeight: sizes["--v-1"],
  borderWidth: 0,
  fontFamily: fonts["--font-mono"],
  fontSize: fonts["--ds-step--2"],
  fontWeight: 700,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  textAlign: "left",
  whiteSpace: "nowrap",
} as const;

const fourCards = {
  display: "grid",
  gridTemplateColumns: {
    default: "minmax(0, 1fr)",
    "@media (22em < width < 52em)": "repeat(2, minmax(0, 1fr))",
    "@media (width >= 52em)": "repeat(4, minmax(0, 1fr))",
  },
  columnGap: "0.75rem",
  rowGap: sizes["--v-1"],
} as const;

/** The blue bar at the left edge, where shadows and backgrounds are gone. */
const markedLeft = {
  borderLeftWidth: { default: 0, [media.printOrForcedColors]: "3px" },
  borderLeftStyle: "solid",
  borderLeftColor: {
    default: null,
    [media.screenForcedColors]: "Highlight",
    [media.print]: colors["--ink"],
  },
} as const;

/** The rule below, where shadows are gone. */
const ruledBelow = {
  borderBottomWidth: { default: 0, [media.printOrForcedColors]: "1px" },
  borderBottomStyle: "solid",
  borderBottomColor: colors["--border-strong"],
} as const;

const blueOnPress = {
  boxShadow: {
    default: null,
    [media.screenColors]: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      ":active": `inset 0 0 0 1px ${colors["--b-blue"]}`,
      [media.hover]: {
        ":hover": `inset 0 0 0 1px ${colors["--ink"]}`,
        ":active": `inset 0 0 0 1px ${colors["--b-blue"]}`,
      },
    },
  },
  backgroundColor: {
    default: null,
    ":active": colors["--b-blue-tint"],
  },
  color: {
    default: colors["--ink"],
    ":active": colors["--b-blue"],
  },
} as const;

const smallButton = {
  alignItems: "center",
  justifyContent: "center",
  minHeight: sizes["--v-1"],
  paddingBlock: 0,
  ...framed,
  background: colors["--bg"],
  fontSize: fonts["--ds-step--2"],
  fontWeight: 600,
  lineHeight: sizes["--v-1"],
  cursor: "pointer",
  transition: "box-shadow 140ms ease, background-color 140ms ease, color 140ms ease",
  ...instantPress,
} as const;

/** The buttons of the sticky panel. */
const dockControl = {
  alignItems: "center",
  background: colors["--surface-elevated"],
  cursor: "pointer",
  transition: "background-color 140ms ease, color 140ms ease",
  ...instantPress,
  ...focusInside,
} as const;

const dockButton = {
  ...dockControl,
  display: "inline-flex",
  fontFamily: fonts["--font-sans"],
  fontSize: fonts["--ds-step--2"],
  lineHeight: 1.25,
  whiteSpace: "nowrap",
} as const;

export const section = stylex.create({
  root: {
    "--calc-pos": colors["--pos"],
    "--calc-pos-bg": colors["--pos-soft"],
    "--calc-neg": colors["--accent"],
    "--calc-neg-bg": colors["--accent-soft"],
    "--calc-header-h": {
      default: sizes["--v-3"],
      [media.md]: sizes["--v-2"],
    },
    // Height of the sticky panel, 0px where it does not stick.
    "--calc-dock-h": {
      default: sizes["--v-3"],
      [SHORT]: "0px",
      "@media (36em <= width < 48em)": {
        default: sizes["--v-2"],
        [SHORT]: "0px",
      },
      [media.md]: {
        default: "5rlh",
        [SHORT]: "0px",
      },
    },
    marginBlock: `${sizes["--v-2"]} 0`,
    scrollMarginTop: "var(--calc-header-h)",
    height: sizes["--bl-snap"],
  },
  anchor: {
    scrollMarginTop: {
      default: sizes["--v-2"],
      [media.belowMd]: sizes["--v-3"],
    },
  },
  title: {
    minWidth: 0,
  },
  strong: {
    color: colors["--ink"],
    fontWeight: 650,
  },
  // Everything the sticky panel travels over.
  liveScope: {
    marginBlockEnd: sizes["--v-2"],
  },
  auditNotes: {
    height: sizes["--bl-snap"],
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
  auditNote: {
    maxWidth: sizes["--ds-measure"],
  },
});

/** Colors of computed values. Use after the style of the value. */
export const tone = stylex.create({
  pos: { color: "var(--calc-pos)" },
  neg: { color: "var(--calc-neg)" },
  blue: { color: colors["--b-blue"] },
  muted: { color: colors["--ink-muted"] },
});

export const guide = stylex.create({
  root: {
    maxWidth: sizes["--ds-measure"],
    marginBlock: sizes["--v-1"],
  },
  actions: {
    display: {
      default: "flex",
      [media.md]: "none",
    },
    flexWrap: "wrap",
    marginBlockStart: sizes["--v-1"],
  },
  copyButton: {
    backgroundColor: {
      default: colors["--surface-elevated"],
      ":active": colors["--accent-soft"],
    },
  },
  list: {
    maxWidth: sizes["--ds-measure"],
    marginBlock: sizes["--v-1"],
    paddingInlineStart: "1.5rem",
    listStyleType: "square",
    fontSize: fonts["--ds-step-0"],
    lineHeight: sizes["--v-1"],
    color: colors["--ink-muted"],
    textWrap: "pretty",
  },
  listItem: {
    "::marker": {
      color: colors["--accent"],
    },
  },
  scenarios: {
    height: sizes["--bl-snap"],
    marginBlock: sizes["--v-1"],
    paddingBlock: "0.5rlh",
    paddingInline: {
      default: "1rem",
      "@media (width <= 28em)": "0.75rem",
    },
    ...framed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--surface"],
  },
  scenariosIntro: {
    marginBlockStart: "0.25rlh",
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.45,
    color: colors["--ink-muted"],
    textWrap: "pretty",
  },
  scenarioList: {
    marginBlockStart: "0.5rlh",
  },
  scenario: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr) auto",
      "@media (width <= 28em)": "minmax(0, 1fr)",
    },
    columnGap: "1rem",
    rowGap: {
      default: null,
      "@media (width <= 28em)": "0.5rlh",
    },
    alignItems: "start",
    paddingBlockStart: {
      default: "0.5rlh",
      ":first-child": 0,
    },
    paddingBlockEnd: {
      default: "0.5rlh",
      ":last-child": 0,
    },
    boxShadow: {
      default: rules["--rule-bottom"],
      ":last-child": "none",
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: { ":not(:last-child)": "1px" } },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  scenarioText: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: 1.45,
    color: colors["--ink-muted"],
    textWrap: "pretty",
    fontVariantNumeric: "tabular-nums",
  },
  scenarioButton: {
    display: {
      default: "inline-flex",
      [media.print]: "none",
    },
    ...smallButton,
    justifySelf: {
      default: null,
      "@media (width <= 28em)": "start",
    },
    minWidth: {
      default: "5.75rem",
      "@media (width <= 28em)": 0,
    },
    paddingInline: "0.65rem",
    fontFamily: fonts["--font-sans"],
    ...blueOnPress,
    whiteSpace: "nowrap",
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
    scrollMarginTop: "var(--calc-dock-h)",
  },
  scenarioButtonActive: {
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.screenForcedColors]: "Highlight",
      [media.print]: colors["--border-strong"],
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--b-blue-tint"],
    color: colors["--b-blue"],
    transitionDuration: null,
    outline: {
      default: null,
      [media.forcedColors]: "2px solid Highlight",
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
      [media.forcedColors]: {
        default: "-4px",
        ":focus-visible": "-2px",
      },
    },
  },
});

/** The sticky panel with the live budget and the seven sliders. */
export const deck = stylex.create({
  root: {
    position: {
      default: "sticky",
      [SHORT]: "static",
      [media.print]: "static",
    },
    top: "var(--calc-header-h)",
    zIndex: 5,
    height: {
      default: "var(--calc-dock-h)",
      [SHORT]: sizes["--bl-snap"],
      [media.print]: "auto",
    },
    overflow: {
      default: "hidden",
      [SHORT]: "visible",
      [media.print]: "visible",
    },
    padding: {
      default: "1px 1px 2px",
      [media.printOrForcedColors]: 0,
    },
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.screenForcedColors]: "CanvasText",
      [media.print]: colors["--border-strong"],
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}, inset 0 -2px 0 ${colors["--border-strong"]}, 0 6px 16px -6px color-mix(in srgb, ${colors["--ink"]} 18%, transparent)`,
      [media.printOrForcedColors]: "none",
    },
    background: {
      default: colors["--surface"],
      [media.forcedColors]: "Canvas",
    },
    marginBlockEnd: sizes["--v-1"],
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
  },
  // The parameter picker is open. It exists only below 48em.
  rootOpen: {
    height: {
      default: "auto",
      [media.md]: {
        default: "var(--calc-dock-h)",
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    overflow: {
      default: "visible",
      [media.md]: {
        default: "hidden",
        [SHORT]: "visible",
        [media.print]: "visible",
      },
    },
  },
  status: {
    display: "flex",
    flexWrap: {
      default: null,
      [SHORT]: "wrap",
    },
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: "0.5rem",
    height: {
      default: `calc(${sizes["--v-2"]} - 1px)`,
      [SHORT]: "auto",
      "@media (width >= 36em)": {
        default: `calc(${sizes["--v-1"]} - 1px)`,
        [SHORT]: "auto",
      },
    },
    minHeight: {
      default: null,
      [SHORT]: sizes["--v-1"],
    },
    paddingInline: {
      default: "0.5rem",
      "@media (24em <= width < 48em)": "0.75rem",
      [media.md]: "1rem",
    },
    boxShadow: {
      default: rules["--rule-bottom"],
      [media.printOrForcedColors]: "none",
    },
    ...ruledBelow,
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.25,
    color: colors["--ink-muted"],
    fontVariantNumeric: "tabular-nums",
    whiteSpace: {
      default: "nowrap",
      [SHORT]: "normal",
    },
    overflow: "hidden",
  },
  metrics: {
    display: "flex",
    flexWrap: {
      default: "wrap",
      "@media (width >= 36em)": {
        default: "nowrap",
        [SHORT]: "wrap",
      },
    },
    alignItems: "center",
    alignContent: "center",
    justifyContent: {
      default: "space-between",
      "@media (width >= 24em)": "flex-start",
    },
    rowGap: {
      default: "0.15rem",
      "@media (width >= 36em)": 0,
    },
    columnGap: "0.35rem",
    flex: {
      default: "1 1 auto",
      [media.md]: "0 1 auto",
    },
    minWidth: 0,
  },
  metric: {
    minWidth: 0,
    whiteSpace: "nowrap",
  },
  // On its own line below the two other metrics until all three fit.
  metricPeople: {
    order: {
      default: "3",
      "@media (width >= 36em)": 0,
    },
    flexBasis: {
      default: "100%",
      "@media (width >= 36em)": "auto",
    },
  },
  metricValue: {
    fontFamily: fonts["--font-mono"],
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
    color: colors["--ink"],
  },
  metricLong: {
    display: {
      default: "none",
      "@media (width >= 56em)": "inline",
    },
  },
  separator: {
    display: {
      default: "none",
      "@media (width >= 24em)": "inline",
    },
    color: colors["--ink-faint"],
  },
  separatorPeople: {
    display: {
      default: "none",
      "@media (width >= 36em)": "inline",
    },
  },
  marginalRate: {
    display: {
      default: "none",
      "@media (width >= 56em)": "block",
    },
    whiteSpace: "nowrap",
  },
  // 4 × 2: seven sliders and the buttons.
  sliders: {
    display: {
      default: "none",
      [media.md]: "grid",
      [media.print]: "grid",
    },
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gridTemplateRows: {
      default: null,
      [media.md]: {
        default: `${sizes["--v-2"]} calc(${sizes["--v-2"]} - 2px)`,
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    columnGap: "1rem",
    height: {
      default: null,
      [media.md]: {
        default: `calc(${sizes["--v-4"]} - 2px)`,
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    paddingInline: {
      default: null,
      [media.md]: "1rem",
    },
    // The rule between the two rows.
    backgroundImage: {
      default: null,
      [media.md]: {
        default: `linear-gradient(to bottom, ${colors["--border"]} 1px, transparent 1px)`,
        [media.printOrForcedColors]: "none",
      },
    },
    backgroundSize: "100% 1px",
    backgroundPosition: `0 ${sizes["--v-2"]}`,
    backgroundRepeat: "no-repeat",
  },
  slider: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    height: {
      default: "100%",
      [media.print]: "auto",
    },
    borderTopWidth: { default: 0, [media.printOrForcedColors]: { ":nth-child(n + 5)": "1px" } },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  sliderHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.35rem",
    height: sizes["--v-1"],
    lineHeight: 1.35,
  },
  sliderTitle: {
    display: "block",
    minWidth: 0,
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1.35,
    color: colors["--ink"],
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  sliderValue: {
    display: "block",
    flexShrink: 0,
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.35,
    color: colors["--b-blue"],
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  sliderRange: {
    display: {
      default: null,
      [media.print]: "none",
    },
    flex: "1 1 0",
    height: "auto",
    outlineOffset: {
      default: null,
      ":focus-visible": "-3px",
    },
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "4px",
    height: {
      default: "100%",
      [SHORT]: "auto",
    },
    paddingBlock: {
      default: "4px",
      [SHORT]: "0.25rlh",
    },
    minWidth: 0,
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  actionButton: {
    ...dockButton,
    justifyContent: "center",
    flex: "1 1 0",
    width: "100%",
    minHeight: {
      default: 0,
      [SHORT]: sizes["--v-1"],
    },
    padding: "0 0.4rem",
    ...framed,
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
      [media.hover]: {
        ":hover": colors["--bg"],
        ":active": colors["--accent-soft"],
      },
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
    fontWeight: 600,
    color: {
      default: colors["--ink"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
      },
    },
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
});

/** Below 48em: one parameter with its slider, and a picker of all seven. */
export const mobileDeck = stylex.create({
  root: {
    display: {
      default: "flex",
      [media.md]: "none",
    },
    flexDirection: "column",
  },
  slider: {
    display: "flex",
    flexWrap: {
      default: null,
      [NARROW]: "wrap",
    },
    alignItems: "center",
    gap: {
      default: "0.5rem",
      [NARROW]: 0,
      "@media (width >= 24em)": "0.65rem",
    },
    height: {
      default: `calc(${sizes["--v-1"]} - 2px)`,
      [SHORT]: "auto",
    },
    minHeight: {
      default: null,
      [SHORT]: sizes["--v-1"],
    },
    paddingInlineEnd: {
      default: "0.5rem",
      [NARROW]: 0,
      "@media (width >= 24em)": "0.75rem",
    },
  },
  sliderOpen: {
    boxShadow: {
      default: rules["--rule-bottom"],
      [media.printOrForcedColors]: "none",
    },
    ...ruledBelow,
  },
  range: {
    flex: "1 1 auto",
    minWidth: 0,
    height: {
      default: "100%",
      [NARROW]: sizes["--v-1"],
    },
    paddingInline: {
      default: 0,
      [NARROW]: "0.5rem",
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "-3px",
    },
  },
  param: {
    ...dockButton,
    justifyContent: {
      default: null,
      [NARROW]: "space-between",
    },
    gap: {
      default: "0.25rem",
      "@media (width >= 24em)": "0.3rem",
    },
    width: {
      default: null,
      [NARROW]: "100%",
    },
    height: {
      default: "100%",
      [NARROW]: sizes["--v-1"],
    },
    paddingBlock: 0,
    paddingInline: {
      default: "0.45rem",
      "@media (width >= 24em)": "0.75rem",
    },
    borderWidth: 0,
    borderRightWidth: { default: 0, [media.forcedColors]: "1px" },
    borderRightStyle: "solid",
    borderRightColor: colors["--border-strong"],
    backgroundColor: {
      default: null,
      ":active": colors["--b-blue-tint"],
      [media.hover]: {
        ":hover": colors["--bg"],
        ":active": colors["--b-blue-tint"],
      },
    },
    boxShadow: {
      default: `inset -1px 0 0 ${colors["--border-strong"]}`,
      [NARROW]: {
        default: rules["--rule-bottom"],
        [media.printOrForcedColors]: "none",
      },
      [media.printOrForcedColors]: "none",
    },
    color: colors["--ink"],
    flexShrink: 0,
  },
  paramOpen: {
    backgroundColor: colors["--b-blue-tint"],
    borderRightWidth: { default: 0, [media.forcedColors]: "1px" },
    borderRightStyle: "solid",
    borderRightColor: "Highlight",
    ...markedOutline,
  },
  paramSeparator: {
    color: colors["--ink-faint"],
  },
  // The minimum widths keep the slider still while the value changes.
  paramValue: {
    display: "inline-block",
    minWidth: "8ch",
    fontFamily: fonts["--font-mono"],
    fontWeight: 700,
    color: colors["--b-blue"],
    fontVariantNumeric: "tabular-nums",
    textAlign: "right",
  },
  paramValuePct: {
    minWidth: "4ch",
  },
  paramChevron: {
    fontFamily: fonts["--font-mono"],
    color: colors["--ink-muted"],
    lineHeight: 1,
  },
  chips: {
    display: {
      default: "grid",
      ":is([hidden])": "none",
    },
    gridTemplateColumns: {
      default: "repeat(4, minmax(0, 1fr))",
      [NARROW]: "repeat(2, minmax(0, 1fr))",
    },
    height: {
      default: sizes["--v-3"],
      [SHORT]: "auto",
    },
  },
  chip: {
    display: "flex",
    flexDirection: "column",
    ...dockControl,
    justifyContent: "center",
    gap: "2px",
    height: "1.5rlh",
    minWidth: 0,
    padding: "0 2px",
    ...framed,
    backgroundColor: {
      default: null,
      ":active": colors["--b-blue-tint"],
    },
    // Rules between the eight chips, none along the outer edges.
    boxShadow: {
      default: `inset -1px 0 0 ${colors["--border"]}, inset 0 -1px 0 ${colors["--border"]}`,
      ":nth-child(4)": `inset 0 -1px 0 ${colors["--border"]}`,
      ":is(:nth-child(5), :nth-child(6), :nth-child(7))": `inset -1px 0 0 ${colors["--border"]}`,
      ":nth-child(8)": "none",
      [NARROW]: {
        default: `inset -1px 0 0 ${colors["--border"]}, inset 0 -1px 0 ${colors["--border"]}`,
        ":is(:nth-child(2), :nth-child(4), :nth-child(6))": `inset 0 -1px 0 ${colors["--border"]}`,
        ":nth-child(7)": `inset -1px 0 0 ${colors["--border"]}`,
        ":nth-child(8)": "none",
      },
    },
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
    overflowX: "clip",
  },
  chipActive: {
    borderWidth: { default: 0, [media.forcedColors]: "2px" },
    borderStyle: "solid",
    borderColor: "Highlight",
    background: colors["--b-blue-tint"],
    boxShadow: `inset 0 0 0 1px ${colors["--b-blue"]}, inset 0 -2px 0 ${colors["--b-blue"]}`,
    ...markedOutline,
  },
  chipReset: {
    background: colors["--surface"],
    backgroundColor: {
      default: null,
      ":active": colors["--accent-soft"],
    },
    color: {
      default: colors["--ink-muted"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
      },
    },
  },
  chipLabel: {
    display: "block",
    fontFamily: fonts["--font-sans"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1.25,
    color: colors["--ink-muted"],
    whiteSpace: "nowrap",
    transition: "color 140ms ease",
  },
  chipLabelActive: {
    color: colors["--b-blue"],
    fontWeight: 700,
  },
  chipLabelReset: {
    color: {
      default: colors["--ink-muted"],
      [stylex.when.ancestor(":active")]: colors["--accent"],
    },
    transitionDuration: {
      default: null,
      [stylex.when.ancestor(":active")]: "0s",
    },
  },
  chipValue: {
    display: "block",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.25,
    color: colors["--ink"],
    whiteSpace: "nowrap",
    transition: "color 140ms ease",
  },
  chipValueReset: {
    color: {
      default: colors["--ink"],
      [stylex.when.ancestor(":active")]: colors["--accent"],
    },
    transitionDuration: {
      default: null,
      [stylex.when.ancestor(":active")]: "0s",
    },
  },
});

/** Segmented controls. */
export const segments = stylex.create({
  root: {
    height: sizes["--bl-snap"],
    display: "flex",
    flexWrap: "wrap",
    alignContent: "flex-start",
    columnGap: "0.35rem",
    rowGap: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "0.35rem",
      },
    },
  },
  rootAboveTable: {
    marginBlock: `${sizes["--v-1"]} 0`,
    scrollMarginTop: "var(--calc-dock-h)",
  },
  button: {
    flex: "1 1 auto",
    display: "inline-flex",
    ...smallButton,
    paddingInline: "0.6rem",
    boxShadow: {
      default: null,
      [media.screenColors]: {
        default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
        ":active": `inset 0 0 0 1px ${colors["--ink"]}`,
        [media.hover]: {
          ":hover": `inset 0 0 0 1px ${colors["--ink"]}`,
        },
      },
    },
    backgroundColor: {
      default: null,
      ":active": colors["--surface"],
    },
    fontFamily: fonts["--font-mono"],
    color: colors["--ink"],
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
    ...focusInside,
    scrollMarginTop: "var(--calc-dock-h)",
  },
  buttonAboveTable: {
    flex: "0 1 auto",
  },
  buttonBlue: {
    ...blueOnPress,
  },
  buttonActive: {
    borderWidth: { default: 0, [media.screenForcedColors]: "1px", [media.print]: "2px" },
    borderStyle: "solid",
    borderColor: { default: null, [media.screenForcedColors]: "Highlight", [media.print]: "#000" },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--ink"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: {
      default: colors["--ink"],
      [media.print]: "none",
    },
    fontWeight: {
      default: 600,
      [media.print]: "700",
    },
    color: {
      default: colors["--bg"],
      [media.print]: "#000",
    },
    textDecoration: {
      default: null,
      [media.printOrForcedColors]: "underline",
    },
    textUnderlineOffset: {
      default: null,
      [media.printOrForcedColors]: "2px",
    },
    transitionDuration: null,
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
  },
  buttonActiveBlue: {
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: {
      default: colors["--b-blue"],
      [media.print]: "none",
    },
  },
});

/** Cards with one number, used by the summary and the personal results. */
export const kpi = stylex.create({
  grid: {
    height: sizes["--bl-snap"],
    ...fourCards,
    marginBlockEnd: sizes["--v-1"],
  },
  card: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    paddingBlock: {
      default: `0 ${sizes["--v-1"]}`,
      [supports.noTextBoxTrim]: "0.5rlh",
    },
    paddingInline: "0.75rem",
    ...framed,
    background: colors["--surface-elevated"],
  },
  label: {
    fontWeight: 700,
    letterSpacing: "0.03em",
    textTransform: "uppercase",
    ...smallText,
    color: colors["--ink-muted"],
  },
  value: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step-0"],
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
  },
  detail: {
    ...smallText,
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
});

/** The top rule of a card. */
export const kpiStatus = stylex.create({
  pos: {
    boxShadow: {
      default: `inset 0 3px 0 var(--calc-pos), inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  neg: {
    boxShadow: {
      default: `inset 0 3px 0 var(--calc-neg), inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  blue: {
    boxShadow: {
      default: `inset 0 3px 0 ${colors["--b-blue"]}, inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
});

/** „Jak to vyjde mně?“ */
export const personal = stylex.create({
  root: {
    height: sizes["--bl-snap"],
    paddingBlock: sizes["--v-1"],
    paddingInline: {
      default: "1.25rem",
      "@media (width <= 38em)": "12px",
    },
    ...framed,
    boxShadow: {
      default: `inset 0 4px 0 ${colors["--b-blue"]}, inset 0 0 0 1px ${colors["--ink"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--surface-elevated"],
    marginBlockEnd: sizes["--v-2"],
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
  },
  inputs: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "repeat(3, minmax(0, 1fr))",
    },
    alignItems: "end",
    columnGap: "0.75rem",
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
    minWidth: 0,
  },
  // Not locked to the baseline: centered in its row, it stays clear of the focus
  // outline of the input below.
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
    height: sizes["--v-1"],
    padding: "0 0.55rem",
    ...framed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      ":active": `inset 0 0 0 1px ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--bg"],
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 600,
    lineHeight: sizes["--v-1"],
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
    ...instantPress,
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
    scrollMarginTop: "var(--calc-dock-h)",
  },
  note: {
    marginBlockStart: sizes["--v-1"],
    ...smallText,
    color: colors["--ink-muted"],
    fontVariantNumeric: "tabular-nums",
  },
  results: {
    ...fourCards,
    marginBlockStart: "0.5rlh",
    paddingBlockStart: "0.5rlh",
  },
  resultsThree: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (22em < width < 52em)": "repeat(2, minmax(0, 1fr))",
      "@media (width >= 52em)": "repeat(3, minmax(0, 1fr))",
    },
  },
  card: {
    display: "flex",
    flexDirection: "column",
    paddingBlock: {
      default: `0 ${sizes["--v-1"]}`,
      [supports.noTextBoxTrim]: "0.5rlh",
    },
    paddingInline: "0.65rem",
    ...framed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--surface"],
  },
  cardPos: {
    boxShadow: {
      default: "inset 0 0 0 1px var(--calc-pos)",
      [media.printOrForcedColors]: "none",
    },
    background: "var(--calc-pos-bg)",
  },
  cardNeg: {
    boxShadow: {
      default: "inset 0 0 0 1px var(--calc-neg)",
      [media.printOrForcedColors]: "none",
    },
    background: "var(--calc-neg-bg)",
  },
  // The third of three cards, alone in the second row.
  cardThird: {
    gridColumn: {
      default: null,
      "@media (22em < width < 52em)": "1 / -1",
    },
  },
});

const fadeIn = stylex.keyframes({ "5%, 100%": { opacity: 1 } });
const groupHeadingStick = stylex.keyframes({
  "0%": { left: "var(--calc-cell-x, 0.65rem)" },
  "5%, 100%": { left: "1.5rem" },
});

const RIGHT_EDGE_COVER = `linear-gradient(to right, ${colors["--surface-elevated"]}, ${colors["--surface-elevated"]}), linear-gradient(to left, ${colors["--scroll-shadow"]}, transparent)`;

export const table = stylex.create({
  wrap: {
    width: "100%",
    height: sizes["--bl-snap"],
    overflowX: "auto",
    overflowY: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "hidden",
      },
    },
    borderInlineColor: colors["--border-strong"],
    borderBlockWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderBlockColor: colors["--border-strong"],
  },
  // The first column sticks, so there is nothing to show at the left edge.
  wrapSticky: {
    backgroundImage: {
      default: rules["--scroll-edges"],
      [media.printOrForcedColors]: "none",
      [supports.scrollTimeline]: {
        [media.screen]: "none",
      },
      [supports.noScrollTimeline]: {
        [STICKY_COLUMN_COLORS]: RIGHT_EDGE_COVER,
      },
    },
    backgroundPosition: {
      default: "left center, right center, left center, right center",
      [supports.noScrollTimeline]: {
        [STICKY_COLUMN_COLORS]: "right center, right center",
      },
    },
    backgroundSize: {
      default: "20px 100%, 20px 100%, 14px calc(100% - 2px), 14px calc(100% - 2px)",
      [supports.noScrollTimeline]: {
        [STICKY_COLUMN_COLORS]: "20px 100%, 14px calc(100% - 2px)",
      },
    },
    backgroundAttachment: {
      default: "local, local, scroll, scroll",
      [supports.noScrollTimeline]: {
        [STICKY_COLUMN_COLORS]: "local, scroll",
      },
    },
  },
  root: {
    "--calc-cell-x": {
      default: "0.45rem",
      "@media (48em <= width <= 60em)": "0.4rem",
      "@media (width > 60em)": "0.6rem",
    },
    width: "100%",
    // Cells of a collapsed table cannot have the shadows that make the fades.
    borderCollapse: {
      default: "collapse",
      [supports.scrollTimeline]: {
        [media.screenColors]: "separate",
      },
    },
    borderSpacing: {
      default: null,
      [supports.scrollTimeline]: {
        [media.screenColors]: 0,
      },
    },
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
    // Its own layer, because the scrolled one ends at the edge of the table and a
    // bounce in iOS would not show the backgrounds of `cellFirst` and `cellLast`.
    willChange: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "transform",
      },
    },
  },
  head: {
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--rule-strong"],
  },
  row: {
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: { ":not(:last-child)": "1px" } },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  // The left fade is next to the sticky column, see `cellSticky`.
  rowSticky: {
    "::before": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          default: null,
          [media.screenColors]: {
            default: '""',
            [STICKY_COLUMN]: "none",
          },
        },
      },
    },
  },
  // `--row-bg` is the opaque color of a row, for what has to blend in with it.
  rowSurface: {
    "--row-bg": colors["--surface"],
    background: colors["--surface"],
  },
  rowGroup: {
    "--row-bg": colors["--surface"],
    ...ruledBelow,
  },
  rowGroupNext: {
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border-strong"],
  },
  rowTotal: {
    fontWeight: 700,
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--rule-strong"],
  },
  columnHeading: {
    ...tableLabel,
    backgroundImage: {
      default: `${RULE_ABOVE}, ${RULE_BELOW_STRONG}`,
      // Repeated headings follow a group heading, which has its own rule.
      ":is(tbody *)": RULE_BELOW_STRONG,
      [media.printOrForcedColors]: "none !important",
    },
    color: colors["--ink-muted"],
  },
  columnHeadingNumber: {
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },
  groupHeading: {
    ...tableLabel,
    backgroundColor: colors["--surface"],
    backgroundImage: {
      default: RULE_BELOW_MEDIUM,
      [media.printOrForcedColors]: "none !important",
    },
    color: colors["--ink"],
  },
  groupHeadingNext: {
    backgroundImage: {
      default: `${RULE_ABOVE}, ${RULE_BELOW_MEDIUM}`,
      [media.printOrForcedColors]: "none !important",
    },
  },
  // Moves away from the left fade once the table scrolls.
  groupHeadingText: {
    display: "inline-block",
    position: "sticky",
    left: CELL_PADDING_X,
    animationName: {
      default: null,
      [supports.scrollTimeline]: {
        [media.screenColors]: {
          default: groupHeadingStick,
          [STICKY_COLUMN]: "none",
        },
      },
    },
    animationTimeline: {
      default: null,
      [supports.scrollTimeline]: {
        [media.screenColors]: {
          default: "scroll(nearest inline)",
          [STICKY_COLUMN]: "auto",
        },
      },
    },
    animationTimingFunction: "linear",
    animationFillMode: "both",
    animationDuration: {
      default: null,
      [media.reducedMotion]: "auto !important",
    },
  },
  cell: {
    borderWidth: 0,
    paddingBlock: {
      default: 0,
      [media.screen]: {
        [supports.calcSize]: "0.45rem",
      },
    },
    paddingInline: CELL_PADDING_X,
    backgroundImage: {
      default: RULE_BELOW,
      ":is(tbody:last-child > tr:last-child > *)": RULE_BELOW_MEDIUM,
      ":is(tbody:not(:last-child) > tr:last-child > *)": "none",
      [media.printOrForcedColors]: "none !important",
    },
    verticalAlign: "middle",
    textAlign: "left",
    fontWeight: 400,
    lineHeight: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
  },
  cellNumber: {
    textAlign: "right",
    fontFamily: fonts["--font-mono"],
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  cellTotal: {
    paddingBlock: {
      default: 0,
      [media.screen]: {
        [supports.calcSize]: "0.4rem",
      },
    },
    height: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "auto",
      },
    },
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
    fontWeight: 700,
    backgroundImage: {
      default: `${RULE_ABOVE_STRONG}, ${RULE_BELOW_MEDIUM}`,
      [media.printOrForcedColors]: "none !important",
    },
  },
  cellDetail: {
    paddingBlock: "0.5rlh",
    paddingInline: "1.8rem 0.85rem",
    backgroundImage: {
      default: RULE_BELOW_MEDIUM,
      ":is(tbody:not(:last-child) > tr:last-child > *)": "none",
      [media.printOrForcedColors]: "none !important",
    },
  },
  cellMinWidth: {
    minWidth: {
      default: null,
      [media.belowMd]: "9rem",
    },
  },
  cellSticky: {
    position: {
      default: null,
      [STICKY_COLUMN_SCREEN]: "sticky",
    },
    left: {
      default: null,
      [STICKY_COLUMN]: 0,
    },
    zIndex: {
      default: null,
      [STICKY_COLUMN]: 1,
    },
    maxWidth: {
      default: null,
      [STICKY_COLUMN_SCREEN]: "min(12rem, 48vw)",
    },
    boxShadow: {
      default: null,
      [STICKY_COLUMN_SCREEN]: `inset -1px 0 0 ${colors["--border"]}`,
    },
    backgroundColor: {
      default: null,
      [STICKY_COLUMN]: "var(--row-bg)",
    },
    // A fade, or with forced colors a line instead of the shadow.
    "::after": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          [STICKY_COLUMN_FADE]: '""',
        },
        [STICKY_COLUMN_FORCED]: '""',
      },
      position: "absolute",
      insetBlock: {
        default: "3px",
        [media.forcedColors]: 0,
      },
      left: {
        default: "100%",
        [media.forcedColors]: "auto",
      },
      right: {
        default: null,
        [media.forcedColors]: 0,
      },
      width: {
        default: "1.5rem",
        [media.forcedColors]: "auto",
      },
      borderRightWidth: { default: 0, [media.forcedColors]: "1px" },
      borderRightStyle: "solid",
      borderRightColor: "CanvasText",
      background: {
        default: "linear-gradient(to right, var(--row-bg), transparent)",
        [media.forcedColors]: "none",
      },
      opacity: {
        default: 0,
        [media.forcedColors]: 1,
      },
      pointerEvents: "none",
      animationName: {
        default: fadeIn,
        [media.forcedColors]: "none",
      },
      animationTimingFunction: "linear",
      animationTimeline: {
        default: "scroll(nearest inline)",
        [media.forcedColors]: "auto",
      },
      animationDuration: {
        default: null,
        [media.reducedMotion]: "auto !important",
      },
    },
  },
  columnHeadingSticky: {
    paddingBlock: {
      default: 0,
      [STICKY_COLUMN]: "0.25rem",
    },
    height: {
      default: sizes["--v-1"],
      [STICKY_COLUMN]: "auto",
    },
    minHeight: {
      default: null,
      [STICKY_COLUMN]: sizes["--v-1"],
    },
    lineHeight: {
      default: sizes["--v-1"],
      [STICKY_COLUMN]: 1.25,
    },
    whiteSpace: {
      default: "nowrap",
      [STICKY_COLUMN]: "normal",
    },
  },
  rowButton: {
    display: "flex",
    alignItems: "baseline",
    gap: "0.4rem",
    padding: 0,
    borderWidth: 0,
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
    color: {
      default: colors["--ink"],
      ":active": colors["--b-blue"],
      [media.hover]: {
        ":hover": colors["--b-blue"],
      },
    },
    fontWeight: 600,
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
    ...instantPress,
    scrollMarginTop: "var(--calc-dock-h)",
  },
  rowButtonIcon: {
    display: {
      default: "inline-block",
      [media.print]: "none",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    color: colors["--b-blue"],
    width: "0.9rem",
    flexShrink: 0,
  },
  note: {
    display: "block",
    marginBlockStart: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "0.1rem",
      },
    },
    fontFamily: fonts["--font-sans"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 400,
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "normal",
  },
  diff: {
    display: "inline-block",
    padding: "0.1rem 0.42rem",
    lineHeight: 1.5,
    fontFamily: fonts["--font-mono"],
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
  },
  diffPos: {
    background: "var(--calc-pos-bg)",
    color: "var(--calc-pos)",
  },
  diffNeg: {
    background: "var(--calc-neg-bg)",
    color: "var(--calc-neg)",
  },
  diffNeutral: {
    background: colors["--b-blue-tint"],
    color: colors["--b-blue"],
  },
  detailSteps: {
    maxWidth: "min(78vw, 44rem)",
  },
  detailStepsSticky: {
    // The grid overlay would make it relative.
    position: {
      default: null,
      // oxlint-disable-next-line stylex/valid-styles -- The rule does not know !important here.
      [STICKY_COLUMN]: "sticky !important",
    },
    left: {
      default: null,
      [STICKY_COLUMN]: "1.8rem",
    },
  },
});

/** Disclosures and what they contain. */
export const details = stylex.create({
  root: {
    height: sizes["--bl-snap"],
    // Keeps the content off the inset frame.
    padding: {
      default: "1px",
      [media.printOrForcedColors]: 0,
    },
    ...framed,
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
    background: colors["--surface-elevated"],
    marginBlockStart: sizes["--v-1"],
  },
  // Right after another one, sharing its bottom rule.
  rootNext: {
    marginBlockStart: 0,
    paddingBlockStart: 0,
    borderTopWidth: 0,
    boxShadow: {
      default: `inset 1px 0 0 ${colors["--border-strong"]}, inset -1px 0 0 ${colors["--border-strong"]}, inset 0 -1px 0 ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  rootQuota: {
    marginBlock: `0 ${sizes["--v-2"]}`,
  },
  summary: {
    // With the 1px slots of the frame, whole rows of the grid.
    height: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "calc-size(auto, calc(round(up, size + 1.5px, 1rlh) - 2px))",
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
    transition: "background-color 150ms ease, color 150ms ease",
    ...instantPress,
    backgroundColor: {
      default: null,
      ":is([open] > *)": colors["--surface"],
      ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
      [media.hover]: {
        ":hover": colors["--surface"],
        ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
      },
    },
    boxShadow: {
      default: null,
      ":is([open] > *)": rules["--rule-bottom"],
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: { ":is([open] > *)": "1px" } },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  summaryNext: {
    height: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]: "calc-size(auto, calc(round(up, size + 0.5px, 1rlh) - 1px))",
      },
    },
    minHeight: `calc(${sizes["--v-1"]} - 1px)`,
  },
  chevron: {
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
  body: {
    paddingBlock: {
      default: "calc(0.5rlh + 1px) calc(0.5rlh - 1px)",
      [media.printOrForcedColors]: "0.5rlh",
    },
    paddingInline: "1rem",
  },
  // Starts with text, which brings its own space above the first baseline.
  bodyText: {
    paddingBlock: {
      default: "calc(0.5rlh + 1px) calc(0.5rlh - 1px)",
      [media.printOrForcedColors]: "0.5rlh",
      [media.screenColors]: {
        [supports.textBoxTrim]: `1px calc(${sizes["--v-1"]} - 1px)`,
      },
    },
  },
  lead: {
    marginBlockEnd: sizes["--v-1"],
    maxWidth: sizes["--ds-measure"],
  },
  columns: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "repeat(2, minmax(0, 1fr))",
    },
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
  },
  listTitle: {
    display: "flex",
    alignItems: "center",
    height: sizes["--bl-snap"],
    minHeight: sizes["--v-1"],
    paddingBlock: "0.2rem",
    lineHeight: 1.35,
    letterSpacing: "0.05em",
    textBox: "normal",
  },
  list: {
    display: "flex",
    flexDirection: "column",
  },
  listRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: {
      default: "baseline",
      [media.screen]: {
        [supports.calcSize]: "first baseline",
      },
    },
    alignContent: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "center",
      },
    },
    columnGap: "0.75rem",
    height: sizes["--bl-snap"],
    minHeight: sizes["--v-1"],
    paddingBlock: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "0.25rem",
      },
    },
    boxShadow: {
      default: rules["--rule-bottom"],
      ":last-child": "none",
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: { ":not(:last-child)": "1px" } },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
  },
  listRowCzechia: {
    fontWeight: 700,
    color: colors["--ink"],
  },
  // The current setting of the calculator.
  listRowLive: {
    paddingInline: "0.5rem 0.25rem",
    background: colors["--b-blue-tint"],
    boxShadow: {
      default: `inset 3px 0 0 ${colors["--b-blue"]}, ${rules["--rule-bottom"]}`,
      ":last-child": `inset 3px 0 0 ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    ...markedLeft,
    fontWeight: 700,
    color: colors["--b-blue"],
  },
  listLabel: {
    minWidth: 0,
  },
  listValue: {
    justifySelf: "end",
    textAlign: "right",
    fontFamily: fonts["--font-mono"],
    fontWeight: 600,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  steps: {
    display: "flex",
    flexDirection: "column",
    gap: {
      default: 0,
      [media.screen]: {
        [supports.calcSize]: "0.25em",
      },
    },
    whiteSpace: "normal",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
    color: colors["--ink-muted"],
    fontVariantNumeric: "tabular-nums",
  },
  formulas: {
    display: "flex",
    flexDirection: "column",
    gap: sizes["--v-1"],
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
  },
  formula: {
    display: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "flex",
      },
    },
    flexDirection: "column",
    justifyContent: "center",
    height: sizes["--bl-snap"],
    padding: "0.5rlh 0.75rem",
    boxShadow: {
      default: `inset 3px 0 0 ${colors["--b-blue"]}`,
      [media.printOrForcedColors]: "none",
    },
    ...markedLeft,
    background: colors["--surface"],
  },
  formulaTitle: {
    display: "block",
    marginBlockEnd: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: "0.2em",
      },
    },
    fontWeight: 700,
    color: colors["--ink"],
  },
  formulaText: {
    display: "block",
    fontFamily: fonts["--font-sans"],
    color: colors["--ink-muted"],
    overflowWrap: "anywhere",
    fontVariantNumeric: "tabular-nums",
  },
  source: {
    maxHeight: {
      default: "14rlh",
      [media.print]: "none",
    },
    overflow: {
      default: "auto",
      [media.print]: "visible",
    },
    background: `light-dark(${colors["--surface-elevated"]}, ${colors["--surface"]})`,
  },
  sourcePre: {
    margin: 0,
    padding: "0.5rlh 1rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
    tabSize: "2",
    whiteSpace: {
      default: null,
      [media.print]: "pre-wrap",
    },
    overflowWrap: {
      default: null,
      [media.print]: "anywhere",
    },
  },
  sourceCode: {
    display: "block",
    minWidth: {
      default: "max-content",
      [media.print]: 0,
    },
    fontFamily: "inherit",
  },
});
