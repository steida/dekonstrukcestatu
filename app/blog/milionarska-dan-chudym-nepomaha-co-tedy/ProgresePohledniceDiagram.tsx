"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, useState } from "react";
import { DiagramFrame } from "@/components/DiagramFrame";
import { DiagramNotes } from "@/components/DiagramNotes";
import { DiagramRules } from "@/components/DiagramRules";
import {
  type DiagramTab,
  DiagramTabs,
  getDiagramTabId,
} from "@/components/DiagramTabs";
import { LAW_2026 } from "@/lib/tax-reform-model/data";
import {
  createProgressionPlot,
  fmtPct,
  type Proposal,
  r2,
} from "./progression";
import { Bead, PercentGrid, ZeroFloor } from "./ProgressionPlot";
import { useProgressionCurve } from "./useProgressionCurve";
import { figure, svgMod, svgText, svgTone, text } from "@/styles/design";
import { colors } from "@/styles/tokens.stylex";

interface ProgresePohledniceDiagramProps {
  id: string;
  anchorId?: string;
  description: string;
  caption: string;
}

type ScenarioState = DiagramTab & Proposal;

const SCENARIOS: readonly ScenarioState[] = [
  {
    key: "zadna",
    shortNum: "01",
    tabLabel: "Žádná",
    tabMeta: ["X\u00A0=\u00A00\u00A0Kč/rok", "Y\u00A0=\u00A042,2\u00A0%"],
    ariaMeta: "X = 0 Kč/rok · Y = 42,2 %",
    xYear: 0,
    yRate: 42.2,
  },
  {
    key: "jako-dnes",
    shortNum: "02",
    tabLabel: "Jako dnes",
    tabMeta: ["X\u00A0=\u00A075\u00A0tis./rok", "Y\u00A0=\u00A046,2\u00A0%"],
    ariaMeta: "X = 75 tis. Kč/rok · Y = 46,2 %",
    xYear: 75_000,
    yRate: 46.2,
  },
  {
    key: "velka",
    shortNum: "03",
    tabLabel: "Velká",
    tabMeta: ["X\u00A0=\u00A0250\u00A0tis./rok", "Y\u00A0=\u00A059,2\u00A0%"],
    ariaMeta: "X = 250 tis. Kč/rok · Y = 59,2 %",
    xYear: 250_000,
    yRate: 59.2,
  },
];

const AVG_2026 = LAW_2026.avgWageMonthly;
const THRESH_23 = 3 * AVG_2026; // 146,901
const CAP_SP = 4 * AVG_2026; // 195,868
const SLEVA_M = 2_570;
const SRO_PCT = 32.85; // 21 % CIT + 15 % dividend tax on remaining 79 % = 32.85 %

function czWedgeFromGross(gross: number): { lc: number; pct: number } {
  if (gross <= 0) return { lc: 0, pct: (45.4 / 133.8) * 100 };
  const spBase = Math.min(gross, CAP_SP);
  const empSp = 0.248 * spBase;
  const empZp = 0.09 * gross;
  const lc = gross + empSp + empZp;
  const eeSp = 0.071 * spBase;
  const eeZp = 0.045 * gross;
  const dpfo = Math.max(
    0,
    0.15 * Math.min(gross, THRESH_23) +
      0.23 * Math.max(0, gross - THRESH_23) -
      SLEVA_M,
  );
  const total = empSp + empZp + eeSp + eeZp + dpfo;
  return { lc, pct: (total / lc) * 100 };
}

// Both the axes and the comparison table follow the same payroll calculation.
const czMin = czWedgeFromGross(LAW_2026.minWageMonthly);
const czAvg = czWedgeFromGross(AVG_2026);
const czThreshold = czWedgeFromGross(THRESH_23);
const czCap = czWedgeFromGross(CAP_SP);
const cz1M = czWedgeFromGross(1_000_000);
const cz0Pct = czWedgeFromGross(0).pct;

const PLOT = createProgressionPlot({
  y0: 510,
  maxIncome: cz1M.lc,
  logShift: 50_000,
  periodsPerYear: 12,
  incomes: [czMin.lc, czAvg.lc, czThreshold.lc, czCap.lc],
});
const { x0: X0, x1: X1, y0: Y0, yTop: Y_TOP, sx, sy, pctOf } = PLOT;

