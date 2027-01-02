"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import {
  type FC,
  Fragment,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Select } from "@/components/Select";
import { NBSP, czechNbsp } from "@/lib/czech-typography";
import { CALCULATOR_SECTIONS } from "@/lib/implementace-sections";
import {
  BALANCE_NEUTRAL_BAND_MLD,
  CALCULATOR_URL_PARAM_KEYS,
  DEFAULT_PETADVACITKY_CONFIG,
  DEMOGRAPHY_2026,
  EU_TAX_QUOTA_2025,
  HEALTH_DISJOINT_GROUPS_2026,
  HealthAdultMonthly,
  HealthChildWeight,
  LAW_2026,
  MACRO_2026,
  POLITICIAN_GUIDE_SCENARIOS,
  PensionTaxRate,
  VatRate,
  XChildYearly,
  XWorkerYearly,
  YRate,
  evaluateCustomProfile,
  formatConfigToQuery,
  parseConfigFromQuery,
  runTaxReformCalculator,
  type CustomProfileInput,
  type EuTaxQuotaCountry,
  type HouseholdGroup,
  type HouseholdImpactResult,
  type OsvcLumpSumRate,
  type SevenNumberConfig,
} from "@/lib/tax-reform-model";
import type {
  HighlightedModelSourceFile,
  ModelSourceMeta,
} from "@/lib/tax-reform-model/source-code";
import {
  button,
  control,
  disclosure,
  figure,
  layout,
  link,
  ruled,
  scrollTable,
  selected,
  text,
} from "@/styles/design";
import {
  colors,
  fonts,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";
import { replaceUrl } from "@/utils/history";
import {
  InteractivePostcards,
  MAX_CHILDREN,
  MoneyInput,
  fmtCleanDec,
  fmtInt,
  fmtKc,
  fmtPct,
} from "./InteractivePostcards";
import { calcSection } from "./calcSection";

/** Landscape phones, 200% zoom, or an enlarged root font on a phone. */
const SHORT = "@media (height <= 34em), (width <= 19em)";
/** Compare the available space to the actual root font, including text zoom. */
const NARROW = "@container (width <= 19rem)";
const ONE_LINE = "@container (width >= 36rem)";
const ALL_SLIDERS = "@container (width >= 46rem)";
const FULL_METRICS = "@container (width >= 53rem)";

// The first column of the household table sticks on phones, but not below 19em,
// where it would take half the viewport.
const STICKY_COLUMN = "@media (19em < width < 48em)";
const STICKY_COLUMN_SCREEN = "@media screen and (19em < width < 48em)";
const STICKY_COLUMN_COLORS =
  "@media screen and (forced-colors: none) and (19em < width < 48em)";
const STICKY_COLUMN_FORCED =
  "@media screen and (forced-colors: active) and (19em < width < 48em)";
// On narrower phones a rate such as "45,1 % → 25,0 %" fills all the space next to
// the first column, so the fade would always cover some digits.
const STICKY_COLUMN_FADE =
  "@media screen and (forced-colors: none) and (22.5em <= width < 48em)";

const CELL_PADDING_X = "var(--calc-cell-x)";
const RULE_ABOVE = `linear-gradient(to bottom, ${colors["--border-strong"]} 1px, transparent 1px)`;
const RULE_BELOW = `linear-gradient(to top, ${colors["--border"]} 1px, transparent 1px)`;
const RULE_BELOW_MEDIUM = `linear-gradient(to top, ${colors["--border-strong"]} 1px, transparent 1px)`;
const RULE_BELOW_STRONG = `linear-gradient(to top, ${colors["--rule-strong"]} 2px, transparent 2px)`;
const RULE_ABOVE_STRONG = `linear-gradient(to bottom, ${colors["--rule-strong"]} 2px, transparent 2px)`;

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
    default: colors["--bg"],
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
  backgroundColor: colors["--bg"],
  fontSize: fonts["--ds-step--2"],
  fontWeight: 600,
  lineHeight: sizes["--v-1"],
  cursor: "pointer",
  transition:
    "box-shadow 140ms ease, background-color 140ms ease, color 140ms ease",
} as const;

/** The buttons of the sticky panel. */
const dockControl = {
  alignItems: "center",
  background: colors["--surface-elevated"],
  cursor: "pointer",
  transition: "background-color 140ms ease, color 140ms ease",
} as const;

const dockButton = {
  ...dockControl,
  display: "inline-flex",
  fontFamily: fonts["--font-sans"],
  fontSize: fonts["--ds-step--2"],
  lineHeight: 1.25,
  whiteSpace: "nowrap",
} as const;

