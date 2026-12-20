"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import { type FC, type KeyboardEvent, useCallback, useMemo, useRef, useState } from "react";
import {
  DEFAULT_PETADVACITKY_CONFIG,
  evaluateMacroBudget,
  MACRO_2026,
  POLITICIAN_GUIDE_SCENARIOS,
} from "@/lib/tax-reform-model";
import { Cz } from "./Cz";

interface DanoveTokyDiagramProps {
  id: string;
  anchorId?: string;
  description: string;
}

type FlowMode = "transition" | "steady";

interface ModeTab {
  key: FlowMode;
  shortNum: string;
  tabLabel: string;
  tabMetaA: string;
  tabMetaB: string;
  ariaMeta: string;
}

const STEADY_SCENARIO = POLITICIAN_GUIDE_SCENARIOS.find((s) => s.id === "bez-duchodu");
if (!STEADY_SCENARIO) {
  throw new Error('POLITICIAN_GUIDE_SCENARIOS is missing "bez-duchodu"');
}
const STEADY_CONFIG = STEADY_SCENARIO.config;
const TRANSITION_Y_PCT = Math.round(DEFAULT_PETADVACITKY_CONFIG.yRate * 100);
const TRANSITION_VAT_PCT = Math.round(DEFAULT_PETADVACITKY_CONFIG.vatRate * 100);
const TRANSITION_PEN_PCT = Math.round(DEFAULT_PETADVACITKY_CONFIG.pensionTaxRate * 100);
const STEADY_Y_PCT = Math.round(STEADY_CONFIG.yRate * 100);
const STEADY_VAT_PCT = Math.round(STEADY_CONFIG.vatRate * 100);

const TRANSITION_MACRO_PREVIEW = evaluateMacroBudget(DEFAULT_PETADVACITKY_CONFIG);
const STEADY_MACRO_PREVIEW = evaluateMacroBudget(STEADY_CONFIG);
const PENSIONS_NET_LIVING_PREVIEW = Math.round(
  Math.max(
    0,
    TRANSITION_MACRO_PREVIEW.oldAgePensionsTotalMld -
      TRANSITION_MACRO_PREVIEW.healthcare.oldAgePensionersFromRow3Mld,
  ),
);
const SAVED_TOTAL_MLD_PREVIEW = Math.max(
  0,
  Math.round(TRANSITION_MACRO_PREVIEW.totalConsolidatedMidMld) -
    Math.round(STEADY_MACRO_PREVIEW.totalConsolidatedMidMld),
);
const SOCIAL_NON_OLD_AGE_BENEFITS_MLD = Math.round(
  MACRO_2026.sicknessAndSpzMld + MACRO_2026.disabilityAndSurvivorPensionsMld,
);

const MODE_TABS: readonly ModeTab[] = [
  {
    key: "transition",
    shortNum: "01",
    tabLabel: "Přechod",
    tabMetaA: `Y\u00A0${TRANSITION_Y_PCT}\u00A0% · DPH\u00A0${TRANSITION_VAT_PCT}\u00A0%`,
    tabMetaB: `Důch. daň\u00A0${TRANSITION_PEN_PCT}\u00A0%`,
    ariaMeta: `Přechod s důchodovou daní ${TRANSITION_PEN_PCT} % nad X, celkem ${fmtMld(TRANSITION_MACRO_PREVIEW.totalConsolidatedConsMld)} až ${fmtMld(TRANSITION_MACRO_PREVIEW.totalConsolidatedHrMld)} mld. Kč`,
  },
  {
    key: "steady",
    shortNum: "02",
    tabLabel: "Cílový stav",
    tabMetaA: `Y\u00A0${STEADY_Y_PCT}\u00A0% · DPH\u00A0${STEADY_VAT_PCT}\u00A0%`,
    tabMetaB: "Důch. daň\u00A00\u00A0%",
    ariaMeta: `Cílový stav bez důchodové daně (Y ${STEADY_Y_PCT} %), horní odhad ${fmtMld(STEADY_MACRO_PREVIEW.totalConsolidatedConsMld)} až ${fmtMld(STEADY_MACRO_PREVIEW.totalConsolidatedHrMld)} mld. Kč, celkový výběr klesá o ${fmtMld(SAVED_TOTAL_MLD_PREVIEW)} mld. Kč`,
  },
];

// Shared vertical scale across both panels (~2 965 mld. Kč ≈ 380 px of bars)
const PX_PER_MLD = 0.128;
const TOP_Y = 136;