function buildCzPath(): string {
  const firstTaxable = SLEVA_M / 0.15;
  const grossSamples = new Set<number>([
    0,
    firstTaxable,
    LAW_2026.minWageMonthly,
    AVG_2026,
    THRESH_23,
    CAP_SP,
    500_000,
    1_000_000,
  ]);
  // The wedge stays constant up to the end of the personal tax credit.
  for (let i = 1; i < 110; i++) {
    const t = i / 110;
    const gross = Math.exp(t * Math.log(1_000_001)) - 1;
    if (gross > firstTaxable) grossSamples.add(gross);
  }
  const sorted = Array.from(grossSamples).toSorted((a, b) => a - b);
  const pts = sorted.map((g) => {
    const { lc, pct } = czWedgeFromGross(g);
    return { x: sx(lc), y: sy(pct) };
  });

  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
}

const czLine = buildCzPath();

const LANDMARKS = [
  {
    lc: czMin.lc,
    tick: "30 tis.",
    sub: "min. mzda",
    anchor: "middle" as const,
    labelDx: -10,
  },
  {
    lc: czAvg.lc,
    tick: "65,5 tis.",
    sub: "průměr",
    anchor: "middle" as const,
    labelDx: 10,
  },
  {
    lc: czThreshold.lc,
    tick: "197 tis.",
    sub: "práh 23 %",
    anchor: "end" as const,
    labelDx: 0,
  },
  {
    lc: czCap.lc,
    tick: "262 tis.",
    sub: "strop SP",
    anchor: "middle" as const,
    accent: true,
    labelDx: 0,
  },
  {
    lc: cz1M.lc,
    tick: "1 139 tis.",
    sub: "1 mil. hrub.",
    anchor: "end" as const,
    labelDx: 0,
  },
] as const;

const MORPH_MS = 950;

/** „Jako dnes“ mirrors today's Czech curve while fixing both ends. */
const INITIAL_INDEX = 1;

