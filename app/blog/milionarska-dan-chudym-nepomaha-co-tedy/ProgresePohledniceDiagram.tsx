"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, useMemo, useState } from "react";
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
import {
  Bead,
  PercentGrid,
  plotCss,
  PlotWash,
  ZeroFloor,
} from "./ProgressionPlot";
import { useProgressionCurve } from "./useProgressionCurve";
import { figure } from "@/styles/figure";
import { text } from "@/styles/text";
import { colors, fonts } from "@/styles/tokens.stylex";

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

// Plot geometry (viewBox 1600×640, matching Graf 1 & 2 Bauhaus broadsheet)
// Monthly labor cost at the marked gross wages of 2026
const LC_MIN = 29_971.2;
const LC_AVG = 65_517.8;
const LC_THRESH_23 = 196_553.5;
const LC_CAP_SP = 262_071.4;
const LC_MAX = 1_138_575.3; // 1 mil. CZK gross

const PLOT = createProgressionPlot({
  y0: 510,
  maxIncome: LC_MAX,
  logShift: 50_000,
  periodsPerYear: 12,
  incomes: [LC_MIN, LC_AVG, LC_THRESH_23, LC_CAP_SP, 593_575.3],
});
const { x0: X0, x1: X1, y0: Y0, yTop: Y_TOP, sx, sy, pctOf } = PLOT;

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