// Left panel geometry (x = 28..772)
const L_SRC_X = 256;
const L_DST_X = 496;
const BAR_W = 18;

// Right panel geometry (x = 828..1572)
const R_SRC_X = 1064;
const R_DST_X = 1306;

interface NodeRect {
  id: string;
  label: string;
  sub?: string;
  value: number;
  y: number;
  h: number;
  barClass: string;
}

interface RibbonLink {
  id: string;
  x0: number;
  x1: number;
  y0Top: number;
  y0Bot: number;
  y1Top: number;
  y1Bot: number;
  ribbonClass: string;
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function fmtMld(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
}

function buildRibbonPath(link: RibbonLink): string {
  const mx = r1((link.x0 + link.x1) / 2);
  return [
    `M ${r1(link.x0)},${r1(link.y0Top)}`,
    `C ${mx},${r1(link.y0Top)} ${mx},${r1(link.y1Top)} ${r1(link.x1)},${r1(link.y1Top)}`,
    `L ${r1(link.x1)},${r1(link.y1Bot)}`,
    `C ${mx},${r1(link.y1Bot)} ${mx},${r1(link.y0Bot)} ${r1(link.x0)},${r1(link.y0Bot)}`,
    "Z",
  ].join(" ");
}

function stackNodes(
  specs: ReadonlyArray<{
    id: string;
    label: string;
    sub?: string;
    value: number;
    barClass: string;
    gapBefore?: number;
  }>,
  defaultGap: number,
): NodeRect[] {
  let y = TOP_Y;
  return specs.map((spec, idx) => {
    if (idx > 0) y += spec.gapBefore ?? defaultGap;
    const h = spec.value * PX_PER_MLD;
    const node: NodeRect = {
      id: spec.id,
      label: spec.label,
      sub: spec.sub,
      value: spec.value,
      y: r1(y),
      h: r1(h),
      barClass: spec.barClass,
    };
    y += h;
    return node;
  });
}

function buildLeftToday() {
  const rev = MACRO_2026.revenuesCash;
  const generalTotal = rev.vatMld + rev.citMld + rev.pitMld + rev.exciseMld + rev.otherTaxesMld;
  const zpState = MACRO_2026.zpStateTransferTodayMld; // 160.6
  const zpShare = zpState / generalTotal;

  const oldAge = MACRO_2026.todayRow3OldAgePensionsMld; // 621.0
  const socialToState = rev.socialCsszMld - oldAge; // 250.1
  const stateDest =
    MACRO_2026.coreStateSpendingMld +
    MACRO_2026.sicknessAndSpzMld +
    MACRO_2026.disabilityAndSurvivorPensionsMld; // 1 697.5
  const stateFromGeneralTaxes = generalTotal - zpState; // 1 447.4
  const healthDest = MACRO_2026.zpPublicFundedTodayMld; // 554.3

  const sources = stackNodes(
    [
      {
        id: "dph",
        label: "DPH",
        value: rev.vatMld,
        barClass: "dt-bar-muted",
      },
      {
        id: "dppo",
        label: "Daň firem",
        value: rev.citMld,
        barClass: "dt-bar-muted",
      },
      {
        id: "dpfo",
        label: "Daň lidí",
        value: rev.pitMld,
        barClass: "dt-bar-muted",
      },
      {
        id: "spotr",
        label: "Spotřební a ost.",
        value: rev.exciseMld + rev.otherTaxesMld,
        barClass: "dt-bar-muted",
      },
      {
        id: "zp",
        label: "Zdravotní odv.",
        value: rev.healthPayersMld,
        barClass: "dt-bar-ochre",
      },
      {
        id: "sp",
        label: "Sociální odv.",
        value: rev.socialCsszMld,
        barClass: "dt-bar-red",
      },
    ],
    11,
  );

  const dests = stackNodes(
    [
      {
        id: "state",
        label: "Ostatní stát",
        sub: `${fmtMld(stateFromGeneralTaxes)} daně + ${fmtMld(socialToState)} soc.`,
        value: stateDest,
        barClass: "dt-bar-muted",
      },
      {
        id: "health",
        label: "Zdravotnictví",
        sub: `${fmtMld(rev.healthPayersMld)} odv. + ${fmtMld(zpState)} stát`,
        value: healthDest,
        barClass: "dt-bar-ochre",
      },
      {
        id: "pensions",
        label: "Starobní důchody",
        sub: "ze soc. odvodů",
        value: oldAge,
        barClass: "dt-bar-red",
      },
    ],
    27.5,
  );

  const srcCursor = Object.fromEntries(sources.map((n) => [n.id, n.y]));
  const dstCursor = Object.fromEntries(dests.map((n) => [n.id, n.y]));
  const links: RibbonLink[] = [];

  const pushLink = (
    id: string,
    fromId: string,
    toId: string,
    amount: number,
    ribbonClass: string,
  ) => {
    const dh = amount * PX_PER_MLD;
    const y0Top = srcCursor[fromId];
    const y0Bot = y0Top + dh;
    srcCursor[fromId] = y0Bot;

    const y1Top = dstCursor[toId];
    const y1Bot = y1Top + dh;
    dstCursor[toId] = y1Bot;

    links.push({
      id,
      x0: L_SRC_X + BAR_W,
      x1: L_DST_X,
      y0Top,
      y0Bot,
      y1Top,
      y1Bot,
      ribbonClass,
    });
  };

  // General taxes: top slice stays in Ostatní stát, bottom slice bleeds into Zdravotnictví
  const generalIds = ["dph", "dppo", "dpfo", "spotr"] as const;
  for (const sid of generalIds) {
    const node = sources.find((s) => s.id === sid);
    if (!node) continue;
    const toState = node.value * (1 - zpShare);
    const toHealth = node.value * zpShare;
    pushLink(`${sid}-state`, sid, "state", toState, "dt-rib-muted");
    pushLink(`${sid}-health`, sid, "health", toHealth, "dt-rib-cross-down");
  }

  // Zdravotní odvody -> Zdravotnictví
  pushLink("zp-health", "zp", "health", rev.healthPayersMld, "dt-rib-ochre");

  // Sociální odvody: top 250.1 mld. crosses UP across healthcare into Ostatní stát; bottom 621 -> Starobní důchody
  pushLink("sp-state", "sp", "state", socialToState, "dt-rib-cross-up");
  pushLink("sp-pensions", "sp", "pensions", oldAge, "dt-rib-red");

  return {
    sources,
    dests,
    links,
    totalMld: MACRO_2026.totalCashGfsMld,
    socialToStateMld: socialToState,
    zpStateMld: zpState,
  };
}

function buildRightReform(mode: FlowMode) {
  const isTransition = mode === "transition";
  const cfg = isTransition ? DEFAULT_PETADVACITKY_CONFIG : STEADY_CONFIG;
  const macro = isTransition ? TRANSITION_MACRO_PREVIEW : STEADY_MACRO_PREVIEW;
  const yPct = Math.round(cfg.yRate * 100);
  const vatPct = Math.round(cfg.vatRate * 100);

  const yMid = (macro.yRevenueConsMld + macro.yRevenueHrMld) / 2;
  const vatMld = macro.vatRevenueMld;
  const exciseAndFees = macro.exciseMld + macro.otherFeesMld;
  const row1Total = yMid + vatMld + exciseAndFees;
  const stateZp = macro.healthcare.stateNonOldAgeFromRow1Mld;
  const stateCore = row1Total - stateZp;

  // Engine už v cílovém stavu (0 % důchodové daně) zahrnuje `oldAgePensionersDirectRow2Mld`
  // přímo do `directHouseholdRow2Mld` a nastavuje `oldAgePensionersFromRow3Mld = 0` — nepřičítat podruhé!
  const directZpTotal = macro.healthcare.directHouseholdRow2Mld;
  const seniorsZpFromRow3 = macro.healthcare.oldAgePensionersFromRow3Mld;
  const seniorsZpDirect = macro.healthcare.oldAgePensionersDirectRow2Mld;
  const workersAndChildrenZp = Math.max(0, directZpTotal - seniorsZpDirect);
  const healthTotal = macro.healthcare.totalSystemFundingMld;
  const pensionsGross = macro.oldAgePensionsTotalMld;
  const pensionsNetLiving = Math.max(0, pensionsGross - seniorsZpFromRow3);

  const sourceSpecs: Array<{
    id: string;
    label: string;
    sub?: string;
    value: number;
    barClass: string;
    gapBefore?: number;
  }> = [
    {
      id: "y",
      label: `Daň Y (${yPct} %)`,
      sub: `${fmtMld(macro.yRevenueConsMld)}–${fmtMld(macro.yRevenueHrMld)} mld.`,
      value: yMid,
      barClass: "dt-bar-blue",
    },
    {
      id: "vat",
      label: "Jednotná DPH",
      sub: `jediná sazba ${vatPct} %`,
      value: vatMld,
      barClass: "dt-bar-blue",
    },
    {
      id: "excise",
      label: "Spotř. a poplatky",
      value: exciseAndFees,
      barClass: "dt-bar-blue",
    },
    {
      id: "zp",
      label: "Platba za zdrav.",
      sub: isTransition
        ? undefined
        : `${fmtMld(workersAndChildrenZp)} prac. + ${fmtMld(seniorsZpDirect)} sen.`,
      value: directZpTotal,
      barClass: "dt-bar-yellow",
      gapBefore: 18,
    },
  ];

  if (isTransition) {
    sourceSpecs.push({
      id: "pension-tax",
      label: "Důchodová daň",
      sub: `${Math.round(macro.pensionTaxRate * 100)} % nad X`,
      value: pensionsGross,
      barClass: "dt-bar-ochre",
      gapBefore: 18,
    });
  }

  const sources = stackNodes(sourceSpecs, 10);

  const destSpecs: Array<{
    id: string;
    label: string;
    sub?: string;
    value: number;
    barClass: string;
    gapBefore?: number;
  }> = [
    {
      id: "state",
      label: "Ostatní stát",
      sub: isTransition
        ? "stát, inv., nem."
        : `vč. ${MACRO_2026.steadyStateSeniorSafetyNetMld} záchr. sítě`,
      value: stateCore,
      barClass: "dt-bar-blue",
    },
    {
      id: "health",
      label: "Zdravotnictví",
      sub: isTransition
        ? `${fmtMld(directZpTotal)} + ${fmtMld(stateZp)} stát + ${fmtMld(seniorsZpFromRow3)} sen.`
        : `${fmtMld(directZpTotal)} lidé + ${fmtMld(stateZp)} stát`,
      value: healthTotal,
      barClass: "dt-bar-yellow",
      gapBefore: 27,
    },
  ];

  if (isTransition) {
    destSpecs.push({
      id: "pensions",
      label: "Starobní důchody",
      sub: `na život (+ ${fmtMld(seniorsZpFromRow3)} zdrav.)`,
      value: pensionsNetLiving,
      barClass: "dt-bar-ochre",
      gapBefore: 27,
    });
  }

  const dests = stackNodes(destSpecs, 27);

  const srcCursor = Object.fromEntries(sources.map((n) => [n.id, n.y]));
  const dstCursor = Object.fromEntries(dests.map((n) => [n.id, n.y]));
  const links: RibbonLink[] = [];

  const pushLink = (
    id: string,
    fromId: string,
    toId: string,
    amount: number,
    ribbonClass: string,
  ) => {
    const dh = amount * PX_PER_MLD;
    const y0Top = srcCursor[fromId];
    const y0Bot = y0Top + dh;
    srcCursor[fromId] = y0Bot;

    const y1Top = dstCursor[toId];
    const y1Bot = y1Top + dh;
    dstCursor[toId] = y1Bot;

    links.push({
      id,
      x0: R_SRC_X + BAR_W,
      x1: R_DST_X,
      y0Top,
      y0Bot,
      y1Top,
      y1Bot,
      ribbonClass,
    });
  };

  // Layer 1 -> Ostatní stát + clean state transfer for non-working adults to Zdravotnictví
  // Draw state ribbons from Y and VAT cleanly, and take the state ZP transfer off the bottom of Layer 1
  // (excise + bottom slice of VAT) so zero Layer 1 ribbons cross each other!
  const row1Flows: Array<[string, number]> = [
    ["y", yMid],
    ["vat", vatMld],
    ["excise", exciseAndFees],
  ];
  let stateRemaining = stateCore;
  for (const [sid, val] of row1Flows) {
    const toState = Math.min(val, stateRemaining);
    const toHealth = val - toState;
    stateRemaining -= toState;
    if (toState > 0.1) {
      pushLink(`${sid}-state`, sid, "state", toState, "dt-rib-blue");
    }
    if (toHealth > 0.1) {
      pushLink(`${sid}-health`, sid, "health", toHealth, "dt-rib-blue-accent");
    }
  }

  // Layer 2 -> Zdravotnictví (dead straight, zero crossings)
  pushLink("zp-health", "zp", "health", directZpTotal, "dt-rib-yellow");

  // Layer 3 -> top 143.8 mld. to Zdravotnictví (seniors' own healthcare), bottom to Starobní důchody
  if (isTransition) {
    pushLink("pension-health", "pension-tax", "health", seniorsZpFromRow3, "dt-rib-ochre-soft");
    pushLink("pension-living", "pension-tax", "pensions", pensionsNetLiving, "dt-rib-ochre");
  }

  return {
    sources,
    dests,
    links,
    totalMld: stateCore + healthTotal + pensionsNetLiving,
    stateCoreMld: stateCore,
    healthTotalMld: healthTotal,
    directZpMld: directZpTotal,
    yPct,
    consMld: macro.totalConsolidatedConsMld,
    hrMld: macro.totalConsolidatedHrMld,
    savedMld: SAVED_TOTAL_MLD_PREVIEW,
    pensionsNetLivingMld: PENSIONS_NET_LIVING_PREVIEW,
  };
}

export const DanoveTokyDiagram: FC<DanoveTokyDiagramProps> = ({ id, anchorId, description }) => {
  const descId = `${id}-popis`;
  const panelId = `${id}-panel`;
  const [mode, setMode] = useState<FlowMode>("transition");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const leftData = useMemo(() => buildLeftToday(), []);
  const rightData = useMemo(() => buildRightReform(mode), [mode]);

  const activeIndex = mode === "transition" ? 0 : 1;
  const activeTab = MODE_TABS[activeIndex];

  const handleTabKeyDown = useCallback((e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      nextIdx = (idx + 1) % MODE_TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = MODE_TABS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setMode(MODE_TABS[nextIdx].key);
      tabRefs.current[nextIdx]?.focus();
    }
  }, []);