const section = stylex.create({
  root: {
    containerType: "inline-size",
    "--calc-pos": colors["--pos"],
    "--calc-pos-bg": colors["--pos-soft"],
    "--calc-neg": colors["--accent"],
    "--calc-neg-bg": colors["--accent-soft"],
    "--calc-header-h": {
      default: sizes["--v-3"],
      [media.md]: sizes["--v-2"],
    },
    "--calc-dock-h": "0px",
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
  // Everything the sticky panel travels over.
  liveScope: {
    // Height of the sticky panel, 0px where it does not stick.
    "--calc-dock-h": {
      default: sizes["--v-3"],
      [NARROW]: "0px",
      [SHORT]: "0px",
      "@container (36rem <= width < 46rem)": {
        default: sizes["--v-2"],
        [SHORT]: "0px",
      },
      [ALL_SLIDERS]: {
        default: "5rlh",
        [SHORT]: "0px",
      },
    },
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
});

/** Colors of computed values. Use after the style of the value. */
const tone = stylex.create({
  pos: { color: "var(--calc-pos)" },
  neg: { color: "var(--calc-neg)" },
  blue: { color: colors["--b-blue"] },
  muted: { color: colors["--ink-muted"] },
});

const guide = stylex.create({
  root: {
    maxWidth: sizes["--ds-measure"],
    marginBlock: sizes["--v-1"],
  },
  actions: {
    display: {
      default: "flex",
      [ALL_SLIDERS]: "none",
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
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--border"]}`,
      [media.printOrForcedColors]: "none",
    },
    backgroundColor: colors["--surface"],
  },
  scenariosIntro: {
    maxWidth: sizes["--ds-measure"],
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
    borderBottomWidth: {
      default: 0,
      [media.printOrForcedColors]: { ":not(:last-child)": "1px" },
    },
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
    backgroundColor: colors["--b-blue-tint"],
    color: colors["--b-blue"],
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
const deck = stylex.create({
  root: {
    position: {
      default: "sticky",
      [SHORT]: "static",
      [NARROW]: "static",
      [media.print]: "static",
    },
    top: "var(--calc-header-h)",
    zIndex: 5,
    height: {
      default: "var(--calc-dock-h)",
      [SHORT]: sizes["--bl-snap"],
      [NARROW]: sizes["--bl-snap"],
      [media.print]: "auto",
    },
    overflow: {
      default: "hidden",
      [SHORT]: "visible",
      [NARROW]: "visible",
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
  // The parameter picker is open. It exists only on compact screens.
  rootOpen: {
    height: {
      default: "auto",
      [ALL_SLIDERS]: {
        default: "var(--calc-dock-h)",
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    overflow: {
      default: "visible",
      [ALL_SLIDERS]: {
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
      [NARROW]: "wrap",
    },
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: "0.5rem",
    height: {
      default: `calc(${sizes["--v-2"]} - 1px)`,
      [SHORT]: "auto",
      [NARROW]: "auto",
      [ONE_LINE]: {
        default: `calc(${sizes["--v-1"]} - 1px)`,
        [SHORT]: "auto",
      },
    },
    minHeight: {
      default: null,
      [SHORT]: sizes["--v-1"],
      [NARROW]: sizes["--v-1"],
    },
    paddingInline: {
      default: "0.5rem",
      "@container (24rem <= width < 46rem)": "0.75rem",
      [ALL_SLIDERS]: "1rem",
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
      [NARROW]: "normal",
    },
    overflow: "hidden",
  },
  metrics: {
    display: "flex",
    flexWrap: {
      default: "wrap",
      [ONE_LINE]: {
        default: "nowrap",
        [SHORT]: "wrap",
      },
    },
    alignItems: "center",
    alignContent: "center",
    justifyContent: {
      default: "space-between",
      "@container (width >= 24rem)": "flex-start",
    },
    rowGap: {
      default: "0.15rem",
      [ONE_LINE]: 0,
    },
    columnGap: "0.35rem",
    flex: {
      default: "1 1 auto",
      [ALL_SLIDERS]: "0 1 auto",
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
      [ONE_LINE]: 0,
    },
    flexBasis: {
      default: "100%",
      [ONE_LINE]: "auto",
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
      [FULL_METRICS]: "inline",
    },
  },
  separator: {
    display: {
      default: "none",
      "@container (width >= 24rem)": "inline",
    },
    color: colors["--ink-faint"],
  },
  separatorPeople: {
    display: {
      default: "none",
      [ONE_LINE]: "inline",
    },
  },
  marginalRate: {
    display: {
      default: "none",
      [FULL_METRICS]: "block",
    },
    whiteSpace: "nowrap",
  },
  // 4 × 2: seven sliders and the buttons.
  sliders: {
    display: {
      default: "none",
      [ALL_SLIDERS]: "grid",
      [media.print]: "grid",
    },
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gridTemplateRows: {
      default: null,
      [ALL_SLIDERS]: {
        default: `${sizes["--v-2"]} calc(${sizes["--v-2"]} - 2px)`,
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    columnGap: "1rem",
    height: {
      default: null,
      [ALL_SLIDERS]: {
        default: `calc(${sizes["--v-4"]} - 2px)`,
        [SHORT]: "auto",
        [media.print]: "auto",
      },
    },
    paddingInline: {
      default: null,
      [ALL_SLIDERS]: "1rem",
    },
  },
  slider: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    height: {
      default: "100%",
      [media.print]: "auto",
    },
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

/** Compact layout: one parameter with its slider, and a picker of all seven. */
const mobileDeck = stylex.create({
  root: {
    display: {
      default: "flex",
      [ALL_SLIDERS]: "none",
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
    columnGap: {
      default: "0.5rem",
      [NARROW]: 0,
      "@container (width >= 24rem)": "0.65rem",
    },
    height: {
      default: `calc(${sizes["--v-1"]} - 2px)`,
      [SHORT]: "auto",
      [NARROW]: "auto",
    },
    minHeight: {
      default: null,
      [SHORT]: sizes["--v-1"],
    },
    paddingInlineEnd: {
      default: "0.5rem",
      [NARROW]: 0,
      "@container (width >= 24rem)": "0.75rem",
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
    flex: { default: "1 1 auto", [NARROW]: "1 0 100%" },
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
    columnGap: {
      default: "0.25rem",
      "@container (width >= 24rem)": "0.3rem",
    },
    width: {
      default: null,
      [NARROW]: "100%",
    },
    height: {
      default: "100%",
      [NARROW]: "auto",
    },
    minHeight: { default: null, [NARROW]: sizes["--v-1"] },
    flexWrap: { default: null, [NARROW]: "wrap" },
    paddingBlock: 0,
    paddingInline: {
      default: "0.45rem",
      "@container (width >= 24rem)": "0.75rem",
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
      [NARROW]: "auto",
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
  },
});

/** Segmented controls. */
const segments = stylex.create({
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
      default: colors["--bg"],
      ":active": colors["--surface"],
    },
    fontFamily: fonts["--font-mono"],
    color: colors["--ink"],
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
    scrollMarginTop: `calc(var(--calc-dock-h) + ${sizes["--v-1"]})`,
  },
  buttonAboveTable: {
    flex: "0 1 auto",
  },
  buttonBlue: {
    ...blueOnPress,
  },
  buttonActivePrint: {
    fontWeight: {
      default: 600,
      [media.print]: "700",
    },
  },
  buttonActiveInk: {
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--ink"]}`,
      [media.printOrForcedColors]: "none",
    },
    backgroundColor: {
      default: colors["--ink"],
      [media.print]: "transparent",
    },
  },
});

/** Cards with one number, used by the summary and the personal results. */
const kpi = stylex.create({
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
    backgroundColor: colors["--surface-elevated"],
  },
  label: {
    fontWeight: 700,
    letterSpacing: "0.03em",
    textTransform: "uppercase",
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
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
});

/** „Jak to vyjde mně?“ */
const personal = stylex.create({
  root: {
    height: sizes["--bl-snap"],
    paddingBlock: sizes["--v-1"],
    paddingInline: {
      default: "1.25rem",
      "@media (width <= 38em)": "12px",
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${colors["--ink"]}`,
      [media.printOrForcedColors]: "none",
    },
    backgroundColor: colors["--surface-elevated"],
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
  note: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: sizes["--v-1"],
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

const table = stylex.create({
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
      default:
        "20px 100%, 20px 100%, 14px calc(100% - 2px), 14px calc(100% - 2px)",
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
    borderBottomWidth: {
      default: 0,
      [media.printOrForcedColors]: { ":not(:last-child)": "1px" },
    },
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
    transition: "color 140ms ease",
    fontWeight: 600,
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.calcSize]: "1.4",
      },
    },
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
const details = stylex.create({
  rootSpaced: {
    marginBlockStart: sizes["--v-1"],
  },
  // Right after another one, sharing its bottom rule.
  rootNext: {
    paddingBlockStart: 0,
    borderTopWidth: 0,
    boxShadow: {
      default: `inset 1px 0 0 ${colors["--border-strong"]}, inset -1px 0 0 ${colors["--border-strong"]}, inset 0 -1px 0 ${colors["--border-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
  },
  rootQuota: {
    marginBlockEnd: sizes["--v-2"],
  },
  summaryNext: {
    height: {
      default: null,
      [media.screenColors]: {
        [supports.calcSize]:
          "calc-size(auto, calc(round(up, size + 0.5px, 1rlh) - 1px))",
      },
    },
    minHeight: `calc(${sizes["--v-1"]} - 1px)`,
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
    borderBottomWidth: {
      default: 0,
      [media.printOrForcedColors]: { ":not(:last-child)": "1px" },
    },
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

export interface TaxReformCalculatorProps {
  modelMeta: ModelSourceMeta;
  postcardsIntro?: ReactNode;
  postcardsBridge: ReactNode;
  politicalRealityNote?: ReactNode;
}

const staticNbspCache = new Map<string, string>();

/** Memoized Czech typography pass for static / finite-set UI strings. */
function staticNbsp(str: string): string {
  const cached = staticNbspCache.get(str);
  if (cached !== undefined) return cached;
  const formatted = czechNbsp(str);
  if (staticNbspCache.size < 256) {
    staticNbspCache.set(str, formatted);
  }
  return formatted;
}

const CHILDREN_OPTIONS = Array.from({ length: MAX_CHILDREN + 1 }, (_, n) => n);

function fmtSignedKc(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) return `0${NBSP}Kč`;
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${fmtInt(Math.abs(rounded))}${NBSP}Kč`;
}

function fmtNumDec(n: number, decimals = 1): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < 0 ? "−" : ""}${body}`;
}

function fmtMld(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < -0.05 ? "−" : ""}${body}${NBSP}mld.`;
}

const SAFETY_NET = fmtMld(MACRO_2026.steadyStateSeniorSafetyNetMld);

function fmtSignedMld(n: number, decimals = 0): string {
  const threshold = decimals === 0 ? 0.5 : 0.05;
  if (Math.abs(n) < threshold) return fmtMld(0, decimals);
  const sign = n > 0 ? "+" : "−";
  return `${sign}${fmtMld(Math.abs(n), decimals)}`;
}

function fmtSignedShort(n: number): string {
  return fmtSignedMld(n, 0).replace(`${NBSP}mld.`, "");
}

function fmtSignedPp(n: number): string {
  if (Math.abs(n) < 0.05) return `0,0${NBSP}b.`;
  return `${n > 0 ? "+" : "−"}${Math.abs(n).toFixed(1).replace(".", ",")}${NBSP}b.`;
}

function fmtSignedRangeMld(cons: number, hr: number, decimals: number): string {
  if (Math.abs(hr - cons) < 0.5) {
    return fmtSignedMld((cons + hr) / 2, decimals);
  }
  const left = fmtSignedMld(cons, decimals).replace(`${NBSP}mld.`, "");
  const right = fmtSignedMld(hr, decimals);
  return `${left}${NBSP}až${NBSP}${right}`;
}

function fmtUnsignedRangeMld(cons: number, hr: number): string {
  if (Math.abs(hr - cons) < 0.5) {
    return `${fmtInt((cons + hr) / 2)}${NBSP}mld.`;
  }
  return `${fmtInt(cons)}–${fmtInt(hr)}${NBSP}mld.`;
}

type ValueTone = "pos" | "neg" | "blue";

const valueTones: Record<ValueTone, Styles> = {
  pos: tone.pos,
  neg: tone.neg,
  blue: tone.blue,
};

const kpiTones: Record<ValueTone, Styles> = {
  pos: control.topPos,
  neg: control.topAccent,
  blue: control.topBlue,
};

function signedValueTone(
  val: number | null | undefined,
  nonComparable = false,
): ValueTone | undefined {
  if (nonComparable || val == null) return "blue";
  const rounded = Math.round(val);
  if (rounded > 0) return "pos";
  if (rounded < 0) return "neg";
  return undefined;
}

/** Blue is roughly as today. Judges the displayed, rounded number. */
function balanceTone(
  mld: number,
  neutralBandMld = BALANCE_NEUTRAL_BAND_MLD,
): ValueTone {
  const rounded = Number(mld.toFixed(0));
  if (rounded > neutralBandMld) return "pos";
  if (rounded < -neutralBandMld) return "neg";
  return "blue";
}

interface SegmentButtonProps {
  isActive: boolean;
  isBlue?: boolean;
  isAboveTable?: boolean;
  onClick: () => void;
  children: ReactNode;
}

const SegmentButton: FC<SegmentButtonProps> = ({
  isActive,
  isBlue = false,
  isAboveTable = false,
  onClick,
  children,
}) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={onClick}
    data-grid={
      isActive ? "calc__seg-btn calc__seg-btn--active" : "calc__seg-btn"
    }
    {...stylex.props(
      control.framed,
      control.focusInside,
      segments.button,
      isAboveTable && segments.buttonAboveTable,
      isBlue && segments.buttonBlue,
      isActive && control.buttonActive,
      isActive && segments.buttonActivePrint,
      isActive && !isBlue && segments.buttonActiveInk,
    )}
  >
    {children}
  </button>
);

interface KpiPartProps {
  valueTone?: ValueTone | undefined;
  children: ReactNode;
}

// scripts/verify-export.mjs reads the exported values by `data-calc`.
const KpiLabel: FC<{ children: ReactNode }> = ({ children }) => (
  <span
    data-calc="kpi-label"
    data-grid="calc__kpi-label"
    {...stylex.props(text.bl, control.smallText, kpi.label)}
  >
    {children}
  </span>
);

const KpiValue: FC<KpiPartProps> = ({ valueTone, children }) => (
  <span
    data-calc="kpi-val"
    {...stylex.props(text.bl, kpi.value, valueTone && valueTones[valueTone])}
  >
    {children}
  </span>
);

const KpiDetail: FC<KpiPartProps> = ({ valueTone, children }) => (
  <span
    data-grid="calc__kpi-sub"
    {...stylex.props(
      text.bl,
      control.smallText,
      kpi.detail,
      valueTone === "pos" && tone.muted,
    )}
  >
    {children}
  </span>
);

interface ListRowProps {
  value: ReactNode;
  isMuted?: boolean;
  isCzechia?: boolean | undefined;
  /** The current setting of the calculator. */
  isLive?: boolean;
  children: ReactNode;
}

const ListTitle: FC<{ children: ReactNode }> = ({ children }) => (
  <p
    data-grid="eyebrow calc__quota-head"
    {...stylex.props(
      text.eyebrow,
      text.eyebrowMuted,
      ruled.bottomMed,
      details.listTitle,
    )}
  >
    {children}
  </p>
);

const FormulaItem: FC<{ title: ReactNode; children: ReactNode }> = ({
  title,
  children,
}) => (
  <div data-grid="calc__formula-item" {...stylex.props(details.formula)}>
    <span
      data-grid="calc__formula-title"
      {...stylex.props(details.formulaTitle)}
    >
      {title}
    </span>
    <span data-grid="calc__formula-expr" {...stylex.props(details.formulaText)}>
      {children}
    </span>
  </div>
);

const ListRow: FC<ListRowProps> = ({
  value,
  isMuted = false,
  isCzechia = false,
  isLive = false,
  children,
}) => (
  <div
    data-grid="calc__kv"
    {...stylex.props(
      details.listRow,
      isCzechia && details.listRowCzechia,
      isLive && details.listRowLive,
    )}
  >
    <span {...stylex.props(details.listLabel)}>{children}</span>
    <span
      {...stylex.props(
        details.listValue,
        isMuted && tone.muted,
        isLive && tone.blue,
      )}
    >
      {value}
    </span>
  </div>
);

interface ResultCardProps {
  valueTone?: ValueTone | undefined;
  isThird?: boolean;
  children: ReactNode;
}

const ResultCard: FC<ResultCardProps> = ({
  valueTone,
  isThird = false,
  children,
}) => (
  <div
    data-grid={
      valueTone === "pos" || valueTone === "neg"
        ? `calc__me-card calc__me-card--highlight-${valueTone}`
        : "calc__me-card"
    }
    {...stylex.props(
      control.framed,
      personal.card,
      valueTone === "pos" && personal.cardPos,
      valueTone === "neg" && personal.cardNeg,
      isThird && personal.cardThird,
    )}
  >
    {children}
  </div>
);

const Chevron: FC = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    {...stylex.props(disclosure.calcChevron)}
    aria-hidden="true"
  >
    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SOURCE_PRE_CLASS = stylex.props(details.sourcePre).className ?? "";
const SOURCE_CODE_CLASS = stylex.props(details.sourceCode).className ?? "";

/** Styles the `<pre class="shiki …"><code>` that Shiki rendered into the JSON files. */
function styleSourceHtml(html: string): string {
  return html
    .replace('<pre class="', `<pre class="${SOURCE_PRE_CLASS} `)
    .replace("<code>", `<code class="${SOURCE_CODE_CLASS}">`);
}

const modelSourceHtmlCache = new Map<string, string>();

interface LazyModelSourceDetailsProps {
  src: string;
  githubHref: string;
  ariaLabel: string;
  summary: ReactNode;
}

const LazyModelSourceDetails: FC<LazyModelSourceDetailsProps> = ({
  src,
  githubHref,
  ariaLabel,
  summary,
}) => {
  const [html, setHtml] = useState<string | null>(
    () => modelSourceHtmlCache.get(src) ?? null,
  );
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadSource = () => {
    if (html !== null || status === "loading") return;
    const cached = modelSourceHtmlCache.get(src);
    if (cached !== undefined) {
      setHtml(cached);
      return;
    }
    setStatus("loading");
    const controller = new AbortController();
    abortRef.current = controller;
    void (async () => {
      try {
        const res = await fetch(src, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${String(res.status)}`);
        const payload = (await res.json()) as HighlightedModelSourceFile;
        if (typeof payload.html !== "string")
          throw new Error("Invalid source payload");
        const styledHtml = styleSourceHtml(payload.html);
        modelSourceHtmlCache.set(src, styledHtml);
        setHtml(styledHtml);
        setStatus("idle");
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
      }
    })();
  };

  const loadIfAlreadyOpen = useEffectEvent(() => {
    if (detailsRef.current?.open) {
      loadSource();
    }
  });

  useEffect(() => {
    loadIfAlreadyOpen();
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleToggle = (e: SyntheticEvent<HTMLDetailsElement>) => {
    if (!e.currentTarget.open) return;
    loadSource();
  };

  return (
    <details
      ref={detailsRef}
      onToggle={handleToggle}
      data-grid="calc__details"
      {...stylex.props(disclosure.calcRoot, details.rootNext)}
    >
      <summary
        data-grid="calc__summary"
        {...stylex.props(
          disclosure.toggle,
          disclosure.calcSummary,
          details.summaryNext,
        )}
      >
        <span>{summary}</span>
        <Chevron />
      </summary>
      {html !== null ? (
        <section
          {...stylex.props(details.source)}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard scrolling for overflow code container (WCAG 2.1.1)
          tabIndex={0}
          aria-label={ariaLabel}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <div {...stylex.props(details.body, details.bodyText)}>
          <p
            data-grid="calc__me-note"
            {...stylex.props(text.bl, control.smallText, personal.note)}
          >
            {status === "error" ? (
              <>
                Zdrojový kód se nepodařilo načíst. Otevřete jej přímo na{" "}
                <ExternalLink href={githubHref} style={link.base}>
                  GitHubu
                </ExternalLink>
                .
              </>
            ) : (
              <>
                Načítám zdrojový kód… (nebo zobrazit přímo na{" "}
                <ExternalLink href={githubHref} style={link.base}>
                  GitHubu
                </ExternalLink>
                )
              </>
            )}
          </p>
        </div>
      )}
    </details>
  );
};

interface KpiLiveAnnouncerProps {
  announcement: string;
  config: SevenNumberConfig;
  initialHydratedQueryRef: RefObject<string | null>;
}

const KpiLiveAnnouncer: FC<KpiLiveAnnouncerProps> = ({
  announcement,
  config,
  initialHydratedQueryRef,
}) => {
  const [liveSummary, setLiveSummary] = useState("");
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (
      initialHydratedQueryRef.current !== null &&
      initialHydratedQueryRef.current === formatConfigToQuery(config)
    ) {
      initialHydratedQueryRef.current = null;
      return;
    }
    initialHydratedQueryRef.current = null;
    const timer = window.setTimeout(() => {
      setLiveSummary(announcement);
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [announcement, config, initialHydratedQueryRef]);

  return (
    <output
      {...stylex.props(text.srOnly)}
      aria-live="polite"
      aria-atomic="true"
    >
      {liveSummary}
    </output>
  );
};

const ROLE_OPTIONS: readonly { kind: HouseholdGroup; label: string }[] = [
  { kind: "employee", label: "Zaměstnanec" },
  { kind: "osvc_pausal", label: "OSVČ paušální daň" },
  { kind: "osvc_expenses", label: "OSVČ výdaje / paušál" },
  { kind: "sro_owner", label: "Majitel s. r. o." },
  { kind: "pensioner", label: "Důchodce" },
];

type HouseholdTableGroupKey =
  | "families_pensioners"
  | "employees_no_children"
  | "entrepreneurs_no_children";

const HOUSEHOLD_TABLE_GROUPS: readonly {
  readonly key: HouseholdTableGroupKey;
  readonly label: string;
}[] = [
  { key: "families_pensioners", label: "Rodiny s dětmi a důchodci" },
  { key: "employees_no_children", label: "Zaměstnanci bez dětí" },
  { key: "entrepreneurs_no_children", label: "Podnikatelé bez dětí" },
];

function getHouseholdTableGroup(
  h: HouseholdImpactResult,
): HouseholdTableGroupKey {
  if (h.children > 0 || h.group === "pensioner") {
    return "families_pensioners";
  }
  switch (h.group) {
    case "employee":
      return "employees_no_children";
    case "osvc_pausal":
    case "osvc_expenses":
    case "sro_owner":
      return "entrepreneurs_no_children";
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type SliderKey = "y" | "vat" | "pen" | "xw" | "xc" | "zp" | "zpc";

const CZ_QUOTA_2025 = EU_TAX_QUOTA_2025.postCommunist.find((c) => c.isCzechia);
if (!CZ_QUOTA_2025) {
  throw new Error("EU_TAX_QUOTA_2025.postCommunist is missing Czechia");
}
const IE_QUOTA_2025 = EU_TAX_QUOTA_2025.western.find((c) => c.code === "IE");
if (!IE_QUOTA_2025) {
  throw new Error("EU_TAX_QUOTA_2025.western is missing Ireland");
}
const CZ_VS_POST_COMM_PP =
  Math.round((CZ_QUOTA_2025.pct - EU_TAX_QUOTA_2025.postCommunistAvgPct) * 10) /
  10;
const CZ_VS_POST_COMM_TEXT =
  CZ_VS_POST_COMM_PP === 0
    ? "leží přesně na něm"
    : `leží jen o ${Math.abs(CZ_VS_POST_COMM_PP).toFixed(1).replace(".", ",")} procentního bodu ${
        CZ_VS_POST_COMM_PP > 0 ? "nad ním" : "pod ním"
      }`;
const POST_COMMUNIST_WITH_CZ2026: readonly EuTaxQuotaCountry[] = [
  ...EU_TAX_QUOTA_2025.postCommunist.map((c) =>
    c.isCzechia
      ? { ...c, name: `Česko ${EU_TAX_QUOTA_2025.year} (Eurostat)` }
      : c,
  ),
  {
    code: "CZ2026",
    name: `Česko 2026 bez reformy (výhled MF${NBSP}ČR)`,
    pct: MACRO_2026.todayTaxToGdpEsaPct,
    isCzechia: true as const,
  },
].toSorted((a, b) => b.pct - a.pct);

type QuotaListRow =
  | { kind: "country"; country: EuTaxQuotaCountry }
  | { kind: "live"; pct: number };

function withLiveQuotaRow(
  countries: readonly EuTaxQuotaCountry[],
  livePct: number,
): QuotaListRow[] {
  const rows: QuotaListRow[] = [];
  let inserted = false;
  for (const country of countries) {
    if (!inserted && livePct >= country.pct) {
      rows.push({ kind: "live", pct: livePct });
      inserted = true;
    }
    rows.push({ kind: "country", country });
  }
  if (!inserted) {
    rows.push({ kind: "live", pct: livePct });
  }
  return rows;
}

interface SliderDef {
  key: SliderKey;
  id: string;
  label: string;
  chipLabel: string;
  valueText: string;
  chipValue: string;
  valueUnit: "pct" | "amount";
  ariaLabel: string;
  ariaValueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (rawValue: number) => void;
}

function mergeCalculatorSearch(
  currentSearch: string,
  configQuery: string,
): string {
  const params = new URLSearchParams(currentSearch);
  for (const key of CALCULATOR_URL_PARAM_KEYS) {
    params.delete(key);
  }
  if (configQuery) {
    for (const [key, value] of new URLSearchParams(configQuery)) {
      params.set(key, value);
    }
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

function isSameConfig(a: SevenNumberConfig, b: SevenNumberConfig): boolean {
  return (
    a.yRate === b.yRate &&
    a.vatRate === b.vatRate &&
    a.xWorkerYearly === b.xWorkerYearly &&
    a.xChildYearly === b.xChildYearly &&
    a.healthAdultMonthly === b.healthAdultMonthly &&
    a.healthChildWeight === b.healthChildWeight &&
    a.pensionTaxRate === b.pensionTaxRate &&
    a.exciseMode === b.exciseMode
  );
}

export const TaxReformCalculator: FC<TaxReformCalculatorProps> = ({
  modelMeta,
  postcardsIntro,
  postcardsBridge,
  politicalRealityNote,
}) => {
  const [config, setConfig] = useState<SevenNumberConfig>(
    DEFAULT_PETADVACITKY_CONFIG,
  );
  const [activeMobileSlider, setActiveMobileSlider] = useState<SliderKey>("xw");
  const [mobilePickerOpen, setMobilePickerOpen] = useState<boolean>(false);
  const [showRealAfterVat, setShowRealAfterVat] = useState<boolean>(true);
  const [includePrivateSaving, setIncludePrivateSaving] =
    useState<boolean>(false);
  const [expandedRows, setExpandedRows] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [copiedShareUrl, setCopiedShareUrl] = useState<boolean>(false);
  const hasHydratedUrlRef = useRef<boolean>(false);
  const initialHydratedQueryRef = useRef<string | null>(null);
  const lastSearchRef = useRef<string>("");
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const mobileParamBtnRef = useRef<HTMLButtonElement>(null);
  const tableSegRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobilePickerOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (deckRef.current && !deckRef.current.contains(e.target as Node)) {
        setMobilePickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobilePickerOpen(false);
        mobileParamBtnRef.current?.focus();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      if (
        deckRef.current &&
        e.target instanceof Node &&
        !deckRef.current.contains(e.target)
      ) {
        setMobilePickerOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [mobilePickerOpen]);

  useEffect(() => {
    // Back, Forward and reload restore the scroll position, so they must not scroll.
    const [navigation] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    const scrollToCalculator = navigation?.type === "navigate";

    const applyFromSearch = (isInitial: boolean) => {
      const parsed = parseConfigFromQuery(window.location.search);
      if (parsed.hasParams) {
        if (
          isInitial &&
          !isSameConfig(DEFAULT_PETADVACITKY_CONFIG, parsed.config)
        ) {
          initialHydratedQueryRef.current = formatConfigToQuery(parsed.config);
        }
        setConfig((prev) =>
          isSameConfig(prev, parsed.config) ? prev : parsed.config,
        );
        if (isInitial && scrollToCalculator && !window.location.hash) {
          window.requestAnimationFrame(() => {
            document
              .getElementById(CALCULATOR_SECTIONS.calculator.id)
              ?.scrollIntoView({
                behavior: prefersReducedMotion() ? "auto" : "smooth",
              });
          });
        }
        return;
      }

      if (!isInitial) {
        setConfig((prev) =>
          isSameConfig(prev, DEFAULT_PETADVACITKY_CONFIG)
            ? prev
            : DEFAULT_PETADVACITKY_CONFIG,
        );
      }
    };

    applyFromSearch(true);
    lastSearchRef.current = window.location.search;
    hasHydratedUrlRef.current = true;

    const onPopState = () => {
      if (window.location.search === lastSearchRef.current) return;
      lastSearchRef.current = window.location.search;
      applyFromSearch(false);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      if (copiedTimerRef.current !== null) {
        clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedUrlRef.current) return;
    const timer = window.setTimeout(() => {
      const nextSearch = mergeCalculatorSearch(
        window.location.search,
        formatConfigToQuery(config),
      );
      if (nextSearch !== window.location.search) {
        replaceUrl(
          `${window.location.pathname}${nextSearch}${window.location.hash}`,
        );
        lastSearchRef.current = nextSearch;
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
    };
  }, [config]);

  const handleCopyShareUrl = async () => {
    const query = formatConfigToQuery(config);
    const shareUrl = `${window.location.origin}${window.location.pathname}${query}#${CALCULATOR_SECTIONS.calculator.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedShareUrl(true);
    if (copiedTimerRef.current !== null) {
      clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = setTimeout(() => setCopiedShareUrl(false), 2000);
  };

  const [custom, setCustom] = useState<CustomProfileInput>({
    kind: "employee",
    monthlyAmount: 65_000,
    secondEarnerGrossMonthly: 0,
    realExpenseRatio: 0.2,
    statutoryExpenseRate: 0.6,
    sroRetainInFirm: false,
    sroAnnualInvestment: 600_000,
    children: 0,
  });
  const [pausalActivityRate, setPausalActivityRate] =
    useState<OsvcLumpSumRate>(0.6);

  const byId = Object.fromEntries(
    POLITICIAN_GUIDE_SCENARIOS.map((s) => [s.id, s]),
  );
  const vetsinaScenario = byId["vetsina"];
  const vetsinaRes = runTaxReformCalculator(vetsinaScenario.config);
  const vetsinaGreen = vetsinaRes.households.filter(
    (h) => h.diffRealMonthly !== null && Math.round(h.diffRealMonthly) > 0,
  ).length;
  const vetsinaTotal = vetsinaRes.households.length;
  const vetsinaDeficitRounded =
    Math.round(
      Math.abs(vetsinaRes.macro.combinedRow1Row2RealBalanceMidMld) / 10,
    ) * 10;

  const rodinyCfg = byId["rodiny"].config;
  const rodinyAdultHealthUp =
    rodinyCfg.healthAdultMonthly -
    DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;
  const praviceAdultHealthUp =
    byId["pravice"].config.healthAdultMonthly -
    DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;

  const politicianGuideItems = [
    {
      scenario: byId["levice"],
      title: "Přidat chudším a důchodcům (levice):",
      body: `dolů DPH, nahoru X,${NBSP}Y${NBSP}i důchodová daň (a s ní důchody) – zaplatí střední a vyšší příjmy, OSVČ a majitelé firem.`,
    },
    {
      scenario: byId["rodiny"],
      title: "Přidat rodinám s dětmi:",
      body: (
        <>
          {staticNbsp(
            `nahoru X${NBSP}na dítě i Y, Zdravotnictví dětí na nulu a dospělých o ${fmtInt(rodinyAdultHealthUp)} Kč nahoru – zaplatí hlavně bezdětní se středními a vyššími příjmy, část i důchodci. Rodiny s minimální mzdou ale přijdou o dnešní daňový bonus a s více dětmi vycházejí níž než dnes (`,
          )}
          <a
            href="#proc-se-nevyplaci-danovy-bonus"
            {...stylex.props(link.base, calcSection.belowDock)}
          >
            {staticNbsp("proč se nevyplácí daňový bonus")}
          </a>
          ).
        </>
      ),
    },
    {
      scenario: byId["pravice"],
      title: "Nižší daň z vyšších příjmů (pravice):",
      body: `dolů Y, X${NBSP}i důchodová daň (a s ní důchody), Zdravotnictví o ${fmtInt(praviceAdultHealthUp)} Kč nahoru – zaplatí nižší a střední příjmy, rodiny a důchodci.`,
    },
    {
      scenario: vetsinaScenario,
      title: "Přidat většině najednou:",
      body: `dolů Y${NBSP}i DPH – zezelená ${vetsinaGreen} z ${vetsinaTotal}${NBSP}domácností, ale rozpočet proti dnešku klesne o ${vetsinaDeficitRounded} miliard. Díru zaplatí nižší výdaje, nebo schodek – tedy později vyšší daně či inflace.`,
    },
    {
      scenario: byId["bez-duchodu"],
      title: "Bez průběžných důchodů (cílový stav po doběhu):",
      body: (
        <>
          {staticNbsp(
            `Důchodová daň na 0 %, Y${NBSP}o bod nahoru – zaměstnancům zbydou tisíce až desetitisíce měsíčně na vlastní spoření s nulovou daní z výnosů, OSVČ s paušálem ale zaplatí víc než dnes. Až doběhnou nároky dnešních důchodců, senioři žijí z úspor a pro nouzi model počítá s `,
          )}
          <a
            href="#proc-duchodova-dan-k-nule"
            {...stylex.props(link.base, calcSection.belowDock)}
          >
            {staticNbsp(
              `orientační záchrannou sítí ${MACRO_2026.steadyStateSeniorSafetyNetMld} miliard`,
            )}
          </a>
          .
        </>
      ),
    },
  ] as const;

  const result = runTaxReformCalculator(config);
  const { macro, households } = result;

  const byGroup: Record<HouseholdTableGroupKey, HouseholdImpactResult[]> = {
    families_pensioners: [],
    employees_no_children: [],
    entrepreneurs_no_children: [],
  };
  for (const h of households) {
    byGroup[getHouseholdTableGroup(h)].push(h);
  }
  const householdGroups = HOUSEHOLD_TABLE_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    items: byGroup[group.key],
  })).filter((group) => group.items.length > 0);

  const customResult = evaluateCustomProfile(
    {
      ...custom,
      statutoryExpenseRate:
        custom.kind === "osvc_pausal"
          ? pausalActivityRate
          : custom.statutoryExpenseRate,
    },
    config,
    macro,
  );

  const updateConfig = (patch: Partial<SevenNumberConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isSteadyState = config.pensionTaxRate <= 0;
  const hasPensionHealthShortfall =
    !isSteadyState && macro.pensionerHealthShortfallMonthly > 0;
  const hasPartialSeniorZpTopUp = hasPensionHealthShortfall;
  const hasSeniorDirectZpUpperBound =
    isSteadyState || hasPensionHealthShortfall;
  const isEuMin = config.exciseMode === "eu_min";
  const yPct = Math.round(config.yRate * 100);
  const penPct = Math.round(config.pensionTaxRate * 100);
  const vatPct = Math.round(config.vatRate * 100);
  const sroWithholdingPctText = fmtCleanDec(
    macro.sroNeutralWithholdingRate * 100,
  );
  const naiveTaxSumPct = yPct + (isSteadyState ? 0 : penPct) + vatPct;
  const directMarginalRate = Math.min(
    1,
    config.yRate + (isSteadyState ? 0 : config.pensionTaxRate),
  );
  const totalMarginalWithVatPct =
    (1 - (1 - directMarginalRate) / (1 + config.vatRate)) * 100;
  const marginalWithVatLabel =
    Math.abs(totalMarginalWithVatPct - Math.round(totalMarginalWithVatPct)) <
    0.05
      ? `${Math.round(totalMarginalWithVatPct)}${NBSP}%`
      : fmtPct(totalMarginalWithVatPct, 1);
  const vatDeltaAbs = Math.abs(macro.healthcare.vatPurchasesDeltaMld)
    .toFixed(1)
    .replace(".", ",");
  const vatDeltaSign = macro.healthcare.vatPurchasesDeltaMld >= 0 ? "+" : "−";
  const b2cExciseSharePct = Math.round(
    MACRO_2026.exciseNonDeductibleShare * 100,
  );
  const euMinExciseDropMld =
    MACRO_2026.exciseEuMinMld - MACRO_2026.exciseCurrentMld;
  const euMinVatBaseDropMld =
    Math.abs(euMinExciseDropMld) * MACRO_2026.exciseNonDeductibleShare;

  const getDisplayDiff = (h: HouseholdImpactResult): number | null => {
    if (h.isNonComparableSteadyStatePensioner) return null;
    if (!showRealAfterVat) {
      if (h.diffNominalMonthly === null) return null;
      return includePrivateSaving && isSteadyState
        ? h.diffNominalMonthly - h.privateSavingMonthly
        : h.diffNominalMonthly;
    }
    return includePrivateSaving && isSteadyState
      ? h.diffRealAfterSavingMonthly
      : h.diffRealMonthly;
  };

  const combinedRow1Row2Status = balanceTone(
    macro.combinedRow1Row2RealBalanceMidMld,
  );
  const zpStatus = balanceTone(
    macro.healthcare.systemBalanceVsTodayVatAdjustedMld,
  );

  const totalDeltaMid =
    macro.totalConsolidatedMidMld - macro.todayConsolidatedMld;
  const vatSelfMld =
    macro.row1VatPublicPurchasesMld + macro.healthcare.vatPurchasesDeltaMld;
  const benefitsVatMld = macro.row1VatDisabilitySocialValorizationMld;
  const pensionsNetChangeMld =
    macro.oldAgePensionsTotalMld -
    macro.healthcare.oldAgePensionersFromRow3Mld -
    macro.todayRow3Mld;
  const returnedToPeopleMld =
    pensionsNetChangeMld + benefitsVatMld + macro.row1SteadySeniorSafetyNetMld;
  const returnedToPeopleRounded = Math.round(returnedToPeopleMld);
  const privDeltaRounded = Math.round(macro.privateTaxExtractionDeltaMidMld);
  const esaInternalZpDeltaMld =
    macro.healthcare.stateNonOldAgeFromRow1Mld +
    macro.healthcare.oldAgePensionersFromRow3Mld -
    MACRO_2026.zpStateTransferTodayMld;
  const indirectGdpDeltaMld =
    macro.vatRevenueMld +
    macro.exciseMld -
    MACRO_2026.revenuesCash.vatMld -
    MACRO_2026.revenuesCash.exciseMld;
  const gdpMarketPriceAdjMld = MACRO_2026.gdpNominalMld + indirectGdpDeltaMld;
  const taxToGdpWithoutNewCircularZpPct =
    (((MACRO_2026.todayTaxToGdpEsaPct / 100) * MACRO_2026.gdpNominalMld +
      totalDeltaMid) /
      gdpMarketPriceAdjMld) *
    100;
  const totalDeltaQuotaPp = (totalDeltaMid / gdpMarketPriceAdjMld) * 100;
  const circularZpQuotaPp =
    (esaInternalZpDeltaMld / gdpMarketPriceAdjMld) * 100;
  const gdpAdjQuotaPp =
    (((MACRO_2026.todayTaxToGdpEsaPct / 100) * MACRO_2026.gdpNominalMld) /
      gdpMarketPriceAdjMld) *
      100 -
    MACRO_2026.todayTaxToGdpEsaPct;
  const todayPubVatPct =
    (MACRO_2026.todayPublicPurchasesVatMld / MACRO_2026.gdpNominalMld) * 100;
  const todayZpTransferPct =
    (MACRO_2026.zpStateTransferTodayMld / MACRO_2026.gdpNominalMld) * 100;

  const effectiveVatDisplay = `${Math.round(config.vatRate * 100)}${NBSP}%`;

  const sliderDefs: readonly SliderDef[] = [
    {
      key: "xw",
      id: "calc-xw",
      label: "Minimum X",
      chipLabel: "X",
      valueText: `${fmtInt(config.xWorkerYearly / 1000)}${NBSP}tis.`,
      chipValue: `${fmtInt(config.xWorkerYearly / 1000)}${NBSP}tis.`,
      valueUnit: "amount",
      ariaLabel: "Nezdanitelné minimum X na pracujícího za rok",
      ariaValueText: `${fmtInt(config.xWorkerYearly / 1000)} tisíc Kč ročně`,
      min: 0,
      max: 400_000,
      step: 10_000,
      value: config.xWorkerYearly,
      onChange: (raw) => {
        const parsed = XWorkerYearly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ xWorkerYearly: parsed.value });
      },
    },
    {
      key: "y",
      id: "calc-y",
      label: "Daň Y",
      chipLabel: "Y",
      valueText: `${yPct}${NBSP}%`,
      chipValue: `${yPct}${NBSP}%`,
      valueUnit: "pct",
      ariaLabel: "Daň Y – pracující (nad X), OSVČ i firmy",
      ariaValueText: `${yPct} %`,
      min: 0,
      max: 60,
      step: 1,
      value: yPct,
      onChange: (raw) => {
        const parsed = YRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ yRate: parsed.value });
      },
    },
    {
      key: "vat",
      id: "calc-vat",
      label: "Jednotná DPH",
      chipLabel: "DPH",
      valueText: effectiveVatDisplay,
      chipValue: effectiveVatDisplay,
      valueUnit: "pct",
      ariaLabel: "Jednotná DPH (minimum EU 15 %)",
      ariaValueText: `${vatPct} %`,
      min: 15,
      max: 30,
      step: 1,
      value: vatPct,
      onChange: (raw) => {
        const parsed = VatRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ vatRate: parsed.value });
      },
    },
    {
      key: "pen",
      id: "calc-pen",
      label: "Důchodová daň",
      chipLabel: "Důch.",
      valueText: `${penPct}${NBSP}%`,
      chipValue: `${penPct}${NBSP}%`,
      valueUnit: "pct",
      ariaLabel: "Důchodová daň nad X pracujícího (0 % = cílový stav)",
      ariaValueText: isSteadyState ? "0 % (cílový stav)" : `${penPct} %`,
      min: 0,
      max: 35,
      step: 1,
      value: penPct,
      onChange: (raw) => {
        const parsed = PensionTaxRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ pensionTaxRate: parsed.value });
      },
    },
    {
      key: "xc",
      id: "calc-xc",
      label: `X na${NBSP}dítě`,
      chipLabel: `X${NBSP}dítě`,
      valueText: `${fmtInt(config.xChildYearly / 1000)}${NBSP}tis.`,
      chipValue: `${fmtInt(config.xChildYearly / 1000)}${NBSP}tis.`,
      valueUnit: "amount",
      ariaLabel: "Odpočet X na každé dítě za rok (jen pro daň Y)",
      ariaValueText: `${fmtInt(config.xChildYearly / 1000)} tisíc Kč ročně za dítě`,
      min: 0,
      max: 400_000,
      step: 10_000,
      value: config.xChildYearly,
      onChange: (raw) => {
        const parsed = XChildYearly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ xChildYearly: parsed.value });
      },
    },
    {
      key: "zp",
      id: "calc-zp",
      label: "Zdravotnictví",
      chipLabel: "Zdrav.",
      valueText: fmtKc(config.healthAdultMonthly),
      chipValue: fmtInt(config.healthAdultMonthly),
      valueUnit: "amount",
      ariaLabel: "Pevná měsíční platba za zdravotnictví dospělého",
      ariaValueText: `${fmtKc(config.healthAdultMonthly)} měsíčně`,
      min: 0,
      max: 8_000,
      step: 250,
      value: config.healthAdultMonthly,
      onChange: (raw) => {
        const parsed = HealthAdultMonthly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ healthAdultMonthly: parsed.value });
      },
    },
    {
      key: "zpc",
      id: "calc-zpc",
      label: `Zdrav.${NBSP}dítěte`,
      chipLabel: `Zdrav.${NBSP}dítě`,
      valueText: fmtKc(macro.healthcare.childMonthlyCzk),
      chipValue: fmtInt(macro.healthcare.childMonthlyCzk),
      valueUnit: "amount",
      ariaLabel: "Měsíční platba za zdravotnictví dítěte",
      ariaValueText: `${fmtKc(macro.healthcare.childMonthlyCzk)} měsíčně (${Math.round(config.healthChildWeight * 100)} % platby dospělého)`,
      min: 0,
      max: 100,
      step: 5,
      value: Math.round(config.healthChildWeight * 100),
      onChange: (raw) => {
        const parsed = HealthChildWeight.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ healthChildWeight: parsed.value });
      },
    },
  ];

  const activeMobileSliderDef =
    sliderDefs.find((s) => s.key === activeMobileSlider) ?? sliderDefs[0];

  const handleRoleChange = (kind: HouseholdGroup) => {
    setCustom((prev) => {
      let nextAmount = prev.monthlyAmount;
      if (kind === "pensioner" && prev.kind !== "pensioner") {
        nextAmount = LAW_2026.pensionAvgOldAgeMonthly;
      } else if (kind === "sro_owner" && prev.kind !== "sro_owner") {
        nextAmount = 125_000;
      } else if (
        (kind === "osvc_pausal" || kind === "osvc_expenses") &&
        prev.kind !== "osvc_pausal" &&
        prev.kind !== "osvc_expenses"
      ) {
        nextAmount = 90_000;
      } else if (kind === "employee" && prev.kind !== "employee") {
        nextAmount = 65_000;
      }
      return {
        ...prev,
        kind,
        monthlyAmount: nextAmount,
      };
    });
  };

  const quotaPostCommunistRows = withLiveQuotaRow(
    POST_COMMUNIST_WITH_CZ2026,
    macro.taxToGdpEsaMidPct,
  );
  const quotaWesternRows = withLiveQuotaRow(
    EU_TAX_QUOTA_2025.western,
    macro.taxToGdpEsaMidPct,
  );
  const liveQuotaLabel = `~${fmtPct(macro.taxToGdpEsaMidPct, 1)}${NBSP}HDP`;
  const pensionerAvgRow = households.find((h) => h.id === "pensioner_avg");
  const pensionerRealDiffMonthly =
    pensionerAvgRow && !pensionerAvgRow.isNonComparableSteadyStatePensioner
      ? pensionerAvgRow.diffRealMonthly
      : null;
  const pensionerRealLabel = isEuMin ? "po DPH a spotř." : "po DPH";
  const nextKpiAnnouncement = `Rozpočet proti dnešku ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}${combinedRow1Row2Status === "blue" ? " (zhruba jako dnes)" : ""}, od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, důchod ${isSteadyState ? "z úspor" : `na účet ${fmtKc(macro.pensionerNetLivingMonthly)}${pensionerRealDiffMonthly !== null ? ` (${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)})` : ""}`}.`;

  const hasThreeResults =
    custom.kind === "sro_owner" &&
    custom.sroRetainInFirm &&
    custom.sroAnnualInvestment <= 0;
  const meNominalTone = signedValueTone(
    customResult.diffNominalMonthly,
    customResult.isNonComparableSteadyStatePensioner,
  );
  const meYear1Tone = signedValueTone(
    customResult.sroYear1DiffMonthly ?? customResult.diffNominalMonthly ?? 0,
  );
  const meRealTone = signedValueTone(
    customResult.diffRealMonthly,
    customResult.isNonComparableSteadyStatePensioner,
  );

  const householdColumnHeaders = (
    <>
      <th
        scope="col"
        {...stylex.props(
          table.columnHeading,
          scrollTable.firstCell,
          table.cellSticky,
          table.columnHeadingSticky,
        )}
      >
        Domácnost / profese
      </th>
      <th
        scope="col"
        {...stylex.props(table.columnHeading, table.columnHeadingNumber)}
        title={`${
          showRealAfterVat
            ? isEuMin
              ? "Rozdíl čisté částky na účtu proti dnešku po započtení změny DPH a spotřebních daní v nákupním koši"
              : "Rozdíl čisté částky na účtu proti dnešku po započtení změny DPH v nákupním koši"
            : "Rozdíl čisté částky na účtu proti dnešku, bez započtení DPH z nákupů"
        }${isSteadyState && includePrivateSaving ? ", u zaměstnanců a OSVČ minus 10 % na vlastní spoření na stáří (majitel s. r. o. na dividendách nemá státní důchod ani dnes)" : ""}`}
      >
        {showRealAfterVat
          ? isEuMin
            ? staticNbsp("Reálně celkem")
            : "Rozdíl po DPH"
          : "Rozdíl na účet"}
      </th>
      <th
        scope="col"
        {...stylex.props(table.columnHeading, table.columnHeadingNumber)}
      >
        Dnes čistě
      </th>
      <th
        scope="col"
        {...stylex.props(table.columnHeading, table.columnHeadingNumber)}
      >
        Nově na účet
      </th>
      <th
        scope="col"
        {...stylex.props(table.columnHeading, table.columnHeadingNumber)}
        title={
          showRealAfterVat
            ? isEuMin
              ? "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). Dopad DPH a spotřebních daní z nákupů je ve sloupci Reálně celkem."
              : "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). DPH z nákupů je jen ve sloupci Rozdíl po DPH."
            : isEuMin
              ? "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). Dopad DPH a spotřebních daní z nákupů se zobrazí po přepnutí na Reálně po DPH a spotř."
              : "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). DPH z nákupů se zobrazí po přepnutí na Reálně po DPH."
        }
      >
        Státu bez DPH
      </th>
      <th
        scope="col"
        {...stylex.props(
          table.columnHeading,
          table.columnHeadingNumber,
          scrollTable.lastCell,
        )}
        title="Kolik procent z každé další vydělané koruny (ceny práce / zisku) si vezme stát: dnes → nově."
      >
        Mezní sazba
      </th>
    </>
  );

  return (
    <section
      id={CALCULATOR_SECTIONS.calculator.id}
      aria-labelledby="kalkulacka-nadpis"
      {...stylex.props(section.root)}
    >
      <span
        id="okruh-07"
        aria-hidden="true"
        {...stylex.props(section.anchor, layout.anchorSpan)}
      />
      <div {...stylex.props(ruled.top, calcSection.implHead)}>
        <h2 id="kalkulacka-nadpis" {...stylex.props(text.h2, section.title)}>
          {CALCULATOR_SECTIONS.calculator.text}
        </h2>
        <span data-grid="meta" {...stylex.props(text.meta)}>
          {staticNbsp(`ČR${NBSP}2026 · stav k ${modelMeta.modelDate}`)}
        </span>
      </div>
      <div {...stylex.props(guide.root)}>
        <p {...stylex.props(text.body)}>
          {staticNbsp("A nyní si můžete zahrát na politiky a nastavit všech ")}
          <a href="#sedm-cisel" {...stylex.props(link.base)}>
            {staticNbsp("sedm čísel")}
          </a>
          {staticNbsp(
            ". Vlastní hodnoty si nastavíte táhly a všechna čísla v kalkulačce včetně pohlednic se hned přepočítají. Výchozí pětadvacítky nejsou návrhem ",
          )}
          <em>{staticNbsp("Dekonstrukce státu")}</em>
          {staticNbsp(" – jsou to prostě jen ")}
          <strong {...stylex.props(text.bold)}>
            {staticNbsp("vtipná, snadno zapamatovatelná")}
          </strong>
          {staticNbsp(" čísla.")}
        </p>
        <div data-print="none" {...stylex.props(guide.actions)}>
          <button
            type="button"
            data-grid="btn-sm"
            {...stylex.props(button.small, guide.copyButton)}
            onClick={() => {
              void handleCopyShareUrl();
            }}
          >
            {copiedShareUrl ? "Odkaz zkopírován" : "Kopírovat odkaz"}
          </button>
        </div>
      </div>

      {/* Živá zóna kalkulačky: jediný přichycený ovládací panel jede až po Problém politické reality */}
      <div {...stylex.props(section.liveScope)}>
        <div
          ref={deckRef}
          role="region"
          aria-label="Nastavení sedmi čísel daňové reformy"
          data-grid="calc__deck"
          {...stylex.props(deck.root, mobilePickerOpen && deck.rootOpen)}
        >
          <KpiLiveAnnouncer
            announcement={nextKpiAnnouncement}
            config={config}
            initialHydratedQueryRef={initialHydratedQueryRef}
          />
          <output
            {...stylex.props(text.srOnly)}
            aria-live="polite"
            aria-atomic="true"
          >
            {copiedShareUrl
              ? "Odkaz s nastavením kalkulačky byl zkopírován do schránky."
              : ""}
          </output>
          {/* Řádek 1: živá bilance rozpočtu, důchod a daňová kvóta */}
          <div {...stylex.props(deck.status)}>
            <div {...stylex.props(deck.metrics)}>
              <span
                {...stylex.props(deck.metric)}
                title="Rozdíl proti dnešnímu rozpočtu (stát + zdravotnictví)"
              >
                <span>Rozpočet</span>{" "}
                <strong
                  {...stylex.props(
                    deck.metricValue,
                    valueTones[combinedRow1Row2Status],
                  )}
                >
                  {fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}
                  {combinedRow1Row2Status === "blue" && (
                    <span {...stylex.props(text.srOnly)}>
                      {" "}
                      (zhruba jako dnes)
                    </span>
                  )}
                </strong>
              </span>
              <span
                {...stylex.props(deck.separator, deck.separatorPeople)}
                aria-hidden="true"
              >
                ·
              </span>
              <span
                {...stylex.props(deck.metric, deck.metricPeople)}
                title={czechNbsp(
                  `Změna výběru daní a odvodů od lidí a firem proti dnešku bez DPH veřejných nákupů (střed ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0)}).`,
                )}
              >
                <span>{`Od lidí a${NBSP}firem`}</span>{" "}
                <strong {...stylex.props(deck.metricValue)}>
                  {fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}
                </strong>
              </span>
              <span {...stylex.props(deck.separator)} aria-hidden="true">
                ·
              </span>
              <span
                {...stylex.props(deck.metric)}
                title={
                  isSteadyState
                    ? "Cílový stav: senioři žijí z vlastních úspor"
                    : hasPensionHealthShortfall
                      ? `Důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje platbu za zdravotnictví ${fmtKc(config.healthAdultMonthly)}, zbytek doplácí z úspor`
                      : `Nominálně na účet po zdravotnictví (hrubý důchod ${fmtKc(macro.pensionMonthlyGross)} minus ${fmtKc(config.healthAdultMonthly)} za zdravotnictví)${pensionerRealDiffMonthly !== null ? `; reálně ${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)} proti dnešním ${fmtKc(LAW_2026.pensionAvgOldAgeMonthly)}` : ""}`
                }
              >
                <span>
                  Důchod
                  <span
                    data-calc="dock-long"
                    {...stylex.props(deck.metricLong)}
                  >
                    {isSteadyState ? ` na${NBSP}život` : ` na${NBSP}účet`}
                  </span>
                </span>{" "}
                <strong {...stylex.props(deck.metricValue)}>
                  {isSteadyState
                    ? `z${NBSP}úspor`
                    : fmtKc(macro.pensionerNetLivingMonthly)}
                </strong>
              </span>
            </div>
            <span
              {...stylex.props(deck.marginalRate)}
              title={czechNbsp(
                `Z každé další koruny nad X jde ${Math.round(directMarginalRate * 100)} % přímo státu a ze zbytku při plně zdaněné spotřebě ${vatPct} % DPH – celkem ${fmtCleanDec(totalMarginalWithVatPct)} % (ne naivní součet ${naiveTaxSumPct} %).`,
              )}
            >
              {staticNbsp("mezní nad X s DPH: ")}
              <strong {...stylex.props(deck.metricValue)}>
                {marginalWithVatLabel}
              </strong>
              {` (ne${NBSP}${naiveTaxSumPct}${NBSP}%)`}
            </span>
          </div>

          {/* Široký panel: 4 × 2 kompaktní mřížka (7 táhel + akce) */}
          <div {...stylex.props(deck.sliders)}>
            {sliderDefs.map((s) => (
              <div key={s.key} {...stylex.props(deck.slider)}>
                <div {...stylex.props(deck.sliderHead)}>
                  <label
                    htmlFor={s.id}
                    {...stylex.props(deck.sliderTitle)}
                    title={s.ariaLabel}
                  >
                    {s.label}
                  </label>
                  <span {...stylex.props(deck.sliderValue)}>{s.valueText}</span>
                </div>
                <input
                  id={s.id}
                  type="range"
                  data-grid="range"
                  {...stylex.props(figure.range, deck.sliderRange)}
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  autoComplete="off"
                  value={s.value}
                  aria-label={s.ariaLabel}
                  aria-valuetext={s.ariaValueText}
                  onChange={(e) => s.onChange(Number(e.target.value))}
                />
              </div>
            ))}

            <div data-print="none" {...stylex.props(deck.actions)}>
              <button
                type="button"
                data-grid="calc__deck-btn"
                {...stylex.props(
                  control.framed,
                  control.focusInside,
                  deck.actionButton,
                )}
                onClick={() => setConfig(DEFAULT_PETADVACITKY_CONFIG)}
              >
                Obnovit pětadvacítky
              </button>
              <button
                type="button"
                data-grid="calc__deck-btn"
                {...stylex.props(
                  control.framed,
                  control.focusInside,
                  deck.actionButton,
                )}
                onClick={() => {
                  void handleCopyShareUrl();
                }}
              >
                {copiedShareUrl ? "Odkaz zkopírován" : "Kopírovat odkaz"}
              </button>
            </div>
          </div>

          {/* Úzký panel s volbou parametru a jedním táhlem */}
          <div data-print="none" {...stylex.props(mobileDeck.root)}>
            <div
              {...stylex.props(
                mobileDeck.slider,
                mobilePickerOpen && mobileDeck.sliderOpen,
              )}
            >
              <button
                ref={mobileParamBtnRef}
                type="button"
                data-grid="calc__mobile-param-btn"
                {...stylex.props(
                  control.focusInside,
                  mobileDeck.param,
                  mobilePickerOpen && mobileDeck.paramOpen,
                )}
                aria-expanded={mobilePickerOpen}
                aria-controls="calc-mobile-picker"
                onClick={() => setMobilePickerOpen((open) => !open)}
              >
                <span {...stylex.props(text.strong)}>
                  {activeMobileSliderDef.label}
                </span>
                <span
                  {...stylex.props(mobileDeck.paramSeparator)}
                  aria-hidden="true"
                >
                  ·
                </span>
                <span
                  {...stylex.props(
                    mobileDeck.paramValue,
                    activeMobileSliderDef.valueUnit === "pct" &&
                      mobileDeck.paramValuePct,
                  )}
                >
                  {activeMobileSliderDef.valueText}
                </span>
                <span
                  {...stylex.props(mobileDeck.paramChevron)}
                  aria-hidden="true"
                >
                  {mobilePickerOpen ? "▴" : "▾"}
                </span>
              </button>
              <input
                id="calc-mobile-range"
                type="range"
                data-grid="range"
                {...stylex.props(figure.range, mobileDeck.range)}
                min={activeMobileSliderDef.min}
                max={activeMobileSliderDef.max}
                step={activeMobileSliderDef.step}
                autoComplete="off"
                value={activeMobileSliderDef.value}
                aria-label={activeMobileSliderDef.ariaLabel}
                aria-valuetext={activeMobileSliderDef.ariaValueText}
                onChange={(e) =>
                  activeMobileSliderDef.onChange(Number(e.target.value))
                }
              />
            </div>

            <div
              id="calc-mobile-picker"
              {...stylex.props(mobileDeck.chips)}
              role="group"
              aria-label="Výběr parametru"
              hidden={!mobilePickerOpen}
            >
              {sliderDefs.map((s) => {
                const isActive = s.key === activeMobileSliderDef.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    data-grid="calc__mobile-chip"
                    {...stylex.props(
                      control.framed,
                      control.focusInside,
                      mobileDeck.chip,
                      isActive && mobileDeck.chipActive,
                    )}
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveMobileSlider(s.key);
                      setMobilePickerOpen(false);
                      window.requestAnimationFrame(() => {
                        mobileParamBtnRef.current?.focus();
                      });
                    }}
                  >
                    <span
                      {...stylex.props(
                        mobileDeck.chipLabel,
                        isActive && mobileDeck.chipLabelActive,
                      )}
                    >
                      {s.chipLabel}
                    </span>
                    <span
                      {...stylex.props(
                        mobileDeck.chipValue,
                        isActive && tone.blue,
                      )}
                    >
                      {s.chipValue}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                data-grid="calc__mobile-chip"
                {...stylex.props(
                  control.framed,
                  control.focusInside,
                  mobileDeck.chip,
                  mobileDeck.chipReset,
                  stylex.defaultMarker(),
                )}
                aria-label="Obnovit výchozí pětadvacítky"
                title="Obnovit výchozí pětadvacítky"
                onClick={() => {
                  setConfig(DEFAULT_PETADVACITKY_CONFIG);
                  setMobilePickerOpen(false);
                }}
              >
                <span
                  {...stylex.props(
                    mobileDeck.chipLabel,
                    mobileDeck.chipLabelReset,
                  )}
                >
                  Obnovit
                </span>
                <span
                  {...stylex.props(
                    mobileDeck.chipValue,
                    mobileDeck.chipValueReset,
                  )}
                >
                  25
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 klíčové KPI dlaždice */}
        <div {...stylex.props(kpi.grid)}>
          <div
            data-grid="calc__kpi"
            {...stylex.props(control.framed, kpi.card, control.topBlue)}
          >
            <KpiLabel>{staticNbsp("Od lidí a firem")}</KpiLabel>
            <KpiValue>
              {fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}
              <span {...stylex.props(text.srOnly)}>
                {" (rozdíl proti dnešku bez DPH veřejných nákupů)"}
              </span>
            </KpiValue>
            <KpiDetail>
              {czechNbsp(
                isSteadyState
                  ? `${returnedToPeopleRounded < 0 ? `o ${fmtMld(Math.abs(returnedToPeopleMld), 0)} méně lidem` : `${fmtSignedMld(returnedToPeopleMld, 0)} lidem`} (důchody ${fmtSignedShort(pensionsNetChangeMld)}, síť ${fmtSignedShort(macro.row1SteadySeniorSafetyNetMld)}, dávky ${fmtSignedShort(benefitsVatMld)}) · rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0).replace(`${NBSP}mld.`, "")} · výběr ${fmtMld(macro.totalConsolidatedMidMld, 0)} (${fmtSignedShort(totalDeltaMid)}; DPH státu ${fmtSignedShort(vatSelfMld)}; vč. až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} zdrav. z úspor)`
                  : `${
                      returnedToPeopleRounded > 0
                        ? privDeltaRounded > 0
                          ? `${fmtMld(returnedToPeopleMld, 0)} zpět lidem`
                          : `${fmtSignedMld(returnedToPeopleMld, 0)} lidem navíc`
                        : returnedToPeopleRounded < 0
                          ? `o ${fmtMld(Math.abs(returnedToPeopleMld), 0)} méně lidem`
                          : "0 mld. změna lidem"
                    } (důchody ${fmtSignedShort(pensionsNetChangeMld)}, dávky ${fmtSignedShort(benefitsVatMld)}) · rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0).replace(`${NBSP}mld.`, "")} · výběr ${fmtMld(macro.totalConsolidatedMidMld, 0)} (${fmtSignedShort(totalDeltaMid)}; DPH státu ${fmtSignedShort(vatSelfMld)})${hasPensionHealthShortfall ? ` · z úspor až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)}` : ""}`,
              )}
            </KpiDetail>
          </div>

          <div
            data-grid="calc__kpi"
            {...stylex.props(
              control.framed,
              kpi.card,
              kpiTones[combinedRow1Row2Status],
            )}
          >
            <KpiLabel>Rozpočet</KpiLabel>
            <KpiValue valueTone={combinedRow1Row2Status}>
              {fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}
              {combinedRow1Row2Status === "blue" && (
                <span {...stylex.props(text.srOnly)}> (zhruba jako dnes)</span>
              )}
            </KpiValue>
            <KpiDetail valueTone={combinedRow1Row2Status}>
              {czechNbsp(
                `${combinedRow1Row2Status === "blue" ? `zhruba jako dnes (±${fmtMld(BALANCE_NEUTRAL_BAND_MLD)})${NBSP}· ` : `proti dnešku${NBSP}· `}stát + zdravotnictví${NBSP}· rozptyl ${fmtSignedRangeMld(macro.combinedRow1Row2RealBalanceConsMld, macro.combinedRow1Row2RealBalanceHrMld, 0)}`,
              )}
            </KpiDetail>
          </div>

          <div
            data-grid="calc__kpi"
            {...stylex.props(control.framed, kpi.card, kpiTones[zpStatus])}
          >
            <KpiLabel>Zdravotnictví</KpiLabel>
            <KpiValue valueTone={zpStatus}>
              {fmtSignedMld(
                macro.healthcare.systemBalanceVsTodayVatAdjustedMld,
                0,
              )}
              <span {...stylex.props(text.srOnly)}> (rozdíl proti dnešku)</span>
            </KpiValue>
            <KpiDetail valueTone={zpStatus}>
              {czechNbsp(
                `vybere ${fmtNumDec(macro.healthcare.totalSystemFundingMld, 1)} z ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} (dnes ${fmtNumDec(macro.healthcare.todaySystemFundingMld, 1)}${NBSP}${vatDeltaSign}${NBSP}${vatDeltaAbs} za DPH)${hasSeniorDirectZpUpperBound ? `${NBSP}· horní odhad` : ""}${NBSP}· už započteno v Rozpočtu`,
              )}
            </KpiDetail>
          </div>

          <div
            data-grid="calc__kpi"
            {...stylex.props(control.framed, kpi.card, control.topBlue)}
          >
            <KpiLabel>Důchod na život</KpiLabel>
            <KpiValue>
              {isSteadyState
                ? `0${NBSP}Kč`
                : fmtKc(macro.pensionerNetLivingMonthly)}
            </KpiValue>
            <KpiDetail>
              {isSteadyState
                ? `cílový stav po doběhu průběžných důchodů${NBSP}· vlastní úspory`
                : hasPensionHealthShortfall
                  ? czechNbsp(
                      `0 Kč na život${NBSP}· zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}${NBSP}· srážka z výplaty zisku ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`,
                    )
                  : czechNbsp(
                      `${pensionerRealDiffMonthly !== null ? `${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)} vs. dnes · ` : ""}hrubě ${fmtKc(macro.pensionMonthlyGross)} (−${fmtKc(config.healthAdultMonthly)} zdrav.) · srážka s.${NBSP}r.${NBSP}o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`,
                    )}
            </KpiDetail>
          </div>
        </div>

        {/* Srovnání daňové kvóty (% HDP) napříč EU27 – bez čísel v zavřené hlavičce */}
        <details
          id="danova-kvota"
          data-grid="calc__details"
          {...stylex.props(
            disclosure.calcRoot,
            details.rootQuota,
            calcSection.belowDock,
          )}
        >
          <summary
            data-grid="calc__summary"
            {...stylex.props(
              disclosure.toggle,
              disclosure.calcSummary,
              calcSection.belowDock,
            )}
          >
            <span>
              {staticNbsp(
                "Daňová kvóta a srovnání s EU (metodika Eurostat ESA 2010)",
              )}
            </span>
            <Chevron />
          </summary>
          <div {...stylex.props(details.body, details.bodyText)}>
            <p {...stylex.props(text.small, details.lead)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp(
                  "Evropská daňová kvóta je jen orientační srovnání.",
                )}
              </strong>{" "}
              {staticNbsp(
                `Eurostat (ESA 2010) do ní počítá i peníze, které stát platí sám sobě nebo hned vrací lidem – v Česku platbu státu za státní pojištěnce (${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)}, ${fmtNumDec(todayZpTransferPct, 1)} % HDP) i DPH z nákupů státu a nemocnic (${fmtMld(MACRO_2026.todayPublicPurchasesVatMld, 0)}, ${fmtNumDec(todayPubVatPct, 1)} % HDP), v Německu a Rakousku zdravotní odvody strhávané přímo z důchodů.`,
              )}
            </p>
            <p {...stylex.props(text.small, details.lead)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp("Při vašem nastavení")}
              </strong>{" "}
              {czechNbsp(
                `vychází kvóta podle pravidel Eurostatu na ${liveQuotaLabel} proti dnešním ${fmtPct(MACRO_2026.todayTaxToGdpEsaPct, 1)}. Rozdíl tvoří tři položky: změna celkového výběru ${fmtSignedMld(totalDeltaMid, 0)} (od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, DPH veřejných nákupů ${fmtSignedMld(vatSelfMld, 0)} → ${fmtSignedPp(totalDeltaQuotaPp)}), ${
                  esaInternalZpDeltaMld > 0.5
                    ? `nová kruhová platba za zdravotnictví ${fmtSignedMld(esaInternalZpDeltaMld, 0)} (${fmtSignedPp(circularZpQuotaPp)} – důchodci platí zdravotnictví z důchodu ${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} a stát za nepracující ${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)} místo dnešních ${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)}, takže stát peníze vyplatí v důchodu a hned z nich započte povinnou platbu za zdravotnictví)`
                    : `změna vnitřních plateb za zdravotnictví ${fmtSignedMld(esaInternalZpDeltaMld, 0)} (${fmtSignedPp(circularZpQuotaPp)} – stát za nepracující ${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)} a důchodci z důchodu ${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} místo dnešních ${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)})`
                } a změna tržního HDP vlivem DPH a spotřebních daní ${fmtSignedMld(indirectGdpDeltaMld, 0)} (${fmtSignedPp(gdpAdjQuotaPp)}).${
                  esaInternalZpDeltaMld > 0.5
                    ? ` Při zachování dnešní výše těchto plateb by kvóta vyšla na ~${fmtPct(taxToGdpWithoutNewCircularZpPct, 1)} HDP.`
                    : isSteadyState
                      ? " Jde o horní odhad: počítá s tím, že senioři platí celé zdravotnictví ze svých úspor."
                      : ""
                }`,
              )}
            </p>
            <p {...stylex.props(text.small, details.lead)}>
              {staticNbsp(
                `Srovnávejme srovnatelné: průměr 11${NBSP}postkomunistických zemí EU je `,
              )}
              <strong {...stylex.props(text.bold)}>
                {staticNbsp(
                  `${fmtPct(EU_TAX_QUOTA_2025.postCommunistAvgPct, 1)}${NBSP}HDP`,
                )}
              </strong>
              {" a "}
              <strong {...stylex.props(text.bold)}>
                {staticNbsp(`Česko (${fmtPct(CZ_QUOTA_2025.pct, 1)})`)}
              </strong>
              {staticNbsp(` ${CZ_VS_POST_COMM_TEXT}. Vážený průměr celé EU (`)}
              <strong {...stylex.props(text.bold)}>
                {staticNbsp(
                  `${fmtPct(EU_TAX_QUOTA_2025.eu27WeightedPct, 1)}${NBSP}HDP`,
                )}
              </strong>
              {staticNbsp(
                ") táhnou západní země bez 40 let komunismu a s generacemi nahromaděného bohatství.",
              )}
            </p>
            <div {...stylex.props(details.columns)}>
              <div>
                <ListTitle>
                  {staticNbsp("Postkomunistické země EU (11)")}
                </ListTitle>
                <div data-grid="calc__kv-list" {...stylex.props(details.list)}>
                  {quotaPostCommunistRows.map((row) =>
                    row.kind === "live" ? (
                      <ListRow
                        key="live-postcomm"
                        value={<>~{fmtPct(row.pct, 1)}</>}
                        isLive
                      >
                        Vaše nastavení
                      </ListRow>
                    ) : (
                      <ListRow
                        key={row.country.code}
                        value={fmtPct(row.country.pct, 1)}
                        isCzechia={row.country.isCzechia}
                      >
                        {staticNbsp(row.country.name)}
                      </ListRow>
                    ),
                  )}
                </div>
              </div>

              <div>
                <ListTitle>
                  {staticNbsp("Západní a jižní země EU (16)")}
                </ListTitle>
                <div data-grid="calc__kv-list" {...stylex.props(details.list)}>
                  {quotaWesternRows.map((row) =>
                    row.kind === "live" ? (
                      <ListRow
                        key="live-west"
                        value={<>~{fmtPct(row.pct, 1)}</>}
                        isLive
                      >
                        Vaše nastavení
                      </ListRow>
                    ) : (
                      <ListRow
                        key={row.country.code}
                        value={fmtPct(row.country.pct, 1)}
                      >
                        {row.country.name}
                        {row.country.note ?? ""}
                      </ListRow>
                    ),
                  )}
                </div>
              </div>
            </div>
            <p
              data-grid="calc__me-note"
              {...stylex.props(text.bl, control.smallText, personal.note)}
            >
              {czechNbsp(
                `Zdroj srovnání EU: Eurostat gov_10a_taxag (${EU_TAX_QUOTA_2025.year}, metodika ESA 2010: celkové daně a povinné sociální a zdravotní odvody vč. plateb státu za státní pojištěnce v${NBSP}%${NBSP}HDP); výchozí Česko 2026 bez reformy (${fmtPct(MACRO_2026.todayTaxToGdpEsaPct, 1)}${NBSP}HDP) vychází z Fiskálního výhledu MF${NBSP}ČR XI/2026, HDP ${fmtInt(MACRO_2026.gdpNominalMld)} mld. Kč z predikce VIII/2026 (upraveno o změnu DPH a spotřebních daní ${fmtSignedMld(indirectGdpDeltaMld, 0)}).${hasPensionHealthShortfall ? " Odhad ESA je horní hranicí: počítá s tím, že důchodci doplatí z úspor zdravotnictví, které jim důchod nepokryje." : ""} *${NBSP}Irsku (${fmtPct(IE_QUOTA_2025.pct, 1)}) nafukují HDP zisky, které tam účetně přesouvají nadnárodní firmy, takže kvóta vychází uměle nízko.`,
              )}
            </p>
          </div>
        </details>

        {/* Živé daňové přiznání na dvě pohlednice – hned pod táhly a KPI */}
        <InteractivePostcards
          config={config}
          macro={macro}
          childrenCount={custom.children}
          onChildrenChange={(children) =>
            setCustom((prev) => ({
              ...prev,
              children: Math.min(
                MAX_CHILDREN,
                Math.max(0, Math.round(children)),
              ),
            }))
          }
          introContent={postcardsIntro}
          bridgeContent={postcardsBridge}
        />

        {/* Tabulka 15 typických případů */}
        <div {...stylex.props(calcSection.block)}>
          <div {...stylex.props(calcSection.blockHead)}>
            <h3
              id={CALCULATOR_SECTIONS.households.id}
              {...stylex.props(text.h3, section.title, calcSection.belowDock)}
            >
              {CALCULATOR_SECTIONS.households.text}
            </h3>
          </div>

          <p {...stylex.props(text.body, calcSection.intro)}>
            {staticNbsp("Až budete koukat na čísla, mějte na paměti:")}
          </p>

          <ul {...stylex.props(guide.list)}>
            <li {...stylex.props(text.bl, guide.listItem)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp("Výpočet je statický:")}
              </strong>{" "}
              {staticNbsp(
                "v režimu „Reálně po DPH“ hned promítne změnu DPH do cen, ale nepočítá reakce ekonomiky (například růst mezd díky okamžitému 100% odpisu investic). Při výchozích pětadvacítkách tak po DPH zčervenají i domácnosti, kterým na účtu zbude víc – samoživitelka, rodina s 1 dítětem i starobní důchodce.",
              )}
            </li>
            <li {...stylex.props(text.bl, guide.listItem)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp("Tabulka nepočítá zrušené daně")}
              </strong>
              {staticNbsp(
                ", například daň z nemovitostí (asi 24 miliard ročně) ani z úroků a akcií (včetně dividend drobných akcionářů) – a nepočítá ani dávky. Superdávka s testem příjmu i majetku zůstává a stát ji zvedne o dopad DPH.",
              )}
            </li>
            <li {...stylex.props(text.bl, guide.listItem)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp("OSVČ ze zisku i majitel s. r. o. při výplatě")}
              </strong>{" "}
              {staticNbsp(
                "zaplatí přesně tolik jako zaměstnanec se stejným příjmem – to není chyba, ale záměr (viz ",
              )}
              <a
                href="/blog/milionarska-dan-chudym-nepomaha-co-tedy#proc-kalkulacka-zvedla-dane-osvc-a-jednoclennym-s-r-o"
                {...stylex.props(link.base, calcSection.belowDock)}
              >
                {staticNbsp(
                  "Proč kalkulačka zvedla daně OSVČ a jednočlenným s. r. o.",
                )}
              </a>
              {staticNbsp(
                "). Zisk ponechaný ve firmě tabulka nepočítá – spočítáte si ho v ",
              )}
              <a
                href={`#${CALCULATOR_SECTIONS.me.id}`}
                {...stylex.props(link.base, calcSection.belowDock)}
              >
                {staticNbsp(`„${CALCULATOR_SECTIONS.me.text}“`)}
              </a>
              .
            </li>
            <li {...stylex.props(text.bl, guide.listItem)}>
              <strong {...stylex.props(text.bold)}>
                {staticNbsp(
                  "Při výchozích pětadvacítkách jsou mzdy od mediánu výš červené i bez DPH.",
                )}
              </strong>{" "}
              {staticNbsp(
                `Z každé koruny ceny práce nad X${NBSP}jde 25 % na daň Y${NBSP}a 25 % na důchodovou daň, a ta nemá strop. Dnešní sociální odvody končí na stropu ${fmtInt(LAW_2026.spCapMonthly)} Kč hrubého měsíčně – proto ředitel s milionem měsíčně ztrácí nejvíc.`,
              )}
            </li>
          </ul>

          <div
            data-grid="calc__politician-guide"
            {...stylex.props(control.framed, guide.scenarios)}
          >
            <h4
              data-grid="eyebrow"
              {...stylex.props(
                text.eyebrow,
                text.eyebrowMuted,
                text.eyebrowHeading,
              )}
            >
              Scénáře podle politických priorit
            </h4>
            <p
              data-grid="calc__guide-intro"
              {...stylex.props(guide.scenariosIntro)}
            >
              {staticNbsp(
                "Každý scénář vychází z pětadvacítek a popisuje posun od nich – ostatní táhla i spotřební daně vrátí na výchozí hodnoty. Tabulka pod ním dál ukazuje rozdíl proti dnešku.",
              )}
            </p>
            <ul {...stylex.props(guide.scenarioList)}>
              {politicianGuideItems.map((item) => {
                const isActive = isSameConfig(config, item.scenario.config);
                const scenarioName = item.title.replace(/:$/, "");
                return (
                  <li key={item.scenario.id} {...stylex.props(guide.scenario)}>
                    <span
                      data-grid="calc__guide-scenario-text"
                      {...stylex.props(guide.scenarioText)}
                    >
                      <strong {...stylex.props(text.bold)}>
                        {staticNbsp(item.title)}
                      </strong>{" "}
                      {typeof item.body === "string"
                        ? staticNbsp(item.body)
                        : item.body}
                    </span>
                    <button
                      type="button"
                      {...stylex.props(
                        control.framed,
                        guide.scenarioButton,
                        isActive && [
                          selected.underline,
                          guide.scenarioButtonActive,
                        ],
                      )}
                      aria-pressed={isActive}
                      aria-label={
                        isActive
                          ? `Nastaveno – ${scenarioName}`
                          : `Ukázat scénář: ${scenarioName}`
                      }
                      onClick={() => {
                        setConfig(item.scenario.config);
                        window.requestAnimationFrame(() => {
                          tableSegRef.current?.scrollIntoView({
                            block: "start",
                            behavior: prefersReducedMotion()
                              ? "auto"
                              : "smooth",
                          });
                        });
                      }}
                    >
                      {isActive ? "Nastaveno" : "Ukázat"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            ref={tableSegRef}
            {...stylex.props(segments.root, segments.rootAboveTable)}
            role="group"
            aria-label="Zobrazení rozdílu"
          >
            <SegmentButton
              isActive={showRealAfterVat}
              isAboveTable
              onClick={() => setShowRealAfterVat(true)}
            >
              {isEuMin ? staticNbsp("Reálně po DPH a spotř.") : "Reálně po DPH"}
            </SegmentButton>
            <SegmentButton
              isActive={!showRealAfterVat}
              isAboveTable
              onClick={() => setShowRealAfterVat(false)}
            >
              Nominálně na účet
            </SegmentButton>
            {isSteadyState && (
              <SegmentButton
                isActive={includePrivateSaving}
                isBlue
                isAboveTable
                onClick={() => setIncludePrivateSaving((v) => !v)}
              >
                −10{NBSP}% vlastní spoření
              </SegmentButton>
            )}
          </div>

          <div
            data-grid="calc__table-wrap"
            {...stylex.props(scrollTable.wrap, table.wrap, table.wrapSticky)}
          >
            <table {...stylex.props(table.root)}>
              <caption {...stylex.props(text.srOnly)}>
                Dopad nastavených sedmi čísel na {households.length} typových
                domácností měsíčně
              </caption>
              <thead {...stylex.props(table.rowSurface, table.head)}>
                <tr
                  {...stylex.props(scrollTable.row, table.row, table.rowSticky)}
                >
                  {householdColumnHeaders}
                </tr>
              </thead>
              {householdGroups.map((group, groupIdx) => (
                <tbody key={group.key}>
                  <tr
                    {...stylex.props(
                      scrollTable.row,
                      table.row,
                      table.rowSticky,
                      table.rowGroup,
                      groupIdx > 0 && table.rowGroupNext,
                    )}
                  >
                    <th
                      colSpan={6}
                      scope="rowgroup"
                      {...stylex.props(
                        table.groupHeading,
                        groupIdx > 0 && table.groupHeadingNext,
                        scrollTable.firstCell,
                        scrollTable.lastCell,
                      )}
                    >
                      <span {...stylex.props(table.groupHeadingText)}>
                        {staticNbsp(group.label)}
                      </span>
                    </th>
                  </tr>
                  {groupIdx > 0 && (
                    <tr
                      {...stylex.props(
                        scrollTable.row,
                        table.head,
                        table.rowSticky,
                        table.rowSurface,
                      )}
                    >
                      {householdColumnHeaders}
                    </tr>
                  )}
                  {group.items.map((h) => {
                    const isOpen = expandedRows.has(h.id);
                    const isNonComparable =
                      h.isNonComparableSteadyStatePensioner;
                    const diff = getDisplayDiff(h);
                    const roundedDiff = diff !== null ? Math.round(diff) : null;
                    const diffStyle =
                      roundedDiff === null || roundedDiff === 0
                        ? table.diffNeutral
                        : roundedDiff > 0
                          ? table.diffPos
                          : table.diffNeg;
                    return (
                      <Fragment key={h.id}>
                        <tr
                          {...stylex.props(
                            scrollTable.row,
                            table.row,
                            table.rowSticky,
                          )}
                        >
                          <th
                            scope="row"
                            {...stylex.props(
                              table.cell,
                              scrollTable.firstCell,
                              table.cellMinWidth,
                              table.cellSticky,
                            )}
                          >
                            <button
                              type="button"
                              {...stylex.props(table.rowButton)}
                              aria-expanded={isOpen}
                              onClick={() => toggleRow(h.id)}
                            >
                              <span
                                {...stylex.props(table.rowButtonIcon)}
                                aria-hidden="true"
                              >
                                {isOpen ? "−" : "+"}
                              </span>
                              <span>
                                {staticNbsp(h.label)}
                                <span {...stylex.props(table.note)}>
                                  {staticNbsp(h.shortNote)}
                                </span>
                              </span>
                            </button>
                          </th>
                          <td {...stylex.props(table.cell, table.cellNumber)}>
                            {isNonComparable || diff === null ? (
                              <>
                                <span
                                  {...stylex.props(
                                    table.diff,
                                    table.diffNeutral,
                                  )}
                                >
                                  nelze určit
                                </span>{" "}
                                <span {...stylex.props(table.note)}>
                                  bez znalosti úspor
                                </span>
                              </>
                            ) : (
                              <span {...stylex.props(table.diff, diffStyle)}>
                                {fmtSignedKc(diff)}
                              </span>
                            )}
                          </td>
                          <td {...stylex.props(table.cell, table.cellNumber)}>
                            {fmtKc(h.todayNetMonthly)}
                          </td>
                          <td {...stylex.props(table.cell, table.cellNumber)}>
                            {isNonComparable || h.newNetNominalMonthly === null
                              ? `z${NBSP}úspor`
                              : fmtKc(h.newNetNominalMonthly)}
                          </td>
                          <td {...stylex.props(table.cell, table.cellNumber)}>
                            {isNonComparable ||
                            h.group === "pensioner" ||
                            h.newEffectiveDirectPct === null ? (
                              "—"
                            ) : (
                              <>
                                {fmtPct(h.todayEffectivePct)} →{" "}
                                <strong>
                                  {fmtPct(h.newEffectiveDirectPct)}
                                </strong>
                              </>
                            )}
                          </td>
                          <td
                            {...stylex.props(
                              table.cell,
                              table.cellNumber,
                              scrollTable.lastCell,
                            )}
                          >
                            {h.group === "pensioner" ? (
                              "—"
                            ) : (
                              <>
                                {fmtPct(h.todayMarginalRatePct)} →{" "}
                                <strong>
                                  {fmtPct(h.localMarginalRatePct)}
                                </strong>
                              </>
                            )}
                          </td>
                        </tr>
                        {isOpen && (
                          <tr
                            data-grid="calc__row-detail"
                            {...stylex.props(
                              scrollTable.row,
                              table.row,
                              table.rowSticky,
                              table.rowSurface,
                            )}
                          >
                            <td
                              colSpan={6}
                              {...stylex.props(
                                table.cell,
                                scrollTable.firstCell,
                                scrollTable.lastCell,
                                table.cellMinWidth,
                                table.cellDetail,
                              )}
                            >
                              <div
                                data-grid="calc__steps"
                                {...stylex.props(
                                  details.steps,
                                  table.detailSteps,
                                  table.detailStepsSticky,
                                )}
                              >
                                {h.formulaSteps.map((step, stepIdx) => (
                                  <div key={`${h.id}-step-${String(stepIdx)}`}>
                                    {czechNbsp(step)}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </div>

          <p {...stylex.props(text.body, text.paragraphBelow)}>
            {staticNbsp(
              "Tabulka je seřazená podle principu, na kterém se (aspoň slovně) shodne naprostá většina: pokud už tu stát máme, má nejvíc pomáhat těm, kdo to nejvíc potřebují. Proto začíná rodinami s dětmi a důchodci. Dnešní pravidla to často obracejí: ředitel s milionem měsíčně odvede státu menší díl než mediánová mzda, dokonce menší než skladník s minimální mzdou. OSVČ s paušálem odvede ani ne polovinu toho, co mediánová mzda – viz sloupec „Státu bez DPH“.",
            )}
          </p>
        </div>

        {/* Osobní kalkulačka: Jak to vyjde mně – hned pod 15 případy */}
        <div {...stylex.props(calcSection.block)}>
          <div {...stylex.props(calcSection.blockHead)}>
            <h3
              id={CALCULATOR_SECTIONS.me.id}
              {...stylex.props(text.h3, section.title, calcSection.belowDock)}
            >
              {CALCULATOR_SECTIONS.me.text}
            </h3>
          </div>

          <div
            data-grid="calc__me"
            {...stylex.props(control.framed, personal.root)}
            aria-labelledby={CALCULATOR_SECTIONS.me.id}
          >
            <div
              {...stylex.props(segments.root)}
              role="group"
              aria-label="Typ vašeho příjmu"
            >
              {ROLE_OPTIONS.map((r) => (
                <SegmentButton
                  key={r.kind}
                  isActive={custom.kind === r.kind}
                  isBlue
                  onClick={() => handleRoleChange(r.kind)}
                >
                  {r.label}
                </SegmentButton>
              ))}
            </div>

            <div {...stylex.props(personal.inputs)}>
              <div {...stylex.props(personal.field)}>
                <label
                  htmlFor="me-amount"
                  {...stylex.props(control.fieldLabel)}
                >
                  {custom.kind === "employee"
                    ? "Hrubá měsíční mzda (Kč)"
                    : custom.kind === "osvc_pausal" ||
                        custom.kind === "osvc_expenses"
                      ? "Průměrné měsíční tržby (Kč)"
                      : custom.kind === "sro_owner"
                        ? custom.sroRetainInFirm
                          ? staticNbsp("Měsíční zisk před odpisy a daní (Kč)")
                          : "Měsíční zisk firmy před daní (Kč)"
                        : "Dnešní hrubý měsíční důchod (Kč)"}
                </label>
                <MoneyInput
                  id="me-amount"
                  style={[control.input, calcSection.fieldBelowDock]}
                  max={5_000_000}
                  step={1_000}
                  value={custom.monthlyAmount}
                  onChange={(next) =>
                    setCustom((p) => ({
                      ...p,
                      monthlyAmount: next,
                    }))
                  }
                />
              </div>

              {custom.kind === "employee" && (
                <div {...stylex.props(personal.field)}>
                  <label
                    htmlFor="me-second"
                    {...stylex.props(control.fieldLabel)}
                  >
                    Mzda partnera (0 = sám)
                  </label>
                  <MoneyInput
                    id="me-second"
                    style={[control.input, calcSection.fieldBelowDock]}
                    max={5_000_000}
                    step={1_000}
                    value={custom.secondEarnerGrossMonthly}
                    onChange={(next) =>
                      setCustom((p) => ({
                        ...p,
                        secondEarnerGrossMonthly: next,
                      }))
                    }
                  />
                </div>
              )}

              {(custom.kind === "osvc_pausal" ||
                custom.kind === "osvc_expenses") && (
                <div {...stylex.props(personal.field)}>
                  <label
                    htmlFor="me-real-exp"
                    {...stylex.props(control.fieldLabel)}
                  >
                    Reálné náklady (% z{NBSP}tržeb)
                  </label>
                  <MoneyInput
                    id="me-real-exp"
                    style={[control.input, calcSection.fieldBelowDock]}
                    max={85}
                    step={5}
                    value={Math.round(custom.realExpenseRatio * 100)}
                    onChange={(next) =>
                      setCustom((p) => ({
                        ...p,
                        realExpenseRatio: Math.min(85, Math.max(0, next)) / 100,
                      }))
                    }
                  />
                </div>
              )}

              {(custom.kind === "osvc_expenses" ||
                custom.kind === "osvc_pausal") && (
                <div {...stylex.props(personal.field)}>
                  <label
                    htmlFor="me-stat-exp"
                    {...stylex.props(control.fieldLabel)}
                    title={
                      custom.kind === "osvc_pausal"
                        ? "Do 1 mil. Kč tržeb platí vždy 1. pásmo; nad 1 mil. rozhoduje podíl ≥ 75 % příjmů v dané skupině (§ 2a odst. 5 ZDP, 60% a 80% příjmy se sčítají)."
                        : undefined
                    }
                  >
                    {custom.kind === "osvc_pausal"
                      ? staticNbsp("Hlavní činnost (pásmo nad 1 mil.)")
                      : staticNbsp("Dnešní výdaje v daňovém přiznání")}
                  </label>
                  <Select
                    id="me-stat-exp"
                    controlStyle={calcSection.fieldBelowDock}
                    value={
                      custom.kind === "osvc_pausal"
                        ? String(pausalActivityRate)
                        : custom.statutoryExpenseRate === null
                          ? "actual"
                          : String(custom.statutoryExpenseRate)
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (custom.kind === "osvc_pausal") {
                        const nextActivity: OsvcLumpSumRate =
                          val === "0.4" ? 0.4 : val === "0.8" ? 0.8 : 0.6;
                        setPausalActivityRate(nextActivity);
                        return;
                      }
                      const nextRate: OsvcLumpSumRate | null =
                        val === "0.4"
                          ? 0.4
                          : val === "0.6"
                            ? 0.6
                            : val === "0.8"
                              ? 0.8
                              : null;
                      setCustom((p) => ({
                        ...p,
                        statutoryExpenseRate: nextRate,
                      }));
                    }}
                  >
                    {custom.kind === "osvc_pausal" ? (
                      <>
                        <option value="0.4">
                          {staticNbsp("40 % svobodné povolání")}
                        </option>
                        <option value="0.6">
                          {staticNbsp("60 % živnost")}
                        </option>
                        <option value="0.8">
                          {staticNbsp("80 % řemeslo")}
                        </option>
                      </>
                    ) : (
                      <>
                        <option value="actual">
                          Skutečné výdaje (evidence)
                        </option>
                        <option value="0.4">
                          {staticNbsp("40 % výdajový paušál")}
                        </option>
                        <option value="0.6">
                          {staticNbsp("60 % výdajový paušál")}
                        </option>
                        <option value="0.8">
                          {staticNbsp("80 % výdajový paušál")}
                        </option>
                      </>
                    )}
                  </Select>
                </div>
              )}

              {custom.kind === "sro_owner" && (
                <div {...stylex.props(personal.field)}>
                  <span {...stylex.props(control.fieldLabel)}>
                    Co děláte se ziskem?
                  </span>
                  <div {...stylex.props(segments.root)}>
                    <SegmentButton
                      isActive={!custom.sroRetainInFirm}
                      onClick={() =>
                        setCustom((p) => ({ ...p, sroRetainInFirm: false }))
                      }
                    >
                      Vyplácím si
                    </SegmentButton>
                    <SegmentButton
                      isActive={custom.sroRetainInFirm}
                      onClick={() =>
                        setCustom((p) => ({ ...p, sroRetainInFirm: true }))
                      }
                    >
                      Nechávám ve firmě
                    </SegmentButton>
                  </div>
                </div>
              )}

              {custom.kind === "sro_owner" && custom.sroRetainInFirm && (
                <div {...stylex.props(personal.field)}>
                  <label
                    htmlFor="me-sro-inv"
                    {...stylex.props(control.fieldLabel)}
                  >
                    {staticNbsp("Investuji ročně (Kč)")}
                  </label>
                  <MoneyInput
                    id="me-sro-inv"
                    style={[control.input, calcSection.fieldBelowDock]}
                    max={50_000_000}
                    step={50_000}
                    value={custom.sroAnnualInvestment}
                    onChange={(next) =>
                      setCustom((p) => ({
                        ...p,
                        sroAnnualInvestment: next,
                      }))
                    }
                  />
                </div>
              )}

              {custom.kind !== "pensioner" &&
                !(custom.kind === "sro_owner" && custom.sroRetainInFirm) && (
                  <div {...stylex.props(personal.field)}>
                    <span {...stylex.props(control.fieldLabel)}>
                      {staticNbsp("Vyživované děti (do 18 let)")}
                    </span>
                    <div
                      {...stylex.props(segments.root)}
                      role="group"
                      aria-label="Počet vyživovaných dětí do 18 let"
                    >
                      {CHILDREN_OPTIONS.map((n) => (
                        <SegmentButton
                          key={n}
                          isActive={custom.children === n}
                          onClick={() =>
                            setCustom((p) => ({ ...p, children: n }))
                          }
                        >
                          {n}
                        </SegmentButton>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {custom.kind === "employee" && (
              <p
                data-grid="calc__me-note"
                {...stylex.props(text.bl, control.smallText, personal.note)}
              >
                {czechNbsp(
                  custom.secondEarnerGrossMonthly > 0
                    ? `Počítá se z celé ceny práce obou – hrubé mzdy i skryté odvody firem (${fmtKc(custom.monthlyAmount + custom.secondEarnerGrossMonthly)} → ${fmtKc(customResult.laborCostMonthly)}).`
                    : `Počítá se z celé ceny práce – hrubá mzda i skryté odvody firmy (${fmtKc(custom.monthlyAmount)} → ${fmtKc(customResult.laborCostMonthly)}).`,
                )}
              </p>
            )}

            {custom.kind === "sro_owner" && custom.sroRetainInFirm && (
              <p
                data-grid="calc__me-note"
                {...stylex.props(text.bl, control.smallText, personal.note)}
              >
                {czechNbsp(
                  custom.sroAnnualInvestment > 0
                    ? `Srovnává čistě firemní daň ze zisku před odpisy: dnes 21 % DPPO s odpisem rozloženým do 5 let (2.${NBSP}odpisová skupina, nový stroj v 1.${NBSP}roce 30 % zrychleně) vs. ${yPct} % na Pohlednici 02 se 100% odpisem hned. Počítá s majetkem nad 80 000 Kč – levnější věci jdou do nákladů už dnes. Bez platby majitele za zdravotnictví.${isSteadyState ? "" : " Důchodovou daň z ponechaného zisku zaplatí majitel až při výplatě zisku, prodeji podílu nebo likvidaci firmy."} Úroky z úvěrů si firma dnes odečte, na Pohlednici 02 ne. Kalkulačka bere zadaný zisk už po úrocích a na Pohlednici 02 je nepřičítá, takže skutečný rozdíl vyjde firmě s úvěrem o ${yPct} % zaplacených úroků horší než zobrazený.`
                    : `Srovnává čistě firemní zdanění nerozděleného zisku (21 % DPPO vs. ${yPct} % na Pohlednici 02; 100% odpis se projeví až při zadání roční investice). Bez platby majitele za zdravotnictví.${isSteadyState ? "" : " Důchodovou daň z ponechaného zisku zaplatí majitel až při výplatě zisku, prodeji podílu nebo likvidaci firmy."} Úroky z úvěrů si firma dnes odečte, na Pohlednici 02 ne. Kalkulačka bere zadaný zisk už po úrocích a na Pohlednici 02 je nepřičítá, takže skutečný rozdíl vyjde firmě s úvěrem o ${yPct} % zaplacených úroků horší než zobrazený.`,
                )}
              </p>
            )}

            {custom.kind === "osvc_pausal" &&
              custom.monthlyAmount * 12 > 2_000_000 && (
                <p
                  data-grid="calc__me-note"
                  {...stylex.props(text.bl, control.smallText, personal.note)}
                >
                  Roční tržby ({fmtKc(custom.monthlyAmount * 12)}) přesahují
                  limit 2{NBSP}mil.{NBSP}Kč pro paušální daň{NBSP}– dnešní
                  základna je proto spočítána s{NBSP}
                  {Math.round(pausalActivityRate * 100)}% výdajovým paušálem.
                </p>
              )}

            {/* Výsledné dlaždice osobního výpočtu */}
            <div
              {...stylex.props(
                ruled.topMed,
                personal.results,
                hasThreeResults && personal.resultsThree,
              )}
            >
              <ResultCard>
                <KpiLabel>Dnes čistě (2026)</KpiLabel>
                <KpiValue>{fmtKc(customResult.todayNetMonthly)}</KpiValue>
                <KpiDetail>
                  {custom.kind === "employee"
                    ? czechNbsp(
                        `státu ${fmtKc(customResult.todayTotalTaxMonthly)} (${fmtPct(customResult.todayEffectivePct)} z ceny práce ${fmtKc(customResult.laborCostMonthly)})`,
                      )
                    : `státu ${fmtKc(customResult.todayTotalTaxMonthly)} (${fmtPct(customResult.todayEffectivePct)})`}
                </KpiDetail>
              </ResultCard>

              <ResultCard>
                <KpiLabel>Dvě pohlednice čistě</KpiLabel>
                <KpiValue>
                  {customResult.isNonComparableSteadyStatePensioner ||
                  customResult.newNetNominalMonthly === null
                    ? `z${NBSP}úspor`
                    : fmtKc(customResult.newNetNominalMonthly)}
                </KpiValue>
                <KpiDetail>
                  {customResult.isNonComparableSteadyStatePensioner
                    ? isSteadyState
                      ? `průběžný důchod 0${NBSP}Kč${NBSP}· vlastní úspory`
                      : czechNbsp(
                          `důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje zdravotnictví ${fmtKc(config.healthAdultMonthly)}`,
                        )
                    : custom.kind === "sro_owner" && custom.sroRetainInFirm
                      ? custom.sroAnnualInvestment > 0
                        ? `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}Kč${NBSP}· 100% odpis hned`
                        : `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}Kč${NBSP}· bez investice`
                      : custom.kind === "employee"
                        ? `z${NBSP}ceny práce ${fmtKc(customResult.laborCostMonthly)}: Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}· důch.${NBSP}${fmtInt(customResult.newPensionTaxMonthly)}${NBSP}· zdrav.${NBSP}${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`
                        : `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}· důch.${NBSP}${fmtInt(customResult.newPensionTaxMonthly)}${NBSP}· zdrav.${NBSP}${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`}
                </KpiDetail>
              </ResultCard>

              <ResultCard valueTone={meNominalTone} isThird={hasThreeResults}>
                <KpiLabel>
                  {custom.kind === "sro_owner" && custom.sroRetainInFirm
                    ? staticNbsp("Rozdíl ve firmě / měs.")
                    : "Rozdíl na účet / měs."}
                </KpiLabel>
                <KpiValue valueTone={meNominalTone}>
                  {customResult.isNonComparableSteadyStatePensioner ||
                  customResult.diffNominalMonthly === null
                    ? "nelze určit"
                    : fmtSignedKc(customResult.diffNominalMonthly)}
                </KpiValue>{" "}
                <KpiDetail valueTone={meNominalTone}>
                  {customResult.isNonComparableSteadyStatePensioner ||
                  customResult.diffNominalMonthly === null
                    ? isSteadyState
                      ? staticNbsp(
                          `bez znalosti úspor${NBSP}· záchranná síť ${SAFETY_NET}`,
                        )
                      : czechNbsp(
                          `bez znalosti úspor${NBSP}· doplatek zdravotnictví ${fmtKc(macro.pensionerHealthShortfallMonthly)}`,
                        )
                    : custom.kind === "sro_owner" &&
                        custom.sroRetainInFirm &&
                        custom.sroAnnualInvestment > 0
                      ? `stejná investice každý rok${NBSP}· ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}`
                      : `ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}${
                          isSteadyState &&
                          !(
                            custom.kind === "sro_owner" &&
                            custom.sroRetainInFirm
                          )
                            ? " (před vlastním spořením na stáří)"
                            : ""
                        }`}
                </KpiDetail>
              </ResultCard>

              {custom.kind === "sro_owner" && custom.sroRetainInFirm ? (
                custom.sroAnnualInvestment > 0 ? (
                  <ResultCard valueTone={meYear1Tone}>
                    <KpiLabel>{`1.${NBSP}rok investice${NBSP}/ měs.`}</KpiLabel>
                    <KpiValue valueTone={meYear1Tone}>
                      {fmtSignedKc(
                        customResult.sroYear1DiffMonthly ??
                          customResult.diffNominalMonthly ??
                          0,
                      )}
                    </KpiValue>{" "}
                    <KpiDetail valueTone={meYear1Tone}>
                      {`ročně ${fmtSignedKc((customResult.sroYear1DiffMonthly ?? 0) * 12)}${NBSP}· 1.${NBSP}rok: zrychlený odpis 30${NBSP}% vs. 100${NBSP}%`}
                    </KpiDetail>
                  </ResultCard>
                ) : null
              ) : (
                <ResultCard valueTone={meRealTone}>
                  <KpiLabel>
                    {isEuMin
                      ? staticNbsp("Reálně po DPH a spotř.")
                      : staticNbsp("Reálně po DPH / měs.")}
                  </KpiLabel>
                  <KpiValue valueTone={meRealTone}>
                    {customResult.isNonComparableSteadyStatePensioner ||
                    customResult.diffRealMonthly === null
                      ? "nelze určit"
                      : fmtSignedKc(customResult.diffRealMonthly)}
                  </KpiValue>{" "}
                  <KpiDetail valueTone={meRealTone}>
                    {customResult.isNonComparableSteadyStatePensioner ||
                    customResult.vatHitMonthly === null ? (
                      czechNbsp(
                        isSteadyState
                          ? `bez znalosti úspor${NBSP}· důchodová daň 0 %`
                          : `bez znalosti úspor${NBSP}· důchodová daň ${penPct} %`,
                      )
                    ) : (
                      <>
                        {isEuMin &&
                        customResult.exciseSavingMonthly !== null &&
                        customResult.exciseSavingMonthly > 0.5
                          ? `DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)})${NBSP}· spotř. +${fmtKc(customResult.exciseSavingMonthly)}`
                          : `koš DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)})`}
                        {isSteadyState && custom.kind !== "pensioner"
                          ? `${NBSP}· před vlastním spořením`
                          : ""}
                      </>
                    )}
                  </KpiDetail>
                </ResultCard>
              )}
            </div>

            <details
              data-grid="calc__details"
              {...stylex.props(disclosure.calcRoot, details.rootSpaced)}
            >
              <summary
                data-grid="calc__summary"
                {...stylex.props(
                  disclosure.toggle,
                  disclosure.calcSummary,
                  calcSection.belowDock,
                )}
              >
                <span>Rozpis vašeho výpočtu krok za krokem</span>
                <Chevron />
              </summary>
              <div {...stylex.props(details.body)}>
                <div data-grid="calc__steps" {...stylex.props(details.steps)}>
                  {customResult.formulaSteps.map((step, stepIdx) => (
                    <div key={`custom-step-${String(stepIdx)}`}>
                      {czechNbsp(step)}
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>

        {/* Makro-tabulka (1:1 s tabulkou v článku) */}
        <div {...stylex.props(calcSection.block)}>
          <div {...stylex.props(calcSection.blockHead)}>
            <h3
              id={CALCULATOR_SECTIONS.publicFinance.id}
              {...stylex.props(text.h3, section.title, calcSection.belowDock)}
            >
              {CALCULATOR_SECTIONS.publicFinance.text}
            </h3>
          </div>

          <p {...stylex.props(text.body, calcSection.intro)}>
            {staticNbsp(
              `Kalkulačka nemodeluje jen příjmy státního rozpočtu (~2,0 bil. Kč bez dotací z EU), ale celý výběr daní veřejných financí (${fmtMld(MACRO_2026.totalCashGfsMld, 0)} Kč pro stát, obce, kraje i zdravotní pojišťovny; bez dotací z EU a bez schodku).`,
            )}
          </p>

          <div
            {...stylex.props(segments.root, segments.rootAboveTable)}
            role="group"
            aria-label="Spotřební daně"
          >
            <SegmentButton
              isActive={config.exciseMode === "current"}
              isAboveTable
              onClick={() => updateConfig({ exciseMode: "current" })}
            >
              {staticNbsp(
                `Dnešní spotřební (${fmtMld(MACRO_2026.exciseCurrentMld, 1)})`,
              )}
            </SegmentButton>
            <SegmentButton
              isActive={config.exciseMode === "eu_min"}
              isAboveTable
              onClick={() => updateConfig({ exciseMode: "eu_min" })}
            >
              {staticNbsp(
                `Minimum EU (${fmtMld(MACRO_2026.exciseEuMinMld, 0)})`,
              )}
            </SegmentButton>
          </div>

          <div
            data-grid="calc__table-wrap"
            {...stylex.props(scrollTable.wrap, table.wrap)}
          >
            <table {...stylex.props(table.root)}>
              <caption {...stylex.props(text.srOnly)}>
                Příjmy a výdaje veřejných rozpočtů v miliardách Kč: dnes (2026)
                oproti vašemu nastavení
              </caption>
              <thead {...stylex.props(table.rowSurface, table.head)}>
                <tr {...stylex.props(scrollTable.row, table.row)}>
                  <th
                    scope="col"
                    {...stylex.props(
                      table.columnHeading,
                      scrollTable.firstCell,
                    )}
                  >
                    Položka
                  </th>
                  <th
                    scope="col"
                    {...stylex.props(
                      table.columnHeading,
                      table.columnHeadingNumber,
                    )}
                  >
                    Dnes (2026)
                  </th>
                  <th
                    scope="col"
                    {...stylex.props(
                      table.columnHeading,
                      table.columnHeadingNumber,
                    )}
                  >
                    Vaše nastavení
                  </th>
                  <th
                    scope="col"
                    {...stylex.props(
                      table.columnHeading,
                      table.columnHeadingNumber,
                      scrollTable.lastCell,
                    )}
                  >
                    Poznámka / bilance
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr {...stylex.props(scrollTable.row, table.row)}>
                  <th
                    scope="row"
                    {...stylex.props(
                      table.cell,
                      scrollTable.firstCell,
                      table.cellMinWidth,
                    )}
                  >
                    <strong>Daně do rozpočtu</strong>
                    <span {...stylex.props(table.note)}>
                      {czechNbsp(
                        `stát, obce a kraje: Y${NBSP}${yPct} %, DPH ${effectiveVatDisplay}, spotřební ${fmtCleanDec(macro.exciseMld)} a poplatky ${fmtInt(macro.otherFeesMld)} mld.`,
                      )}
                    </span>
                  </th>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    {fmtMld(macro.todayRow1Mld)}
                  </td>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    <strong>
                      {fmtUnsignedRangeMld(
                        macro.row1RevenueConsMld,
                        macro.row1RevenueHrMld,
                      )}
                    </strong>
                  </td>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      scrollTable.lastCell,
                    )}
                  >
                    potřeba {fmtMld(macro.row1NeedTotalMld)} (
                    <span
                      {...stylex.props(
                        valueTones[balanceTone(macro.row1BalanceMidMld, 25)],
                      )}
                    >
                      {fmtSignedMld(macro.row1BalanceMidMld)}
                    </span>
                    )
                    <span {...stylex.props(table.note)}>
                      opatrně {fmtSignedMld(macro.row1BalanceConsMld, 1)} (vč.
                      DPH státu{" "}
                      {fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)})
                    </span>
                  </td>
                </tr>
                <tr {...stylex.props(scrollTable.row, table.row)}>
                  <th
                    scope="row"
                    {...stylex.props(
                      table.cell,
                      scrollTable.firstCell,
                      table.cellMinWidth,
                    )}
                  >
                    <strong>Zdravotnictví (přímo)</strong>
                    <span {...stylex.props(table.note)}>
                      {czechNbsp(
                        isSteadyState
                          ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} důchodci z úspor (část za nemajetné kryje záchranná síť ${SAFETY_NET} v řádku 1); stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                          : hasPartialSeniorZpTopUp
                            ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} doplatek z úspor + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                            : `pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`,
                      )}
                    </span>
                  </th>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    {fmtMld(macro.todayRow2Mld)}
                  </td>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    <strong>
                      {fmtMld(macro.healthcare.directHouseholdRow2Mld)}
                    </strong>
                    {hasSeniorDirectZpUpperBound && (
                      <span {...stylex.props(table.note)}>horní odhad</span>
                    )}
                  </td>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      scrollTable.lastCell,
                    )}
                  >
                    celkem {fmtMld(macro.healthcare.totalSystemFundingMld, 1)}{" "}
                    vs.{" "}
                    {fmtMld(
                      macro.healthcare.todaySystemFundingVatAdjustedMld,
                      1,
                    )}
                    <span {...stylex.props(table.note)}>
                      {fmtNumDec(MACRO_2026.zpPublicFundedTodayMld, 1)}{" "}
                      {fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}{" "}
                      DPH ·{" "}
                      <span {...stylex.props(valueTones[zpStatus])}>
                        {fmtSignedMld(
                          macro.healthcare.systemBalanceVsTodayVatAdjustedMld,
                          1,
                        )}
                      </span>
                    </span>
                  </td>
                </tr>
                <tr {...stylex.props(scrollTable.row, table.row)}>
                  <th
                    scope="row"
                    {...stylex.props(
                      table.cell,
                      scrollTable.firstCell,
                      table.cellMinWidth,
                    )}
                  >
                    <strong>Starobní důchody</strong>
                    <span {...stylex.props(table.note)}>
                      {isSteadyState
                        ? `cílový stav: důchodová daň 0${NBSP}%, záchranná síť ${SAFETY_NET} v${NBSP}rozpočtu`
                        : `důchodová daň ${Math.round(config.pensionTaxRate * 100)}${NBSP}% nad X → ${fmtNumDec(DEMOGRAPHY_2026.oldAgePensionersTotal / 1e6, 3)}${NBSP}mil. důchodců × ${fmtKc(macro.pensionMonthlyGross)}/měs.`}
                    </span>
                  </th>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    {fmtMld(macro.todayRow3Mld)}
                  </td>
                  <td {...stylex.props(table.cell, table.cellNumber)}>
                    <strong>{fmtMld(macro.oldAgePensionsTotalMld)}</strong>
                  </td>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      scrollTable.lastCell,
                    )}
                  >
                    základna {fmtMld(macro.pensionTaxBaseMld)}
                  </td>
                </tr>
                <tr
                  {...stylex.props(
                    scrollTable.row,
                    table.row,
                    table.rowSurface,
                    table.rowTotal,
                  )}
                >
                  <th
                    scope="row"
                    {...stylex.props(
                      table.cell,
                      scrollTable.firstCell,
                      table.cellMinWidth,
                      table.cellTotal,
                    )}
                  >
                    {hasSeniorDirectZpUpperBound
                      ? "Celkem (horní odhad, bez dvojího započtení)"
                      : "Celkem (bez dvojího započtení)"}
                  </th>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      table.cellTotal,
                    )}
                  >
                    {fmtMld(macro.todayConsolidatedMld)}
                  </td>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      table.cellTotal,
                    )}
                  >
                    {fmtUnsignedRangeMld(
                      macro.totalConsolidatedConsMld,
                      macro.totalConsolidatedHrMld,
                    )}
                  </td>
                  <td
                    {...stylex.props(
                      table.cell,
                      table.cellNumber,
                      scrollTable.lastCell,
                      table.cellTotal,
                    )}
                  >
                    střed{" "}
                    {fmtSignedMld(
                      macro.totalConsolidatedMidMld -
                        macro.todayConsolidatedMld,
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p {...stylex.props(text.body, calcSection.intro)}>
            {staticNbsp(
              "Kalkulačka počítá náhradu dnešního výběru daní při dnešním schodku (MF ČR: 2,8 % HDP), ne vyrovnaný rozpočet.",
            )}
          </p>

          {/* Detailní rozpad příjmů a výdajů */}
          <details
            data-grid="calc__details"
            {...stylex.props(disclosure.calcRoot, details.rootSpaced)}
          >
            <summary
              data-grid="calc__summary"
              {...stylex.props(
                disclosure.toggle,
                disclosure.calcSummary,
                calcSection.belowDock,
              )}
            >
              <span>
                Detailní rozpad miliard (základna Y, DPH, výdaje obecného
                rozpočtu)
              </span>
              <Chevron />
            </summary>
            <div {...stylex.props(details.body)}>
              <div {...stylex.props(details.columns)}>
                <div>
                  <ListTitle>Příjmy obecného rozpočtu</ListTitle>
                  <div
                    data-grid="calc__kv-list"
                    {...stylex.props(details.list)}
                  >
                    <ListRow value={fmtMld(macro.yRevenueConsMld, 1)}>
                      Daň Y (konzervativní základna)
                    </ListRow>
                    <ListRow value={fmtMld(macro.yRevenueHrMld, 1)}>
                      {staticNbsp(
                        `Daň Y (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld.)`,
                      )}
                    </ListRow>
                    <ListRow value={fmtMld(macro.xDeductedMacroMld, 1)} isMuted>
                      {staticNbsp(
                        "Odpočet X ze základny Y (už odečten v řádcích daně Y výše · mimo součet)",
                      )}
                    </ListRow>
                    <ListRow value={fmtMld(macro.vatRevenueMld, 1)}>
                      Výnos DPH (základ {fmtMld(macro.vatBaseEffectiveMld, 1)})
                    </ListRow>
                    <ListRow
                      value={fmtMld(macro.exciseMld + macro.otherFeesMld, 1)}
                    >
                      Spotřební daně + ostatní poplatky
                    </ListRow>
                    <ListRow
                      value={fmtSignedMld(
                        macro.nonRefundableChildXBufferMld,
                        1,
                      )}
                      isMuted
                    >
                      Rezerva z{NBSP}nevyčerpaného X{NBSP}na{NBSP}děti (mimo
                      součet · konzervativní rezerva)
                    </ListRow>
                  </div>
                </div>

                <div>
                  <ListTitle>Výdajová potřeba obecného rozpočtu</ListTitle>
                  <div
                    data-grid="calc__kv-list"
                    {...stylex.props(details.list)}
                  >
                    <ListRow value={fmtMld(macro.row1CoreStateMld, 1)}>
                      Jádro státu (obrana, školy, obce, dluh, dávky)
                    </ListRow>
                    <ListRow value={fmtMld(macro.row1SicknessSpzMld, 1)}>
                      Nemocenská, mateřská a{NBSP}politika zaměstnanosti
                    </ListRow>
                    <ListRow value={fmtMld(macro.row1DisabilitySurvivorMld, 1)}>
                      Invalidní a{NBSP}pozůstalostní důchody
                    </ListRow>
                    <ListRow value={fmtMld(macro.row1StateZpNonOldAgeMld, 1)}>
                      Stát za zdravotnictví (studenti, rodičovská, nezaměstnaní,
                      invalidní důchodci, OBZP)
                    </ListRow>
                    <ListRow
                      value={fmtMld(
                        macro.row1VatDisabilitySocialValorizationMld,
                        1,
                      )}
                    >
                      Navýšení invalidních důchodů a{NBSP}dávek kvůli DPH
                    </ListRow>
                    <ListRow
                      value={fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}
                    >
                      {staticNbsp(
                        "Neodečitatelná DPH nákupů státu a obcí (S.13)",
                      )}
                    </ListRow>
                    {macro.row1SteadySeniorSafetyNetMld > 0 && (
                      <ListRow
                        value={fmtMld(macro.row1SteadySeniorSafetyNetMld, 1)}
                      >
                        Záchranná síť pro seniory (cílový stav)
                      </ListRow>
                    )}
                    <ListRow
                      value={fmtSignedMld(
                        macro.healthcare.vatPurchasesDeltaMld,
                        1,
                      )}
                      isMuted
                    >
                      {staticNbsp(
                        "Mimo obecný rozpočet: neodečitatelná DPH nákupů zdravotnictví (7 zdravotních pojišťoven)",
                      )}
                    </ListRow>
                  </div>
                </div>
              </div>
              <p
                data-grid="calc__me-note"
                {...stylex.props(text.bl, control.smallText, personal.note)}
              >
                {czechNbsp(
                  `Rozklad změny celkového výběru (${fmtSignedMld(totalDeltaMid, 0)}): od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, změna DPH veřejných nákupů ${fmtSignedMld(vatSelfMld, 0)} → starobní důchody ${fmtSignedMld(pensionsNetChangeMld, 0)}, valorizace dávek a invalidních důchodů ${fmtSignedMld(benefitsVatMld, 0)}${isSteadyState ? `, záchranná síť ${fmtSignedMld(macro.row1SteadySeniorSafetyNetMld, 0)}` : ""}, bilance stát${NBSP}+${NBSP}zdravotnictví ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 1)} (rozptyl ${fmtSignedRangeMld(macro.combinedRow1Row2RealBalanceConsMld, macro.combinedRow1Row2RealBalanceHrMld, 1)}).`,
                )}
              </p>
            </div>
          </details>
        </div>
      </div>

      {politicalRealityNote && (
        <div
          id={CALCULATOR_SECTIONS.politicalReality.id}
          {...stylex.props(calcSection.block, section.anchor)}
        >
          <span
            id="okruh-06"
            aria-hidden="true"
            {...stylex.props(section.anchor, layout.anchorSpan)}
          />
          <div {...stylex.props(calcSection.blockHead)}>
            <h3 {...stylex.props(text.h3, section.title)}>
              {CALCULATOR_SECTIONS.politicalReality.text}
            </h3>
          </div>
          <div>{politicalRealityNote}</div>
        </div>
      )}

      {/* Úplná průhlednost: živé vzorce + reálný TypeScript kód */}
      <div
        id={CALCULATOR_SECTIONS.verification.id}
        {...stylex.props(calcSection.block, section.anchor)}
      >
        <div {...stylex.props(calcSection.blockHead)}>
          <h3 {...stylex.props(text.h3, section.title)}>
            {CALCULATOR_SECTIONS.verification.text}
          </h3>
        </div>
        <p {...stylex.props(text.body, calcSection.intro)}>
          Každé číslo v{NBSP}kalkulačce běží přímo ve vašem prohlížeči z{NBSP}
          veřejných dat ČSÚ, MF ČR, Eurostatu, ČSSZ a{NBSP}VZP{NBSP}– žádný
          skrytý backend. Rozklikněte živé vzorce, přesný zdrojový kód níže nebo
          libovolný řádek v{NBSP}tabulce domácností (prameny dat jsou ve{" "}
          <a
            href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
            {...stylex.props(link.base)}
          >
            studii 03
          </a>
          ).
        </p>

        <details
          data-grid="calc__details"
          {...stylex.props(disclosure.calcRoot, details.rootSpaced)}
        >
          <summary
            data-grid="calc__summary"
            {...stylex.props(disclosure.toggle, disclosure.calcSummary)}
          >
            <span>Živé vzorce s{NBSP}právě dosazenými čísly</span>
            <Chevron />
          </summary>
          <div {...stylex.props(details.body)}>
            <div {...stylex.props(details.formulas)}>
              <FormulaItem title="1. Daň Y na obou pohlednicích">
                {czechNbsp(
                  `Předdaňová základna konzervativní = ${fmtInt(MACRO_2026.conservativeBasePreIndirectMld)} − dnešní DPH (${fmtNumDec(MACRO_2026.revenuesCash.vatMld, 1)}) − dnešní spotřební (${fmtNumDec(MACRO_2026.revenuesCash.exciseMld, 1)}) = ${fmtMld(macro.preIndirectFactorBaseConsMld, 1)} (invariantní vůči sazbě DPH i spotřebním daním). Po odečtu X${NBSP}(${fmtMld(macro.xDeductedMacroMld, 1)}) × ${yPct} % = `,
                )}
                <strong>{fmtMld(macro.yRevenueConsMld, 1)}</strong>
                {czechNbsp(
                  ` (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld., pak `,
                )}
                <strong>{fmtMld(macro.yRevenueHrMld, 1)}</strong>
                {")."}
              </FormulaItem>

              <FormulaItem
                title={staticNbsp(
                  "2. Výnos DPH a neodečitatelná DPH veřejného sektoru",
                )}
              >
                {czechNbsp(
                  isEuMin
                    ? `Základ DPH = ${fmtNumDec(MACRO_2026.vatTaxableBaseNetMld, 1)} − ${fmtNumDec(Math.abs(macro.vatExciseDeltaMld), 1)} mld. (§ 36 odst. 1 a odst. 3 písm. a) ZDPH, empirický B2C podíl ${b2cExciseSharePct} % z poklesu spotřebních daní ${fmtSignedMld(euMinExciseDropMld, 1)}) = ${fmtMld(macro.vatBaseEffectiveMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)} `
                    : `Základ DPH = ${fmtMld(MACRO_2026.vatTaxableBaseNetMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)} (při snížení spotřebních daní na minimum EU klesne základ dle § 36 odst. 1 a odst. 3 písm. a) ZDPH o ${fmtMld(euMinVatBaseDropMld, 1)} při empirickém B2C podílu ${b2cExciseSharePct} %). `,
                )}
                {czechNbsp(
                  `Na výdajové straně se přičítá změna neodečitatelné DPH nákupů státu a obcí S.13 (${fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}) a 7 zdravotních pojišťoven (${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}; primární data Eurostat naio_10_cp16 / gov_10a_exp / hlth_sha11_hchf).`,
                )}
              </FormulaItem>

              <FormulaItem
                title={staticNbsp(
                  "3. Zdravotnictví (rozpad 10,804 mil. pojištěnců s dopočtem aktivních dospělých do celku)",
                )}
              >
                Pracující (
                {fmtInt(HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge)} ×{" "}
                {fmtKc(config.healthAdultMonthly)} × 12 ={" "}
                {fmtMld(macro.healthcare.activeAdultsMld, 1)}) + děti (
                {fmtInt(HEALTH_DISJOINT_GROUPS_2026.children0To17)} ×{" "}
                {fmtKc(macro.healthcare.childMonthlyCzk)} × 12 ={" "}
                {fmtMld(macro.healthcare.childrenDirectMld, 1)}) +{" "}
                {isSteadyState ? (
                  <>
                    starobní důchodci z{NBSP}vlastních úspor – horní odhad (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                    {fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)})
                  </>
                ) : hasPartialSeniorZpTopUp ? (
                  <>
                    starobní důchodci (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                    {fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} z
                    {NBSP}důchodů + doplatek z{NBSP}úspor{" "}
                    {fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)})
                  </>
                ) : (
                  <>
                    starobní důchodci z{NBSP}důchodů (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                    {fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)})
                  </>
                )}{" "}
                + stát za zbylé nepracující dospělé z{NBSP}rozpočtu (
                {fmtInt(HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge)} →{" "}
                {fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)}) ={" "}
                <strong>
                  {fmtMld(macro.healthcare.totalSystemFundingMld, 1)}
                </strong>{" "}
                {czechNbsp(
                  `(potřeba po DPH ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} = dnešní výběr ${fmtMld(MACRO_2026.zpPublicFundedTodayMld, 1)} ${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)} DPH; plánované výdaje zdravotních pojišťoven 2026 ~563–571 mld. se schodkem z rezerv).`,
                )}
              </FormulaItem>

              <FormulaItem
                title={
                  <>
                    4. Důchodová daň a{NBSP}vyrovnávací srážka na dividendy
                    vlastních firem
                  </>
                }
              >
                {czechNbsp(
                  isSteadyState
                    ? `Cílový stav: důchodová daň = 0 %, srážka na dividendy = 0 %, v rozpočtu zůstává záchranná síť ${SAFETY_NET}`
                    : `Základna nad X pracujících = ${fmtNumDec(MACRO_2026.pensionTaxBaseBroadMld, 1)} − vyčerpané X pracujících (${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)}) = ${fmtMld(macro.pensionTaxBaseMld, 1)} × ${Math.round(config.pensionTaxRate * 100)} % = ${fmtMld(macro.oldAgePensionsTotalMld, 1)} ÷ (${fmtInt(DEMOGRAPHY_2026.oldAgePensionersTotal)} × 12) = ${fmtKc(macro.pensionMonthlyGross)}/měs. (${
                        hasPensionHealthShortfall
                          ? `0 Kč na život · zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}/měs.`
                          : `${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} zdravotnictví`
                      }). Vyrovnávací srážka na vyplácené zisky vlastních firem d* = t / (1 − Y) = ${fmtPct(macro.sroNeutralWithholdingRate * 100, 2)} → celkové zdanění výplaty nad X přesně Y + t = ${fmtPct(macro.combinedMarginalRateAboveXPct, 1)}.`,
                )}
              </FormulaItem>

              <FormulaItem
                title={staticNbsp("5. Metodické poznámky a datové kotvy")}
              >
                {czechNbsp(
                  `Zákonná průměrná mzda 2026 je 48 967 Kč (NV č. 365/2025 Sb., určuje prahy 23 % DPFO a strop SP; skutečná mzda ČSÚ Q1–Q3 2026 byla 50 383 Kč). Průměrný sólo starobní důchod je 21 803 Kč (ČSSZ VI/2026; k IX/2026 21 814 Kč). Výpočet mezd používá plynulý roční model (§ 16 ZDP bez měsíčního zaokrouhlování záloh § 38h). ${
                    isSteadyState
                      ? "Při 0 % důchodové dani je srážka z dividend vlastních s. r. o. 0 %; případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva."
                      : `Výnos přechodové ${sroWithholdingPctText}% srážky z dividend vlastních s. r. o. ani případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva.`
                  }`,
                )}
              </FormulaItem>
            </div>
          </div>
        </details>

        <LazyModelSourceDetails
          src="/danova-reforma/implementace/model-source/engine.json"
          githubHref="https://github.com/steida/dekonstrukcestatu/blob/main/lib/tax-reform-model/engine.ts"
          ariaLabel="Zdrojový kód výpočetního enginu kalkulačky (TypeScript)"
          summary={`Přesný zdrojový kód výpočtu · TypeScript (engine.ts · ${fmtInt(modelMeta.engineLineCount)}${NBSP}řádků)`}
        />

        <LazyModelSourceDetails
          src="/danova-reforma/implementace/model-source/data.json"
          githubHref="https://github.com/steida/dekonstrukcestatu/blob/main/lib/tax-reform-model/data.ts"
          ariaLabel="Vstupní data a modelové předpoklady České republiky 2026 pro kalkulačku (TypeScript)"
          summary={`Vstupní data a${NBSP}modelové předpoklady ČR${NBSP}2026 · TypeScript (data.ts · ${modelMeta.dataLineCount}${NBSP}řádků)`}
        />

        <div {...stylex.props(section.auditNotes)}>
          <p {...stylex.props(text.body)}>
            {staticNbsp(
              "Výpočet je statický: nepočítá, jak lidé a firmy změní chování – kolik utratí, kolik nakoupí v zahraničí, kolik investují nebo kolik se přesune do šedé ekonomiky. Některé změny by výběr zvýšily, jiné snížily.",
            )}
          </p>
          <p {...stylex.props(text.body)}>
            {staticNbsp("Celý zdrojový kód modelu je veřejný na")}
            {NBSP}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu/tree/main/lib/tax-reform-model"
              style={link.base}
            >
              GitHubu
            </ExternalLink>
            {staticNbsp(
              " – můžete ho kdykoli předat vlastní AI nebo přepočítat ručně.",
            )}
          </p>
        </div>
      </div>
    </section>
  );
};
