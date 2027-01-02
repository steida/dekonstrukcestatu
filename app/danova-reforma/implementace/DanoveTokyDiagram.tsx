"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { DiagramFrame } from "@/components/DiagramFrame";
import { DiagramNotes } from "@/components/DiagramNotes";
import { DiagramRules } from "@/components/DiagramRules";
import {
  type DiagramTab,
  DiagramTabs,
  getDiagramTabId,
} from "@/components/DiagramTabs";
import {
  DEFAULT_PETADVACITKY_CONFIG,
  evaluateMacroBudget,
  MACRO_2026,
  POLITICIAN_GUIDE_SCENARIOS,
} from "@/lib/tax-reform-model";
import { figure, svgMod, svgText, svgTone, text } from "@/styles/design";
import { colors } from "@/styles/tokens.stylex";

interface DanoveTokyDiagramProps {
  id: string;
  anchorId?: string;
}

type FlowMode = "transition" | "steady";

type ModeTab = DiagramTab & { readonly key: FlowMode };

const STEADY_SCENARIO = POLITICIAN_GUIDE_SCENARIOS.find(
  (s) => s.id === "bez-duchodu",
);
if (!STEADY_SCENARIO) {
  throw new Error('POLITICIAN_GUIDE_SCENARIOS is missing "bez-duchodu"');
}
const STEADY_CONFIG = STEADY_SCENARIO.config;
const TRANSITION_Y_PCT = Math.round(DEFAULT_PETADVACITKY_CONFIG.yRate * 100);
const TRANSITION_VAT_PCT = Math.round(
  DEFAULT_PETADVACITKY_CONFIG.vatRate * 100,
);
const TRANSITION_PEN_PCT = Math.round(
  DEFAULT_PETADVACITKY_CONFIG.pensionTaxRate * 100,
);
const STEADY_Y_PCT = Math.round(STEADY_CONFIG.yRate * 100);
const STEADY_VAT_PCT = Math.round(STEADY_CONFIG.vatRate * 100);

const TRANSITION_MACRO_PREVIEW = evaluateMacroBudget(
  DEFAULT_PETADVACITKY_CONFIG,
);
const STEADY_MACRO_PREVIEW = evaluateMacroBudget(STEADY_CONFIG);
const SAVED_TOTAL_MLD_PREVIEW =
  TRANSITION_MACRO_PREVIEW.totalConsolidatedMidMld -
  STEADY_MACRO_PREVIEW.totalConsolidatedMidMld;

function fmtMld(value: number) {
  return Math.round(value).toLocaleString("cs-CZ");
}