function buildCzPath(): string {
  const grossSamples = new Set<number>([
    0,
    17_133.33,
    22_400,
    AVG_2026,
    THRESH_23,
    CAP_SP,
    500_000,
    1_000_000,
  ]);
  for (let i = 1; i <= 110; i++) {
    const t = i / 110;
    grossSamples.add(Math.exp(t * Math.log(1_000_001)) - 1);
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

function flipOpacity(drop: number): number {
  return r2(Math.min(1, Math.max(0, (Math.abs(2 * drop - 1) - 0.25) / 0.55)));
}

const LANDMARKS = [
  {
    lc: LC_MIN,
    tick: "30 tis.",
    sub: "min. mzda",
    anchor: "middle" as const,
  },
  { lc: LC_AVG, tick: "65,5 tis.", sub: "průměr", anchor: "middle" as const },
  {
    lc: LC_THRESH_23,
    tick: "197 tis.",
    sub: "práh 23 %",
    anchor: "end" as const,
  },
  {
    lc: LC_CAP_SP,
    tick: "262 tis.",
    sub: "strop SP",
    anchor: "middle" as const,
    accent: true,
  },
  {
    lc: LC_MAX,
    tick: "1 139 tis.",
    sub: "1 mil. hrub.",
    anchor: "end" as const,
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
  const washId = `${id}-blue-wash`;

  const [activeIndex, setActiveIndex] = useState(INITIAL_INDEX);
  const {
    proposal: animParams,
    geometry: hrGeometry,
    figureRef,
    beadRef,
    morphTo,
  } = useProgressionCurve(PLOT, SCENARIOS[INITIAL_INDEX], MORPH_MS);

  const czLine = useMemo(() => buildCzPath(), []);

  const selectScenario = (index: number) => {
    setActiveIndex(index);
    const { xYear, yRate } = SCENARIOS[index];
    morphTo({ xYear, yRate });
  };

  const active = SCENARIOS[activeIndex];
  const xMonth = animParams.xYear / 12;
  const xPos = sx(xMonth);
  const yAsym = sy(animParams.yRate);
  const ySro = sy(SRO_PCT);

  const liveHeadlineX =
    animParams.xYear < 500
      ? "X = 0 Kč/rok (rovná)"
      : `X = ${Math.round(animParams.xYear / 1000)} tis. Kč/rok`;
  const liveHeadlineY = `Y = ${fmtPct(animParams.yRate)}`;

  const hr0 = pctOf(0, animParams);
  const hrMin = pctOf(LC_MIN, animParams);
  const hrAvg = pctOf(LC_AVG, animParams);
  const hrCap = pctOf(LC_CAP_SP, animParams);
  const hr1M = pctOf(LC_MAX, animParams);

  // Target scenario values for screen-reader live announcement (1 announcement per switch)
  const activeMin = pctOf(LC_MIN, active);
  const activeAvg = pctOf(LC_AVG, active);
  const active1M = pctOf(LC_MAX, active);

  const yMin = sy(hrMin);
  const yAvg = sy(hrAvg);
  const yCap = sy(hrCap);
  const y1M = sy(hr1M);

  const cz0Pct = (45.4 / 133.8) * 100;
  const czAvg = czWedgeFromGross(AVG_2026);
  const czCap = czWedgeFromGross(CAP_SP);
  const cz1M = czWedgeFromGross(1_000_000);

  // Smoothly place Blue Min label centered above dot in Žádná & Jako dnes (yMin <= 311), below-right in Velká (yMin ~412)
  const minDropT = Math.max(0, Math.min(1, (yMin - 318) / 22));
  const minDrop = minDropT * minDropT * (3 - 2 * minDropT);
  const minLabelX = r2(sx(LC_MIN) + 48 * minDrop);
  const minLabelY = r2(yMin - 16 + 44 * minDrop);
  const minLabelOpacity = flipOpacity(minDrop);

  // Keep Blue Avg label cleanly above-left of the rising blue curve in Velká (centered in Žádná & Jako dnes)
  const avgLabelX = r2(sx(LC_AVG) - 14 * minDrop);
  const avgLabelY = r2(Math.min(yAvg, sy(czAvg.pct)) - 18 - 4 * minDrop);

  // Smoothly place Blue Cap label centered above dot in Velká (yCap ~213), cleanly right of the red peak line in Žádná & Jako dnes (yCap >= 264)
  const capDropT = Math.max(0, Math.min(1, (yCap - 249) / 11));
  const capDrop = capDropT * capDropT * (3 - 2 * capDropT);
  const capLabelX = r2(sx(LC_CAP_SP) + 52 * capDrop);
  const capLabelY = r2(yCap - 16 + 44 * capDrop);
  const capLabelOpacity = flipOpacity(capDrop);

  // Fade out 1M blue label only at X = 0 (where MEZNÍ SAZBA Y = 42,2 % already sits right above the dot)
  const hr1MOpacity = r2(Math.max(0, Math.min(1, animParams.xYear / 25_000)));
  const zeroSpan = r2(xPos - X0);

  const tableRows = [
    { label: "Od 1. koruny", hr: fmtPct(hr0), today: "33,9 %" },
    { label: "Min. mzda", hr: fmtPct(hrMin), today: "36,6 %" },
    { label: "Průměrná mzda", hr: fmtPct(hrAvg), today: "41,2 %" },
    { label: "Strop sociálních odvodů", hr: fmtPct(hrCap), today: "45,7 %" },
    { label: "1 mil. hrubého", hr: fmtPct(hr1M), today: "36,3 %" },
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

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={getDiagramTabId(id, active)}
        data-grid="figure__frame"
        {...stylex.props(figure.frame)}
      >
        <svg
          className={`svg-plot svg-p1 ${stylex.props(figure.svg).className}`}
          viewBox="0 0 1600 640"
          role="img"
          aria-label="Dvě pohlednice (X, Y procent) oproti dnešnímu Česku při stejném celkovém výběru přímých daní a odvodů bez DPH v roce 2026"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`${plotCss}
            .svg-p1 .p1-legend {
              font-size: 20px;
              font-weight: 700;
            }
            .svg-p1 .p1-legend-blue {
              fill: ${colors["--b-blue"]};
            }
            .svg-p1 .p1-legend-red {
              fill: ${colors["--accent"]};
            }
            .svg-p1 .p1-legend-ochre {
              fill: ${colors["--b-ochre-ink"]};
            }
            .svg-p1 .p1-tick-accent {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--accent"]};
            }
            .svg-p1 .p1-tick-sub {
              font-size: 18px;
              fill: ${colors["--ink-faint"]};
            }
            .svg-p1 .p1-red-val {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--accent"]};
            }
            .svg-p1 .p1-sro-val {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--b-ochre-ink"]};
            }
            .svg-p1 .p1-card-title-y {
              fill: ${colors["--b-blue"]};
            }
            .svg-p1 .p1-table-head-red {
              fill: ${colors["--accent"]};
            }
            .svg-p1 .p1-table-label {
              font-size: 20px;
              fill: ${colors["--ink"]};
            }
            .svg-p1 .p1-table-sro-label {
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--b-ochre-ink"]};
            }
            .svg-p1 .p1-table-rate {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--b-blue"]};
            }
            .svg-p1 .p1-table-today {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 600;
              fill: ${colors["--accent"]};
            }
            .svg-p1 .p1-table-sro-today {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--b-ochre-ink"]};
            }
          `}</style>

          <PlotWash id={washId} />

          {/* Structural Swiss rules */}
          <DiagramRules divider={1086} />

          {/* Header */}
          <text x="28" y="44" className="plot-eyebrow">
            DVĚ POHLEDNICE (X, Y %) VS. DNEŠNÍ ČESKO
          </text>
          <text x="1572" y="44" textAnchor="end" className="plot-tag">
            STEJNÝ VÝBĚR JAKO DNES · BEZ DPH · 2026
          </text>

          {/* Chart Legend strip (IBM Plex Sans, 20 px) */}
          <g>
            <line
              x1="118"
              y1="93"
              x2="150"
              y2="93"
              stroke={colors["--b-blue"]}
              strokeWidth="4.5"
            />
            <text x="160" y="99" className="p1-legend p1-legend-blue">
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
            <text x="386" y="99" className="p1-legend p1-legend-red">
              Bezdětný zaměstnanec dnes
            </text>

            <line
              x1="686"
              y1="93"
              x2="718"
              y2="93"
              stroke={colors["--b-ochre"]}
              strokeWidth="2.8"
              strokeDasharray="7 4"
            />
            <text x="728" y="99" className="p1-legend p1-legend-ochre">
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
            <text x={X0} y="542" textAnchor="middle" className="plot-tick">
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
                    x={x}
                    y="542"
                    textAnchor={lm.anchor}
                    className={isAccent ? "p1-tick-accent" : "plot-tick"}
                  >
                    {lm.tick}
                  </text>
                  <text
                    x={x}
                    y="570"
                    textAnchor={lm.anchor}
                    className="p1-tick-sub"
                  >
                    {lm.sub}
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
              className="plot-axis-label"
            >
              STÁT BERE Z PŘÍJMU (%)
            </text>
            <text
              x="587"
              y="606"
              textAnchor="middle"
              className="plot-axis-label"
            >
              MĚSÍČNÍ CENA PRÁCE / ZISK (KČ)
            </text>
          </g>

          {/* Yellow zero-tax floor highlight (0..X) */}
          <ZeroFloor plot={PLOT} width={zeroSpan} />

          {/* Asymptote marginal rate label Y */}
          <text
            x={X1}
            y={r2(yAsym - 16)}
            textAnchor="end"
            className="plot-val plot-halo"
          >
            Y = {fmtPct(animParams.yRate)}
          </text>

          {/* Area wash under Two Postcards hyperbola */}
          <path d={hrGeometry.area} fill={`url(#${washId})`} />

          {/* Reference benchmark: s. r. o. owner today (32.85 %) */}
          <line
            x1={X0}
            y1={ySro}
            x2={X1}
            y2={ySro}
            stroke={colors["--b-ochre"]}
            strokeWidth="2.6"
            strokeDasharray="8 5"
            strokeOpacity="0.92"
          />
          <text
            x={X1 - 8}
            y={r2(ySro + 26)}
            textAnchor="end"
            className="p1-sro-val plot-halo"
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
            d={hrGeometry.line}
            fill="none"
            stroke={colors["--b-blue"]}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Czech 2026 reference callouts (single-line, zero redundant sublines) */}
          <path
            d={`M ${X0},${sy(cz0Pct).toFixed(1)} L ${X0 + 6},${sy(cz0Pct).toFixed(1)} L ${X0 + 6},362 L 126,362`}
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
            x="126"
            y="344"
            width="92"
            height="36"
            fill={colors["--surface-elevated"]}
            stroke={colors["--accent"]}
            strokeWidth="1.6"
          />
          <text x="172" y="369" textAnchor="middle" className="p1-red-val">
            33,9 %
          </text>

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
          <text x="660" y="430" textAnchor="middle" className="p1-red-val">
            VRCHOL 45,7 %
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
          <text x="955" y="430" textAnchor="middle" className="p1-red-val">
            PÁD NA 36,3 %
          </text>

          {/* HR Landmark Dots & Live Percentages */}
          <circle
            cx={sx(LC_MIN)}
            cy={yMin}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={minLabelX}
            y={minLabelY}
            textAnchor="middle"
            className="plot-val plot-halo"
            opacity={minLabelOpacity}
          >
            {fmtPct(hrMin)}
          </text>

          <circle
            cx={sx(LC_AVG)}
            cy={yAvg}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={avgLabelX}
            y={avgLabelY}
            textAnchor="middle"
            className="plot-val plot-halo"
          >
            {fmtPct(hrAvg)}
          </text>

          <circle
            cx={sx(LC_CAP_SP)}
            cy={yCap}
            r="6"
            fill={colors["--b-blue"]}
            stroke={colors["--surface-elevated"]}
            strokeWidth="2"
          />
          <text
            x={capLabelX}
            y={capLabelY}
            textAnchor="middle"
            className="plot-val plot-halo"
            opacity={capLabelOpacity}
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
          {hr1MOpacity > 0 && (
            <text
              x={X1 - 8}
              y={r2(y1M + 28)}
              textAnchor="end"
              className="plot-val plot-halo"
              opacity={hr1MOpacity}
            >
              {fmtPct(hr1M)}
            </text>
          )}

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
            <text x="1128" y="138" className="plot-card-title">
              {liveHeadlineX}
            </text>
            <text
              x="1552"
              y="138"
              textAnchor="end"
              className="plot-card-title p1-card-title-y"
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

            {/* Column headers (IBM Plex Sans bold, 18 px) */}
            <text x="1128" y="196" className="plot-table-head">
              SKUPINA
            </text>
            <text
              x="1442"
              y="196"
              textAnchor="end"
              className="plot-table-head plot-table-head-blue"
            >
              POHLEDNICE
            </text>
            <text
              x="1552"
              y="196"
              textAnchor="end"
              className="plot-table-head p1-table-head-red"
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

            {/* 5 Employee rows (all 3 columns uniformly 20 px) */}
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
                  <text x="1128" y={ry} className="p1-table-label">
                    {row.label}
                  </text>
                  <text
                    x="1442"
                    y={ry}
                    textAnchor="end"
                    className="p1-table-rate"
                  >
                    {row.hr}
                  </text>
                  <text
                    x="1552"
                    y={ry}
                    textAnchor="end"
                    className="p1-table-today"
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

            {/* Row 6: company owner (all 3 columns uniformly 20 px) */}
            <text x="1128" y="570" className="p1-table-sro-label">
              Majitel firmy
            </text>
            <text x="1442" y="570" textAnchor="end" className="p1-table-rate">
              {fmtPct(animParams.yRate)}
            </text>
            <text
              x="1552"
              y="570"
              textAnchor="end"
              className="p1-table-sro-today"
            >
              32,85 %
            </text>
          </g>
        </svg>
      </div>

      <p {...stylex.props(text.srOnly)} aria-live="polite">
        {active.shortNum} {active.tabLabel} ({active.ariaMeta}): Min. mzda{" "}
        {fmtPct(activeMin)}, Průměrná mzda {fmtPct(activeAvg)}, 1 mil. hrubého{" "}
        {fmtPct(active1M)}, Majitel firmy {fmtPct(active.yRate)} (dnes 32,85 %).
      </p>
      <DiagramNotes descId={descId} description={description} />
    </figure>
  );
};