export const ProgresePohledniceDiagram: FC<ProgresePohledniceDiagramProps> = ({
  id,
  anchorId,
  description,
}) => {
  const descId = `${id}-popis`;
  const panelId = `${id}-panel`;

  const [activeIndex, setActiveIndex] = useState(INITIAL_INDEX);
  const {
    proposal: animParams,
    geometry: proposalLine,
    figureRef,
    beadRef,
    morphTo,
  } = useProgressionCurve(PLOT, SCENARIOS[INITIAL_INDEX], MORPH_MS);

  const selectScenario = (index: number) => {
    setActiveIndex(index);
    const { xYear, yRate } = SCENARIOS[index];
    morphTo({ xYear, yRate });
  };

  const active = SCENARIOS[activeIndex];
  const xMonth = animParams.xYear / 12;
  const xPos = sx(xMonth);
  const ySro = sy(SRO_PCT);

  const liveHeadlineX =
    animParams.xYear < 500
      ? "X = 0 Kč/rok"
      : `X = ${Math.round(animParams.xYear / 1000)} tis. Kč/rok`;
  const liveHeadlineY = `Y = ${fmtPct(animParams.yRate)}`;

  const hr0 = pctOf(0, animParams);
  const hrMin = pctOf(czMin.lc, animParams);
  const hrAvg = pctOf(czAvg.lc, animParams);
  const hrCap = pctOf(czCap.lc, animParams);
  const hr1M = pctOf(cz1M.lc, animParams);

  // Target scenario values for screen-reader live announcement (1 announcement per switch)
  const activeMin = pctOf(czMin.lc, active);
  const activeAvg = pctOf(czAvg.lc, active);
  const active1M = pctOf(cz1M.lc, active);

  const yMin = sy(hrMin);
  const yAvg = sy(hrAvg);
  const yCap = sy(hrCap);
  const y1M = sy(hr1M);

  // Both curves rise towards the cap. End each label to the left of its
  // point and clear the higher curve, even while the two rates cross.
  const minBelow = yMin > ySro;
  const minLabelY = minBelow
    ? r2(yMin + 33)
    : r2(Math.min(yMin, sy(czMin.pct)) - 18);
  const avgLabelY = r2(Math.min(yAvg, sy(czAvg.pct)) - 18);
  const capLabelY = r2(Math.min(yCap, sy(czCap.pct)) - 18);
  const zeroSpan = r2(xPos - X0);

  const tableRows = [
    { label: "Od 1. koruny", hr: fmtPct(hr0), today: fmtPct(cz0Pct) },
    { label: "Min. mzda", hr: fmtPct(hrMin), today: fmtPct(czMin.pct) },
    { label: "Průměrná mzda", hr: fmtPct(hrAvg), today: fmtPct(czAvg.pct) },
    { label: "Strop soc. odvodů", hr: fmtPct(hrCap), today: fmtPct(czCap.pct) },
    { label: "1 mil. hrubého", hr: fmtPct(hr1M), today: fmtPct(cz1M.pct) },
  ] as const;

  return (
    <figure
      ref={figureRef}
      id={anchorId}
      data-grid="figure"
      {...stylex.props(figure.root)}
      aria-describedby={descId}
    >
      <DiagramTabs
        id={id}
        panelId={panelId}
        label={"Pomoc lidem dole (minimum\u00A0X)"}
        tabs={SCENARIOS}
        activeIndex={activeIndex}
        onSelect={selectScenario}
      />

      <DiagramFrame
        id={panelId}
        role="tabpanel"
        aria-labelledby={getDiagramTabId(id, active)}
      >
        <svg
          {...stylex.props(figure.svg)}
          viewBox="0 0 1600 640"
          role="img"
          aria-label="Dvě pohlednice (X, Y procent) oproti dnešnímu Česku při stejném celkovém výběru přímých daní a odvodů bez DPH v roce 2026"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Structural Swiss rules */}
          <DiagramRules divider={1086} />

          {/* Header */}
          <text x="28" y="44" {...stylex.props(svgText.eyebrow, svgTone.blue)}>
            DVĚ POHLEDNICE (X, Y %) VS. DNEŠNÍ ČESKO
          </text>
          <text
            x="1572"
            y="44"
            textAnchor="end"
            {...stylex.props(svgText.data)}
          >
            STEJNÝ VÝBĚR JAKO DNES · BEZ DPH · 2026
          </text>

          {/* Chart Legend strip */}
          <g>
            <line
              x1="118"
              y1="93"
              x2="150"
              y2="93"
              stroke={colors["--b-blue"]}
              strokeWidth="4.5"
            />
            <text
              x="160"
              y="99"
              {...stylex.props(svgText.label, svgMod.strong, svgTone.blue)}
            >
              Dvě pohlednice
            </text>

            <line
              x1="344"
              y1="93"
              x2="376"
              y2="93"
              stroke={colors["--accent"]}
              strokeWidth="4"
            />
            <text
              x="386"
              y="99"
              {...stylex.props(svgText.label, svgMod.strong, svgTone.accent)}
            >
              Bezdětný zaměstnanec dnes
            </text>

            <line
              x1="712"
              y1="93"
              x2="744"
              y2="93"
              stroke={colors["--b-ochre"]}
              strokeWidth="3"
            />
            <text
              x="754"
              y="99"
              {...stylex.props(svgText.label, svgMod.strong, svgTone.ochre)}
            >
              Majitel firmy dnes
            </text>
          </g>

          {/* Plot Grid (0 % .. 70 %) */}
          <g>
            <PercentGrid plot={PLOT} />

            <line
              x1={X0}
              y1={Y0}
              x2={X0}
              y2="518"
              stroke={colors["--ink"]}
              strokeWidth="1.5"
            />
            <text x={X0} y="540" {...stylex.props(svgText.data)}>
              0
            </text>

            {LANDMARKS.map((lm) => {
              const x = sx(lm.lc);
              const isAccent = "accent" in lm && lm.accent;
              return (
                <g key={lm.tick}>
                  <line
                    x1={x}
                    y1={Y0}
                    x2={x}
                    y2="518"
                    stroke={colors["--ink"]}
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + lm.labelDx}
                    y="540"
                    textAnchor={lm.anchor}
                    {...stylex.props(
                      svgText.data,
                      isAccent && [svgMod.bold, svgTone.accent],
                    )}
                  >
                    {lm.tick}
                    <tspan
                      x={x + lm.labelDx}
                      dy="1.35em"
                      {...stylex.props(svgText.label, svgTone.faint)}
                    >
                      {lm.sub}
                    </tspan>
                  </text>
                </g>
              );
            })}

            <line
              x1={X0}
              y1={Y_TOP}
              x2={X0}
              y2={Y0}
              stroke={colors["--ink"]}
              strokeWidth="2"
            />
            <text
              x="30"
              y="319"
              textAnchor="middle"
              transform="rotate(-90 30 319)"
              {...stylex.props(svgText.eyebrow)}
            >
              STÁT BERE Z PŘÍJMU (%)
            </text>
            <text
              x="587"
              y="606"
              textAnchor="middle"
              {...stylex.props(svgText.eyebrow)}
            >
              MĚSÍČNÍ CENA PRÁCE / ZISK (KČ) · POSUNUTÁ LOGARITMICKÁ OSA
            </text>
          </g>

          {/* Yellow zero-tax floor highlight (0..X) */}
          <ZeroFloor plot={PLOT} width={zeroSpan} />

          {/* Keep the label above every scenario and its leader behind the curves. */}
          <path
            d={`M ${X0},${sy(cz0Pct)} V 167 H 132`}
            fill="none"
            stroke={colors["--accent"]}
            strokeWidth="1.6"
          />
          <circle
            cx={X0}
            cy={sy(cz0Pct)}
            r="5.5"
            fill={colors["--accent"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <rect
            x="132"
            y="146"
            width="108"
            height="42"
            fill={colors["--surface-elevated"]}
            stroke={colors["--accent"]}
            strokeWidth="1.8"
          />
          <text
            x="186"
            y="174"
            textAnchor="middle"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.accent)}
          >
            {fmtPct(cz0Pct)}
          </text>

          {/* Reference benchmark: s. r. o. owner today (32.85 %) */}
          <line
            x1={X0}
            y1={ySro}
            x2={X1}
            y2={ySro}
            stroke={colors["--b-ochre"]}
            strokeWidth="3"
          />
          <text
            x={X1 - 8}
            y={r2(ySro + 33)}
            textAnchor="end"
            {...stylex.props(
              svgText.data,
              svgMod.bold,
              svgTone.ochre,
              svgMod.halo,
            )}
          >
            firma 32,85 %
          </text>

          {/* Czech 2026 statutory payroll wedge (crimson) */}
          <path
            d={czLine}
            fill="none"
            stroke={colors["--accent"]}
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Two Postcards smooth hyperbola (Bauhaus blue) */}
          <path
            d={proposalLine}
            fill="none"
            stroke={colors["--b-blue"]}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* CZ Peak at SP Cap: 45,7 % */}
          <line
            x1={sx(czCap.lc)}
            y1={r2(sy(czCap.pct) + 8)}
            x2={sx(czCap.lc)}
            y2="404"
            stroke={colors["--accent"]}
            strokeWidth="1.6"
          />
          <circle
            cx={sx(czCap.lc)}
            cy={sy(czCap.pct)}
            r="6.5"
            fill={colors["--accent"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2.2"
          />
          <rect
            x="556"
            y="404"
            width="208"
            height="38"
            fill={colors["--surface-elevated"]}
            stroke={colors["--accent"]}
            strokeWidth="1.8"
          />
          <text
            x="660"
            y="430"
            textAnchor="middle"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.accent)}
          >
            VRCHOL {fmtPct(czCap.pct)}
          </text>

          {/* CZ Top Dip at 1M gross: 36,3 % */}
          <line
            x1={X1}
            y1={r2(sy(cz1M.pct) + 8)}
            x2={X1}
            y2="404"
            stroke={colors["--accent"]}
            strokeWidth="1.6"
          />
          <circle
            cx={X1}
            cy={sy(cz1M.pct)}
            r="6.5"
            fill={colors["--accent"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2.2"
          />
          <rect
            x="854"
            y="404"
            width="202"
            height="38"
            fill={colors["--surface-elevated"]}
            stroke={colors["--accent"]}
            strokeWidth="1.8"
          />
          <text
            x="955"
            y="430"
            textAnchor="middle"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.accent)}
          >
            PÁD NA {fmtPct(cz1M.pct)}
          </text>

          {/* HR Landmark Dots & Live Percentages */}
          <circle
            cx={sx(czMin.lc)}
            cy={yMin}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={sx(czMin.lc) + (minBelow ? 10 : 0)}
            y={minLabelY}
            textAnchor={minBelow ? "start" : "end"}
            {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
          >
            {fmtPct(hrMin)}
          </text>

          <circle
            cx={sx(czAvg.lc)}
            cy={yAvg}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={sx(czAvg.lc)}
            y={avgLabelY}
            textAnchor="end"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
          >
            {fmtPct(hrAvg)}
          </text>

          <circle
            cx={sx(czCap.lc)}
            cy={yCap}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={sx(czCap.lc)}
            y={capLabelY}
            textAnchor="end"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
          >
            {fmtPct(hrCap)}
          </text>

          <circle
            cx={X1}
            cy={y1M}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={X1}
            y={r2(y1M - 18)}
            textAnchor="end"
            {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
          >
            {fmtPct(hr1M)}
          </text>

          {/* Continuous Bauhaus bead gliding along the live blue curve */}
          <Bead ref={beadRef} />

          {/* RIGHT SPECIFICATION COLUMN: single unified Swiss comparison card (x=1108..1572) */}
          <g>
            <rect
              x="1108"
              y="84"
              width="464"
              height="518"
              fill={colors["--surface-elevated"]}
              stroke={colors["--ink"]}
              strokeWidth="2"
            />
            <rect
              x="1108"
              y="84"
              width="464"
              height="8"
              fill={colors["--b-blue"]}
            />
            <text
              x="1128"
              y="138"
              {...stylex.props(svgText.data, svgMod.bold, svgTone.ink)}
            >
              {liveHeadlineX}
            </text>
            <text
              x="1552"
              y="138"
              textAnchor="end"
              {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
            >
              {liveHeadlineY}
            </text>
            <line
              x1="1128"
              y1="162"
              x2="1552"
              y2="162"
              stroke={colors["--border-strong"]}
              strokeWidth="1.2"
            />

            {/* Column headers */}
            <text
              x="1128"
              y="196"
              {...stylex.props(svgText.eyebrow, svgTone.faint)}
            >
              SKUPINA
            </text>
            <text
              x="1442"
              y="196"
              textAnchor="end"
              {...stylex.props(svgText.eyebrow, svgTone.blue)}
            >
              POHLEDNICE
            </text>
            <text
              x="1552"
              y="196"
              textAnchor="end"
              {...stylex.props(svgText.eyebrow, svgTone.accent)}
            >
              DNES
            </text>
            <line
              x1="1128"
              y1="214"
              x2="1552"
              y2="214"
              stroke={colors["--border"]}
              strokeWidth="1"
            />

            {/* 5 Employee rows */}
            {tableRows.map((row, i) => {
              const ry = 260 + i * 60;
              return (
                <g key={row.label}>
                  {i > 0 && (
                    <line
                      x1="1128"
                      y1={ry - 36}
                      x2="1552"
                      y2={ry - 36}
                      stroke={colors["--border"]}
                      strokeWidth="1"
                    />
                  )}
                  <text x="1128" y={ry} {...stylex.props(svgText.label)}>
                    {row.label}
                  </text>
                  <text
                    x="1442"
                    y={ry}
                    textAnchor="end"
                    {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
                  >
                    {row.hr}
                  </text>
                  <text
                    x="1552"
                    y={ry}
                    textAnchor="end"
                    {...stylex.props(
                      svgText.data,
                      svgMod.strong,
                      svgTone.accent,
                    )}
                  >
                    {row.today}
                  </text>
                </g>
              );
            })}

            <line
              x1="1128"
              y1="526"
              x2="1552"
              y2="526"
              stroke={colors["--border-strong"]}
              strokeWidth="1.2"
            />

            {/* Row 6: company owner */}
            <text
              x="1128"
              y="570"
              {...stylex.props(svgText.label, svgMod.strong, svgTone.ochre)}
            >
              Majitel firmy
            </text>
            <text
              x="1442"
              y="570"
              textAnchor="end"
              {...stylex.props(svgText.data, svgMod.bold, svgTone.blue)}
            >
              {fmtPct(animParams.yRate)}
            </text>
            <text
              x="1552"
              y="570"
              textAnchor="end"
              {...stylex.props(svgText.data, svgMod.bold, svgTone.ochre)}
            >
              32,85 %
            </text>
          </g>
        </svg>
      </DiagramFrame>

      <p {...stylex.props(text.srOnly)} aria-live="polite">
        {active.shortNum} {active.tabLabel} ({active.ariaMeta}): Min. mzda{" "}
        {fmtPct(activeMin)}, Průměrná mzda {fmtPct(activeAvg)}, 1 mil. hrubého{" "}
        {fmtPct(active1M)}, Majitel firmy {fmtPct(active.yRate)} (dnes 32,85 %).
      </p>
      <DiagramNotes descId={descId} description={description} />
    </figure>
  );
};