  return (
    <figure id={anchorId} className="ds-figure" aria-describedby={descId}>
      <div className="ds-diagram-controls ds-narrow">
        <p id={`${id}-tabs-label`} className="ds-diagram-tabs-label">
          <Cz>{"Fáze reformy (v mld.\u00A0Kč)"}</Cz>
        </p>
        <div
          className="ds-diagram-tabs ds-diagram-tabs--2"
          role="tablist"
          aria-labelledby={`${id}-tabs-label`}
        >
          {MODE_TABS.map((tab, idx) => {
            const isActive = idx === activeIndex;
            const tabId = `${id}-tab-${tab.key}`;
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls={panelId}
                aria-label={`${tab.shortNum} ${tab.tabLabel}, ${tab.ariaMeta}`}
                className={isActive ? "ds-diagram-tab ds-diagram-tab--active" : "ds-diagram-tab"}
                onClick={() => setMode(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="ds-diagram-tab__num" aria-hidden="true">
                  {tab.shortNum}
                </span>
                <span className="ds-diagram-tab__body" aria-hidden="true">
                  <span className="ds-diagram-tab__label">
                    <Cz>{tab.tabLabel}</Cz>
                  </span>
                  <span className="ds-diagram-tab__meta">
                    <span className="ds-nowrap">{tab.tabMetaA}</span>
                    <span className="ds-nowrap">{tab.tabMetaB}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${activeTab.key}`}
        className="ds-figure__frame"
      >
        <svg
          className="svg-dt"
          viewBox="0 0 1600 640"
          role="img"
          aria-label={
            mode === "transition"
              ? "Srovnání daňových toků v Česku 2026: dnešní roztříštěný systém se skrytým křížením oproti třem odděleným vrstvám v návrhu Dvě pohlednice"
              : "Srovnání daňových toků v Česku 2026: dnešní roztříštěný systém se skrytým křížením oproti dvěma odděleným vrstvám v návrhu Dvě pohlednice"
          }
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`
            .svg-dt {
              font-family: var(--font-sans);
              color: var(--ink);
            }
            .svg-dt text {
              font-family: var(--font-sans);
              fill: var(--ink);
            }
            .svg-dt .dt-eyebrow {
              font-family: var(--font-mono);
              font-size: 23px;
              font-weight: 600;
              letter-spacing: 0.04em;
              fill: var(--b-blue);
            }
            .svg-dt .dt-tag {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 500;
              letter-spacing: 0.04em;
              fill: var(--ink-muted);
            }
            .svg-dt .dt-panel-title-red {
              font-size: 22px;
              font-weight: 700;
              fill: var(--accent);
            }
            .svg-dt .dt-panel-val-red {
              font-family: var(--font-mono);
              font-size: 22px;
              font-weight: 700;
              fill: var(--accent);
            }
            .svg-dt .dt-panel-title-blue {
              font-size: 22px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-dt .dt-panel-val-blue {
              font-family: var(--font-mono);
              font-size: 22px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-dt .dt-col-head {
              font-family: var(--font-mono);
              font-size: 18px;
              font-weight: 600;
              letter-spacing: 0.04em;
              fill: var(--ink-faint);
            }
            .svg-dt .dt-src-label {
              font-size: 19px;
              font-weight: 600;
              fill: var(--ink);
            }
            .svg-dt .dt-src-val {
              font-family: var(--font-mono);
              font-size: 19px;
              font-weight: 700;
              fill: var(--ink-muted);
            }
            .svg-dt .dt-src-sub {
              font-size: 18px;
              fill: var(--ink-faint);
            }
            .svg-dt .dt-dst-label {
              font-size: 20px;
              font-weight: 700;
              fill: var(--ink);
            }
            .svg-dt .dt-dst-val {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--ink);
            }
            .svg-dt .dt-dst-sub {
              font-size: 18px;
              fill: var(--ink-muted);
            }
            .svg-dt .dt-foot {
              font-size: 18px;
              fill: var(--ink-muted);
            }
            .svg-dt .dt-foot-accent {
              font-weight: 700;
              fill: var(--accent);
            }
            .svg-dt .dt-foot-blue {
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-dt .dt-zero-box {
              fill: var(--b-blue-tint);
              stroke: var(--b-blue);
              stroke-width: 1.5;
              stroke-dasharray: 8 5;
            }
            .svg-dt .dt-zero-title {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-dt .dt-zero-sub {
              font-size: 19px;
              fill: var(--ink);
            }
            .svg-dt .dt-bar-muted {
              fill: var(--ink-muted);
            }
            .svg-dt .dt-bar-red {
              fill: var(--accent);
            }
            .svg-dt .dt-bar-ochre {
              fill: var(--b-ochre);
            }
            .svg-dt .dt-bar-blue {
              fill: var(--b-blue);
            }
            .svg-dt .dt-bar-yellow {
              fill: var(--b-yellow);
              stroke: var(--b-ochre);
              stroke-width: 1;
            }
            .svg-dt .dt-rib-muted {
              fill: var(--ink-muted);
              fill-opacity: 0.16;
            }
            .svg-dt .dt-rib-red {
              fill: var(--accent);
              fill-opacity: 0.22;
            }
            .svg-dt .dt-rib-cross-down {
              fill: var(--accent);
              fill-opacity: 0.3;
              stroke: var(--accent);
              stroke-width: 0.8;
              stroke-opacity: 0.5;
            }
            .svg-dt .dt-rib-cross-up {
              fill: var(--accent);
              fill-opacity: 0.34;
              stroke: var(--accent);
              stroke-width: 1.4;
              stroke-dasharray: 6 4;
            }
            .svg-dt .dt-rib-ochre {
              fill: var(--b-ochre);
              fill-opacity: 0.24;
            }
            .svg-dt .dt-rib-ochre-soft {
              fill: var(--b-ochre);
              fill-opacity: 0.18;
            }
            .svg-dt .dt-rib-blue {
              fill: var(--b-blue);
              fill-opacity: 0.2;
            }
            .svg-dt .dt-rib-blue-accent {
              fill: var(--b-blue);
              fill-opacity: 0.34;
            }
            .svg-dt .dt-rib-yellow {
              fill: var(--b-yellow);
              fill-opacity: 0.36;
            }
          `}</style>

          {/* Structural Swiss rules */}
          <line x1="28" y1="64" x2="1572" y2="64" stroke="var(--border-strong)" strokeWidth="1.5" />
          <line x1="28" y1="622" x2="1572" y2="622" stroke="var(--border)" strokeWidth="1.5" />
          <line
            x1="800"
            y1="64"
            x2="800"
            y2="622"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />

          {/* Header */}
          <text x="28" y="44" className="dt-eyebrow">
            KAM TEČOU DANĚ: DNES VS. DVĚ POHLEDNICE
          </text>
          <text x="1572" y="44" textAnchor="end" className="dt-tag">
            {mode === "transition"
              ? "ČR 2026 · PŘECHOD S DŮCHODOVOU DANÍ · MLD. KČ"
              : "ČR 2026 · CÍLOVÝ STAV BEZ DŮCHODOVÉ DANĚ · MLD. KČ"}
          </text>

          {/* LEFT PANEL: DNES 2026 */}
          <text x="28" y="94" className="dt-panel-title-red">
            Dnes (2026)
          </text>
          <text x="772" y="94" textAnchor="end" className="dt-panel-val-red">
            {fmtMld(leftData.totalMld)} mld. Kč
          </text>
          <text x="28" y="120" className="dt-col-head">
            ODKUD TEČOU (6 ZDROJŮ)
          </text>
          <text x="772" y="120" textAnchor="end" className="dt-col-head">
            KAM JDOU (3 ÚČELY)
          </text>

          {/* Left ribbons (draw muted/ochre/red first, crossing ribbons on top) */}
          <g>
            {leftData.links
              .filter(
                (l) => l.ribbonClass !== "dt-rib-cross-up" && l.ribbonClass !== "dt-rib-cross-down",
              )
              .map((link) => (
                <path key={link.id} d={buildRibbonPath(link)} className={link.ribbonClass} />
              ))}
            {leftData.links
              .filter(
                (l) => l.ribbonClass === "dt-rib-cross-down" || l.ribbonClass === "dt-rib-cross-up",
              )
              .map((link) => (
                <path key={link.id} d={buildRibbonPath(link)} className={link.ribbonClass} />
              ))}
          </g>

          {/* Left source bars & labels */}
          <g>
            {leftData.sources.map((node) => {
              const cy = r1(node.y + node.h / 2 + 6.5);
              return (
                <g key={node.id}>
                  <rect
                    x={L_SRC_X}
                    y={node.y}
                    width={BAR_W}
                    height={node.h}
                    className={node.barClass}
                  />
                  <text x="28" y={cy} className="dt-src-label">
                    {node.label}
                  </text>
                  <text x={L_SRC_X - 10} y={cy} textAnchor="end" className="dt-src-val">
                    {fmtMld(node.value)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Left destination bars & labels */}
          <g>
            {leftData.dests.map((node) => {
              const midY = node.y + node.h / 2;
              return (
                <g key={node.id}>
                  <rect
                    x={L_DST_X}
                    y={node.y}
                    width={BAR_W}
                    height={node.h}
                    className={node.barClass}
                  />
                  <text x={L_DST_X + BAR_W + 12} y={r1(midY - 4)} className="dt-dst-label">
                    {node.label}
                  </text>
                  <text x="772" y={r1(midY - 4)} textAnchor="end" className="dt-dst-val">
                    {fmtMld(node.value)}
                  </text>
                  {node.sub && (
                    <text x={L_DST_X + BAR_W + 12} y={r1(midY + 20)} className="dt-dst-sub">
                      {node.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Left footnote */}
          <text x="28" y="588" className="dt-foot">
            <tspan className="dt-foot-accent">Křížení:</tspan>
            {` ${fmtMld(leftData.socialToStateMld)} mld. ze soc. odvodů do státu ↔ ${fmtMld(leftData.zpStateMld)} mld. z daní do zdravotnictví`}
          </text>
          <text x="28" y="612" className="dt-foot">
            (z toho {fmtMld(SOCIAL_NON_OLD_AGE_BENEFITS_MLD)} mld.: invalidní a pozůstalostní
            důchody, nemocenská, nezaměstnanost)
          </text>

          {/* RIGHT PANEL: DVĚ POHLEDNICE */}
          <text x="828" y="94" className="dt-panel-title-blue">
            {mode === "transition" ? "Dvě pohlednice · přechod" : "Dvě pohlednice · cílový stav"}
          </text>
          <text x="1572" y="94" textAnchor="end" className="dt-panel-val-blue">
            ~{fmtMld(rightData.totalMld)} mld. Kč
          </text>
          <text x="828" y="120" className="dt-col-head">
            {mode === "transition" ? "3 ODDĚLENÉ VRSTVY" : "2 ODDĚLENÉ VRSTVY"}
          </text>
          <text x="1572" y="120" textAnchor="end" className="dt-col-head">
            {mode === "transition" ? "STEJNÉ 3 ÚČELY" : "2 ÚČELY Z DANÍ"}
          </text>

          {/* Right ribbons (zero crossings) */}
          <g>
            {rightData.links.map((link) => (
              <path key={link.id} d={buildRibbonPath(link)} className={link.ribbonClass} />
            ))}
          </g>

          {/* Right source bars & labels */}
          <g>
            {rightData.sources.map((node) => {
              const hasSub = Boolean(node.sub) && node.h >= 58;
              const midY = node.y + node.h / 2;
              const labelY = hasSub ? r1(midY - 3) : r1(midY + 6.5);
              return (
                <g key={node.id}>
                  <rect
                    x={R_SRC_X}
                    y={node.y}
                    width={BAR_W}
                    height={node.h}
                    className={node.barClass}
                  />
                  <text x="828" y={labelY} className="dt-src-label">
                    {node.label}
                  </text>
                  <text x={R_SRC_X - 10} y={labelY} textAnchor="end" className="dt-src-val">
                    {fmtMld(node.value)}
                  </text>
                  {hasSub && (
                    <text x="828" y={r1(midY + 21)} className="dt-src-sub">
                      {node.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Right destination bars & labels */}
          <g>
            {rightData.dests.map((node) => {
              const midY = node.y + node.h / 2;
              return (
                <g key={node.id}>
                  <rect
                    x={R_DST_X}
                    y={node.y}
                    width={BAR_W}
                    height={node.h}
                    className={node.barClass}
                  />
                  <text x={R_DST_X + BAR_W + 12} y={r1(midY - 4)} className="dt-dst-label">
                    {node.label}
                  </text>
                  <text x="1572" y={r1(midY - 4)} textAnchor="end" className="dt-dst-val">
                    {fmtMld(node.value)}
                  </text>
                  {node.sub && (
                    <text x={R_DST_X + BAR_W + 12} y={r1(midY + 20)} className="dt-dst-sub">
                      {node.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Steady-state vanished pension tax slot */}
          {mode === "steady" && (
            <g>
              <rect x="828" y="486" width="744" height="82" className="dt-zero-box" />
              <text x="848" y="519" className="dt-zero-title">
                DŮCHODOVÁ DAŇ 0 % · VÝBĚR −{fmtMld(rightData.savedMld)} MLD. KČ
              </text>
              <text x="848" y="549" className="dt-zero-sub">
                Zůstává lidem na vlastní úspory · v rozpočtu orientačně{" "}
                {MACRO_2026.steadyStateSeniorSafetyNetMld} mld. na záchrannou síť
              </text>
            </g>
          )}

          {/* Right footnote */}
          <text x="828" y="606" className="dt-foot">
            {mode === "transition" ? (
              <>
                <tspan className="dt-foot-blue">Bez skrytého křížení:</tspan>
                {` ${fmtMld(rightData.consMld)}–${fmtMld(rightData.hrMld)} mld. · zdravotnictví nepracujících platí stát viditelně`}
              </>
            ) : (
              <>
                <tspan className="dt-foot-blue">Bez důchodové daně:</tspan>
                {` práce nad X i zisky firem ${rightData.yPct} % · ${fmtMld(rightData.consMld)}–${fmtMld(rightData.hrMld)} mld. (horní odhad)`}
              </>
            )}
          </text>
        </svg>
      </div>

      <p className="ds-figure__hint ds-bl ds-narrow" aria-hidden="true">
        ← posuňte diagram do strany →
      </p>

      <div className="sr-only" aria-live="polite">
        {mode === "transition"
          ? `Aktivní režim: Přechod. Celkem přibližně ${fmtMld(rightData.totalMld)} miliard korun (rozptyl ${fmtMld(rightData.consMld)} až ${fmtMld(rightData.hrMld)} miliard): Ostatní stát ${fmtMld(rightData.stateCoreMld)} miliard, Zdravotnictví ${fmtMld(rightData.healthTotalMld)} miliard, Starobní důchody na život ${fmtMld(rightData.pensionsNetLivingMld)} miliard.`
          : `Aktivní režim: Cílový stav bez důchodové daně (daň Y ${rightData.yPct} %). Horní odhad celkem přibližně ${fmtMld(rightData.totalMld)} miliard korun (rozptyl ${fmtMld(rightData.consMld)} až ${fmtMld(rightData.hrMld)} miliard): Ostatní stát ${fmtMld(rightData.stateCoreMld)} miliard včetně orientačních ${MACRO_2026.steadyStateSeniorSafetyNetMld} miliard na záchrannou síť, Zdravotnictví ${fmtMld(rightData.healthTotalMld)} miliard (z toho ${fmtMld(rightData.directZpMld)} miliard přímá platba domácností jako horní odhad), důchodová daň 0 procent (celkový výběr klesá o ${fmtMld(rightData.savedMld)} miliard).`}
      </div>

      <p id={descId} className="sr-only">
        {description}
      </p>
    </figure>
  );
};