const amounts = new Intl.NumberFormat("cs-CZ", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const amount = amounts.format;

const MODE_TABS: readonly ModeTab[] = [
  {
    key: "transition",
    shortNum: "01",
    tabLabel: "Přechod",
    tabMeta: [
      `Y\u00A0${TRANSITION_Y_PCT}\u00A0% · DPH\u00A0${TRANSITION_VAT_PCT}\u00A0%`,
      `Důch. daň\u00A0${TRANSITION_PEN_PCT}\u00A0%`,
    ],
    ariaMeta: `Přechod s důchodovou daní ${TRANSITION_PEN_PCT} % nad X, celkem ${fmtMld(TRANSITION_MACRO_PREVIEW.totalConsolidatedConsMld)} až ${fmtMld(TRANSITION_MACRO_PREVIEW.totalConsolidatedHrMld)} mld. Kč`,
  },
  {
    key: "steady",
    shortNum: "02",
    tabLabel: "Cílový stav",
    tabMeta: [
      `Y\u00A0${STEADY_Y_PCT}\u00A0% · DPH\u00A0${STEADY_VAT_PCT}\u00A0%`,
      "Důch. daň\u00A00\u00A0%",
    ],
    ariaMeta: `Cílový stav bez důchodové daně (Y ${STEADY_Y_PCT} %), horní odhad ${fmtMld(STEADY_MACRO_PREVIEW.totalConsolidatedConsMld)} až ${fmtMld(STEADY_MACRO_PREVIEW.totalConsolidatedHrMld)} mld. Kč, celkový výběr klesá o ${amount(SAVED_TOTAL_MLD_PREVIEW)} mld. Kč`,
  },
];

// Identical source groups, destinations and scale in both panels. A tax
// contributes to the common pool, never to an individually assigned expense.
const SCALE = 0.09;
const SOURCES = { tax: 132, health: 350, social: 430 };
const TARGETS = { state: 132, balance: 315, health: 350, pensions: 430 };
const PURPOSE = {
  state: { label: "Ostatní stát", color: colors["--ink-muted"] },
  balance: { label: "Saldo 1. vrstvy", color: colors["--ink"] },
  health: { label: "Zdravotnictví", color: colors["--b-blue"] },
  pensions: { label: "Starobní důchody", color: colors["--b-ochre"] },
};

type Source = keyof typeof SOURCES;
type Target = keyof typeof TARGETS;
type Flow = { from: Source; to: Target; value: number };

const cash = MACRO_2026.revenuesCash;
const oldAge = MACRO_2026.todayRow3OldAgePensionsMld;
const socialOther = cash.socialCsszMld - oldAge;
const otherBenefits =
  MACRO_2026.sicknessAndSpzMld + MACRO_2026.disabilityAndSurvivorPensionsMld;
const todayHealth = MACRO_2026.zpStateTransferTodayMld;
const todayTaxes =
  cash.vatMld + cash.citMld + cash.pitMld + cash.exciseMld + cash.otherTaxesMld;

const today: Flow[] = [
  { from: "tax", to: "state", value: todayTaxes - todayHealth },
  { from: "tax", to: "health", value: todayHealth },
  { from: "health", to: "health", value: cash.healthPayersMld },
  { from: "social", to: "state", value: socialOther },
  { from: "social", to: "pensions", value: oldAge },
];

type Budget = ReturnType<typeof evaluateMacroBudget>;

// Both fixed scenarios show the midpoint of the revenue estimate. Keep
// the surplus separate even when its true width is less than one pixel.
function reformFlows(budget: Budget): Flow[] {
  const h = budget.healthcare;
  const flows: Flow[] = [
    {
      from: "tax",
      to: "state",
      value: budget.row1NeedTotalMld - h.stateNonOldAgeFromRow1Mld,
    },
    { from: "tax", to: "balance", value: budget.row1BalanceMidMld },
    { from: "tax", to: "health", value: h.stateNonOldAgeFromRow1Mld },
    { from: "health", to: "health", value: h.directHouseholdRow2Mld },
    { from: "social", to: "health", value: h.oldAgePensionersFromRow3Mld },
    {
      from: "social",
      to: "pensions",
      value: budget.oldAgePensionsTotalMld - h.oldAgePensionersFromRow3Mld,
    },
  ];
  return flows.filter((f) => f.value > 0);
}

function layout(flows: Flow[]) {
  const inputs = { tax: 0, health: 0, social: 0 };
  const outputs = { state: 0, balance: 0, health: 0, pensions: 0 };
  const ribbons = flows.map(({ from, to, value }) => {
    const a = SOURCES[from] + inputs[from] * SCALE;
    const b = TARGETS[to] + outputs[to] * SCALE;
    inputs[from] += value;
    outputs[to] += value;
    const h = value * SCALE;
    return { from, to, a, b, h };
  });
  return { inputs, outputs, ribbons };
}

function Row({
  x,
  end,
  y,
  label,
  value,
  detail = false,
  signed = false,
}: {
  x: number;
  end: number;
  y: number;
  label: string;
  value: number;
  detail?: boolean;
  signed?: boolean;
}) {
  return (
    <>
      <text
        x={x}
        y={y}
        {...stylex.props(svgText.label, detail ? svgTone.muted : svgMod.strong)}
      >
        {label}
      </text>
      <text
        x={end}
        y={y}
        textAnchor="end"
        {...stylex.props(svgText.data, !detail && [svgMod.bold, svgTone.ink])}
      >
        {signed && value > 0 ? "+" : ""}
        {amount(value)}
      </text>
    </>
  );
}

function Panel({ mode }: { mode?: FlowMode }) {
  const steady = mode === "steady";
  const config = steady ? STEADY_CONFIG : DEFAULT_PETADVACITKY_CONFIG;
  const budget = mode
    ? steady
      ? STEADY_MACRO_PREVIEW
      : TRANSITION_MACRO_PREVIEW
    : null;
  const { inputs, outputs, ribbons } = layout(
    budget ? reformFlows(budget) : today,
  );
  const taxes: [string, number][] = budget
    ? [
        [
          `Daň Y (${Math.round(config.yRate * 100)} %)`,
          (budget.yRevenueConsMld + budget.yRevenueHrMld) / 2,
        ],
        [`DPH (${Math.round(config.vatRate * 100)} %)`, budget.vatRevenueMld],
        ["Spotř. a poplatky", budget.exciseMld + budget.otherFeesMld],
      ]
    : [
        ["DPH", cash.vatMld],
        ["Daň firem", cash.citMld],
        ["Daň lidí", cash.pitMld],
        ["Spotřební a ost.", cash.exciseMld + cash.otherTaxesMld],
      ];
  const health = budget?.healthcare;
  const fromTaxes = health?.stateNonOldAgeFromRow1Mld ?? todayHealth;
  const total = budget?.totalConsolidatedMidMld ?? MACRO_2026.totalCashGfsMld;

  const panelTone = budget ? svgTone.blue : svgTone.accent;

  return (
    <g transform={budget ? "translate(800 0)" : undefined}>
      <text x="28" y="101" {...stylex.props(svgText.head, panelTone)}>
        {budget
          ? steady
            ? "Dvě pohlednice · cílový stav"
            : "Dvě pohlednice · přechod"
          : "Dnes"}
      </text>
      <text
        x="772"
        y="101"
        textAnchor="end"
        {...stylex.props(svgText.head, svgMod.mono, svgMod.bold, panelTone)}
      >
        {budget ? "≈ " : ""}
        {amount(total)} mld. Kč
      </text>
      {ribbons.map(({ from, to, a, b, h }) => (
        <g key={from + to} fill={PURPOSE[to].color}>
          <path
            fillOpacity={to === "balance" ? 1 : 0.32}
            d={`M345 ${a} C406.5 ${a} 406.5 ${b} 468 ${b} v${h} C406.5 ${b + h} 406.5 ${a + h} 345 ${a + h} Z`}
          />
          <rect x="330" y={a} width="15" height={h} />
          <rect x="468" y={b} width="15" height={h} />
        </g>
      ))}

      <Row x={28} end={320} y={154} label="Všeobecné daně" value={inputs.tax} />
      {taxes.map(([label, value], i) => (
        <Row
          key={label}
          x={28}
          end={320}
          y={188 + 35 * i}
          label={label}
          value={value}
          detail
        />
      ))}
      {budget && (
        <text x="28" y="293" {...stylex.props(svgText.label, svgTone.muted)}>
          Odhad Y {fmtMld(budget.yRevenueConsMld)}–
          {fmtMld(budget.yRevenueHrMld)} mld.
        </text>
      )}
      <Row
        x={28}
        end={320}
        y={375}
        label={budget ? "Přímé platby" : "Zdravotní odvody"}
        value={inputs.health}
      />
      {budget && (
        <text x="28" y="410" {...stylex.props(svgText.label, svgTone.muted)}>
          {steady ? "včetně seniorů" : "dospělí a děti"}
        </text>
      )}
      {inputs.social > 0 && (
        <>
          <Row
            x={28}
            end={320}
            y={457}
            label={budget ? "Důchodová daň" : "Sociální odvody"}
            value={inputs.social}
          />
          {budget && (
            <text
              x="28"
              y="492"
              {...stylex.props(svgText.label, svgTone.muted)}
            >
              {TRANSITION_PEN_PCT} % nad X
            </text>
          )}
        </>
      )}

      <Row
        x={495}
        end={772}
        y={201}
        label={PURPOSE.state.label}
        value={outputs.state}
      />
      <text x="495" y="236" {...stylex.props(svgText.label, svgTone.muted)}>
        {budget
          ? steady
            ? `vč. ${budget.row1SteadySeniorSafetyNetMld} mld. pro seniory`
            : "včetně sociálních dávek"
          : `${amount(todayTaxes - todayHealth)} z daní`}
        {!budget && (
          <tspan x="495" dy="1.3em">
            {amount(socialOther)} z odvodů
          </tspan>
        )}
      </text>
      {budget && (
        <Row
          x={495}
          end={772}
          y={324}
          label={PURPOSE.balance.label}
          value={outputs.balance}
          signed
        />
      )}
      <Row
        x={495}
        end={772}
        y={371}
        label={PURPOSE.health.label}
        value={outputs.health}
      />
      <text x="495" y="406" {...stylex.props(svgText.label, svgTone.muted)}>
        {amount(fromTaxes)} z daní
      </text>
      {outputs.pensions > 0 && (
        <>
          <Row
            x={495}
            end={772}
            y={453}
            label={PURPOSE.pensions.label}
            value={outputs.pensions}
          />
          <text x="495" y="488" {...stylex.props(svgText.label, svgTone.muted)}>
            {budget ? "po úhradě zdravotnictví" : "ze sociálních odvodů"}
          </text>
        </>
      )}

      {budget && health ? (
        <>
          {steady && (
            <g>
              <text x="28" y="455" {...stylex.props(svgText.point)}>
                Důchodová daň klesá na 0 %.
              </text>
              <text
                x="28"
                y="493"
                {...stylex.props(svgText.label, svgTone.muted)}
              >
                Proti přechodu klesá výběr o {amount(SAVED_TOTAL_MLD_PREVIEW)}{" "}
                mld. Kč.
              </text>
            </g>
          )}
          <text x="28" y="538" {...stylex.props(svgText.point)}>
            {steady
              ? `Senioři platí až ${amount(health.oldAgePensionersDirectRow2Mld)} mld. Kč z úspor.`
              : `Z důchodů jde ${amount(health.oldAgePensionersFromRow3Mld)} mld. Kč na zdravotnictví.`}
          </text>
          <text x="28" y="576" {...stylex.props(svgText.label, svgTone.muted)}>
            Za děti platí rodiče, za nepracující dospělé mimo seniory stát.
            <tspan x="28" dy="1.3em">
              Celkový výběr {fmtMld(budget.totalConsolidatedConsMld)}–
              {fmtMld(budget.totalConsolidatedHrMld)} mld. Kč
              {steady ? " (horní odhad)" : ""}.
            </tspan>
          </text>
        </>
      ) : (
        <>
          <text x="28" y="538" {...stylex.props(svgText.point)}>
            Ze sociálních odvodů jde {amount(socialOther)} mld. mimo starobní
            důchody.
          </text>
          <text x="28" y="576" {...stylex.props(svgText.label, svgTone.muted)}>
            Z toho {amount(otherBenefits)} mld. Kč na invalidní a pozůstalostní
            důchody,
            <tspan x="28" dy="1.3em">
              nemocenskou a politiku zaměstnanosti.
            </tspan>
          </text>
        </>
      )}
    </g>
  );
}

const todayDescription = `Model pro rok 2026 v miliardách Kč. Dnes z celkem ${amount(MACRO_2026.totalCashGfsMld)} připadá na ostatní stát ${amount(todayTaxes - todayHealth + socialOther)}, na zdravotnictví ${amount(MACRO_2026.zpPublicFundedTodayMld)} a na starobní důchody ${amount(oldAge)}. Ze všeobecných daní jde ${amount(todayHealth)} za státní pojištěnce. Ze sociálních odvodů jde ${amount(socialOther)} mimo starobní důchody, z toho ${amount(otherBenefits)} na invalidní a pozůstalostní důchody, nemocenskou a politiku zaměstnanosti.`;

function describeReform(mode: FlowMode) {
  const steady = mode === "steady";
  const budget = steady ? STEADY_MACRO_PREVIEW : TRANSITION_MACRO_PREVIEW;
  const h = budget.healthcare;
  const { outputs } = layout(reformFlows(budget));
  const pensions = steady
    ? `Důchodová daň je nulová. Horní odhad přímých plateb domácností zahrnuje až ${amount(h.oldAgePensionersDirectRow2Mld)} z úspor seniorů.`
    : `Z důchodů jde ${amount(h.oldAgePensionersFromRow3Mld)} na zdravotnictví a ${amount(outputs.pensions)} zbývá seniorům.`;
  return `${steady ? "Cílový stav" : "Přechod"} v miliardách Kč. Střed odhadu výběru je ${amount(budget.totalConsolidatedMidMld)}. Na ostatní stát připadá ${amount(outputs.state)} a přebytek první vrstvy činí ${amount(outputs.balance)}. Zdravotnictví dostane ${amount(outputs.health)}, z toho ${amount(h.stateNonOldAgeFromRow1Mld)} z daní za nepracující dospělé mimo seniory a ${amount(h.directHouseholdRow2Mld)} přímo od domácností včetně plateb za děti. ${pensions}`;
}

export function DanoveTokyDiagram({ id, anchorId }: DanoveTokyDiagramProps) {
  const descId = `${id}-popis`;
  const panelId = `${id}-panel`;
  const [mode, setMode] = useState<FlowMode>("transition");
  const activeIndex = mode === "transition" ? 0 : 1;
  const activeTab = MODE_TABS[activeIndex];
  const reformDescription = describeReform(mode);
  return (
    <figure
      id={anchorId}
      data-grid="figure"
      {...stylex.props(figure.root)}
      aria-describedby={descId}
    >
      <DiagramTabs
        id={id}
        panelId={panelId}
        label="Fáze reformy"
        tabs={MODE_TABS}
        activeIndex={activeIndex}
        onSelect={(index) => setMode(MODE_TABS[index].key)}
      />
      <DiagramFrame
        id={panelId}
        role="tabpanel"
        aria-labelledby={getDiagramTabId(id, activeTab)}
      >
        <svg
          {...stylex.props(figure.svg)}
          viewBox="0 0 1600 640"
          role="img"
          aria-label={`Kam tečou daně v roce 2026. Dnes a Dvě pohlednice, ${activeTab.tabLabel}.`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <DiagramRules divider={800} strong />
          <text x="28" y="44" {...stylex.props(svgText.eyebrow, svgTone.blue)}>
            KAM TEČOU DANĚ
          </text>
          <text
            x="1572"
            y="44"
            textAnchor="end"
            {...stylex.props(svgText.data)}
          >
            MODEL 2026 · MILIARDY KČ ZA ROK
          </text>
          <Panel />
          <Panel mode={mode} />
        </svg>
      </DiagramFrame>
      <div {...stylex.props(text.srOnly)} aria-live="polite">
        {reformDescription}
      </div>
      <DiagramNotes
        descId={descId}
        description={`${todayDescription} ${reformDescription}`}
      />
    </figure>
  );
}
