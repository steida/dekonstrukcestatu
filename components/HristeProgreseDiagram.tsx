"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, useCallback, useEffect, useRef, useState } from "react";
import {
  createProgressionPlot,
  fmtPct,
  type Proposal,
  r2,
} from "@/lib/progression";
import { Cz } from "./Cz";
import { DiagramNotes } from "./DiagramNotes";
import {
  Bead,
  DiagramRules,
  PercentGrid,
  plotCss,
  PlotWash,
  ZeroFloor,
} from "./ProgressionPlot";
import { useProgressionCurve } from "./useProgressionCurve";
import { selected } from "@/styles/button";
import { figure } from "@/styles/figure";
import { layout } from "@/styles/layout";
import { text } from "@/styles/text";
import { colors, fonts, media, supports } from "@/styles/tokens.stylex";

const NARROW_SLIDER = "@container (inline-size < 21.5rem)";

const styles = stylex.create({
  // Browsers without calc-size() reserve whole rows here instead of `figure.controls` snapping.
  controls: {
    minHeight: {
      default: null,
      [supports.noCalcSize]: {
        "@media (width < 23.4em)": "10rlh",
        "@media (23.4em <= width < 24.7em)": "8rlh",
        "@media (24.7em <= width < 40em)": "7rlh",
        "@media (40em <= width < 49.5em)": "5rlh",
        "@media (width >= 49.5em)": "4rlh",
      },
    },
  },
  sliders: {
    maxWidth: "100%",
    display: "grid",
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "repeat(2, minmax(0, 1fr))",
    },
    gap: { default: "0.35rem", [media.sm]: "0.45rem" },
    marginBottom: { default: "0.35rem", [media.sm]: "0.45rem" },
  },
  slider: {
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
  sliderHead: {
    display: "flex",
    flexDirection: { default: null, [NARROW_SLIDER]: "column" },
    flexWrap: "wrap",
    alignItems: { default: "baseline", [NARROW_SLIDER]: "flex-start" },
    justifyContent: "space-between",
    gap: { default: "0.15rem 0.5rem", [NARROW_SLIDER]: "0.1rem" },
  },
  sliderLabel: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    lineHeight: 1.25,
    color: colors["--ink-muted"],
  },
  sliderValue: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 700,
    lineHeight: 1.25,
    color: colors["--b-blue"],
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  sliderBounds: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "0.5rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1.2,
    color: colors["--ink-faint"],
  },
  presets: {
    maxWidth: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.4rem",
  },
  preset: {
    flex: { default: null, [media.belowSm]: "1 1 auto" },
    padding: { default: "0.32rem 0.28rem", [media.sm]: "0.3rem 0.6rem" },
    borderWidth: "1.5px",
    borderStyle: "solid",
    background: colors["--surface-elevated"],
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1.25,
    textAlign: "center",
    cursor: "pointer",
    transition:
      "border-color 160ms ease, background-color 160ms ease, color 160ms ease",
  },
  presetIdle: {
    borderColor: {
      default: colors["--border-strong"],
      ":active": colors["--b-blue"],
      [media.hover]: {
        ":hover": colors["--ink"],
        ":active": colors["--b-blue"],
      },
    },
    backgroundColor: { default: null, ":active": colors["--b-blue-tint"] },
    color: { default: colors["--ink"], ":active": colors["--b-blue"] },
  },
  presetActive: {
    borderColor: {
      default: colors["--b-blue"],
      [media.forcedColors]: "Highlight",
    },
    background: colors["--surface"],
    color: colors["--b-blue"],
  },
});

export interface HristeProgreseDiagramProps {
  id: string;
  anchorId?: string;
  description: string;
  caption: string;
}

interface Preset {
  key: string;
  label: string;
  xYear: number;
  yRate: number;
}

const PRESETS: readonly Preset[] = [
  { key: "rovna", label: "X = 0 (rovná)", xYear: 0, yRate: 30 },
  { key: "priklad", label: "Příklad z textu", xYear: 200_000, yRate: 50 },
  { key: "vysoke-x", label: "Vysoké X", xYear: 350_000, yRate: 50 },
];

// Plot geometry (viewBox 1600×640, matching all other Bauhaus diagrams)
const INC_MAX = 2_000_000; // 2 mil. Kč / rok

const PLOT = createProgressionPlot({
  y0: 532,
  maxIncome: INC_MAX,
  logShift: 200_000,
  periodsPerYear: 1,
  incomes: [100_000, 200_000, 400_000, 800_000],
});
const { x0: X0, x1: X1, y0: Y0, yTop: Y_TOP, sx, sy, pctOf } = PLOT;

const X_TICKS = [
  { inc: 100_000, label: "100 tis.", key: false },
  { inc: 200_000, label: "200 tis.", key: true },
  { inc: 400_000, label: "400 tis.", key: true },
  { inc: 800_000, label: "800 tis.", key: true },
  { inc: 2_000_000, label: "2 mil.", key: true, end: true },
] as const;

const STORY_POINTS = [
  { inc: 200_000, label: "200 tis. Kč" },
  { inc: 400_000, label: "400 tis. Kč" },
  { inc: 800_000, label: "800 tis. Kč" },
  { inc: 2_000_000, label: "2 mil. Kč" },
] as const;

const MORPH_MS = 550;

function taxCzk(inc: number, xYear: number, yRate: number): number {
  return Math.max(0, ((inc - xYear) * yRate) / 100);
}

function fmtIntSpace(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function fmtTax(czk: number): string {
  const tis = Math.round(czk / 1000);
  if (tis <= 0) return "0";
  return `${fmtIntSpace(tis)} tis.`;
}

function fmtXValue(xYear: number): string {
  if (xYear < 500) return "0 Kč/rok";
  return `${Math.round(xYear / 1000)} tis. Kč/rok`;
}

/** The article's concrete example. */
const INITIAL: Proposal = { xYear: 200_000, yRate: 50 };

export const HristeProgreseDiagram: FC<HristeProgreseDiagramProps> = ({
  id,
  anchorId,
  description,
}) => {
  const descId = `${id}-popis`;
  const rangeXId = `${id}-range-x`;
  const rangeYId = `${id}-range-y`;
  const washId = `${id}-blue-wash`;

  const [targetParams, setTargetParams] = useState(INITIAL);
  const targetParamsRef = useRef(targetParams);
  const {
    proposal: animParams,
    geometry: curveGeometry,
    isMorphing,
    figureRef,
    beadRef,
    jumpTo,
    morphTo,
  } = useProgressionCurve(PLOT, INITIAL, MORPH_MS);

  const rangeXRef = useRef<HTMLInputElement | null>(null);
  const rangeYRef = useRef<HTMLInputElement | null>(null);

  const setTarget = useCallback((next: Proposal) => {
    targetParamsRef.current = next;
    setTargetParams(next);
  }, []);

  // Range thumbs move natively before hydration or across Firefox reload – adopt DOM values on mount
  useEffect(() => {
    const x = Number(rangeXRef.current?.value);
    const y = Number(rangeYRef.current?.value);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const cur = targetParamsRef.current;
    if (x === cur.xYear && y === cur.yRate) return;
    const next = { xYear: x, yRate: y };
    setTarget(next);
    jumpTo(next);
  }, [jumpTo, setTarget]);

  const handleRange = (part: Partial<Proposal>) => {
    const next = { ...targetParamsRef.current, ...part };
    setTarget(next);
    jumpTo(next);
  };

  const applyPreset = ({ xYear, yRate }: Preset) => {
    const next = { xYear, yRate };
    setTarget(next);
    morphTo(next);
  };

  const xPos = sx(animParams.xYear);
  const yAsym = sy(animParams.yRate);
  const zeroSpan = r2(xPos - X0);

  const isFlat = animParams.xYear < 500;
  const roundedY = Math.round(animParams.yRate);
  const roundedX = Math.round(animParams.xYear / 1000);

  const cardHeadline = isFlat
    ? `X = 0 · Y = ${roundedY} % (rovná)`
    : `X = ${roundedX} tis. · Y = ${roundedY} %`;

  const endDropPct = (animParams.yRate * animParams.xYear) / 6_000_000;

  const livePoints = STORY_POINTS.map((pt, idx) => {
    const pct = pctOf(pt.inc, animParams);
    const tax = taxCzk(pt.inc, animParams.xYear, animParams.yRate);
    const px = sx(pt.inc);
    const py = sy(pct);
    const isEnd = idx === STORY_POINTS.length - 1;
    let labelX: number;
    let labelY: number;
    let anchor: "start" | "end";

    if (isEnd) {
      labelX = X1 - 8;
      labelY = r2(Math.min(py + 30 + endDropPct * 3, Y0 - 10));
      anchor = "end";
    } else {
      const aboveY = r2(Math.min(py - 16, Y0 - 26));
      const lineReaches = px - 10 >= xPos - 4;
      const hitsAsym =
        lineReaches &&
        animParams.xYear > 0 &&
        aboveY - 20 < yAsym &&
        yAsym < aboveY + 9;
      if (hitsAsym) {
        if (!isMorphing && py + 33 <= Y0 - 8) {
          // Flip cleanly below-right of the dot (strictly under the rising curve)
          labelX = r2(px + 10);
          labelY = r2(py + 28);
          anchor = "start";
        } else {
          // During preset morph or near Y = 10 %: glide cleanly above yAsym without snapping
          labelX = r2(px - 10);
          labelY = r2(yAsym - 12);
          anchor = "end";
        }
      } else {
        labelX = r2(px - 10);
        labelY = aboveY;
        anchor = "end";
      }
    }
    return { ...pt, pct, tax, px, py, labelX, labelY, anchor };
  });

  // Target values for screen-reader live announcement (1 announcement per change)
  const targetRates = STORY_POINTS.map((pt) => pctOf(pt.inc, targetParams));
  const targetHeadline =
    targetParams.xYear < 500
      ? `X = 0, Y = ${targetParams.yRate} % (rovná)`
      : `X = ${Math.round(targetParams.xYear / 1000)} tis. Kč/rok, Y = ${targetParams.yRate} %`;

  return (
    <figure
      ref={figureRef}
      id={anchorId}
      data-grid="figure"
      {...stylex.props(figure.root)}
      aria-describedby={descId}
    >
      <div
        data-grid="diagram-controls"
        {...stylex.props(layout.narrow, figure.controls, styles.controls)}
      >
        <div {...stylex.props(styles.sliders)}>
          <div data-grid="diagram-slider" {...stylex.props(styles.slider)}>
            <div {...stylex.props(styles.sliderHead)}>
              <label htmlFor={rangeXId} {...stylex.props(styles.sliderLabel)}>
                <Cz>{"Nezdanitelné minimum\u00A0X"}</Cz>
              </label>
              <span {...stylex.props(styles.sliderValue)}>
                {fmtXValue(targetParams.xYear)}
              </span>
            </div>
            <input
              ref={rangeXRef}
              id={rangeXId}
              type="range"
              data-grid="range"
              {...stylex.props(figure.range)}
              min={0}
              max={400_000}
              step={10_000}
              value={targetParams.xYear}
              onChange={(e) => handleRange({ xYear: Number(e.target.value) })}
              aria-valuetext={fmtXValue(targetParams.xYear)}
            />
            <div {...stylex.props(styles.sliderBounds)} aria-hidden="true">
              <span>0 Kč</span>
              <span>400 tis. Kč</span>
            </div>
          </div>

          <div data-grid="diagram-slider" {...stylex.props(styles.slider)}>
            <div {...stylex.props(styles.sliderHead)}>
              <label htmlFor={rangeYId} {...stylex.props(styles.sliderLabel)}>
                Y
              </label>
              <span {...stylex.props(styles.sliderValue)}>
                {targetParams.yRate} %
              </span>
            </div>
            <input
              ref={rangeYRef}
              id={rangeYId}
              type="range"
              data-grid="range"
              {...stylex.props(figure.range)}
              min={10}
              max={60}
              step={1}
              value={targetParams.yRate}
              onChange={(e) => handleRange({ yRate: Number(e.target.value) })}
              aria-valuetext={`${targetParams.yRate} procent`}
            />
            <div {...stylex.props(styles.sliderBounds)} aria-hidden="true">
              <span>10 %</span>
              <span>60 %</span>
            </div>
          </div>
        </div>

        <div
          {...stylex.props(styles.presets)}
          role="group"
          aria-label="Rychlé příklady"
        >
          {PRESETS.map((preset) => {
            const isActive =
              targetParams.xYear === preset.xYear &&
              targetParams.yRate === preset.yRate;
            return (
              <button
                key={preset.key}
                type="button"
                aria-pressed={isActive}
                data-grid="diagram-preset"
                {...stylex.props(
                  styles.preset,
                  isActive
                    ? [selected.ring, selected.underline, styles.presetActive]
                    : styles.presetIdle,
                )}
                onClick={() => applyPreset(preset)}
              >
                <Cz>{preset.label}</Cz>
              </button>
            );
          })}
        </div>
      </div>

      <div data-grid="figure__frame" {...stylex.props(figure.frame)}>
        <svg
          className={`svg-plot svg-hp ${stylex.props(figure.svg).className}`}
          viewBox="0 0 1600 640"
          role="img"
          aria-label="Interaktivní hřiště progrese rovné daně s nezdanitelným minimem X a sazbou Y procent: křivka efektivní sazby podle vzorce Y krát závorka jedna minus X děleno roční příjem pro roční příjmy od nuly do dvou milionů korun"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`${plotCss}
            .svg-hp .hp-legend {
              font-size: 20px;
              font-weight: 600;
              fill: ${colors["--ink-muted"]};
            }
            .svg-hp .hp-legend-primary {
              font-weight: 700;
              fill: ${colors["--b-blue"]};
            }
            .svg-hp .hp-tick-key {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--ink"]};
            }
            .svg-hp .hp-table-income {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
            }
            .svg-hp .hp-table-rate {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 700;
              fill: ${colors["--b-blue"]};
            }
            .svg-hp .hp-table-tax {
              font-family: ${fonts["--font-mono"]};
              font-size: 20px;
              font-weight: 600;
              fill: ${colors["--ink-muted"]};
            }
          `}</style>

          <PlotWash id={washId} />

          {/* Structural Swiss rules */}
          <DiagramRules divider={1086} />

          {/* Header */}
          <text x="28" y="44" className="plot-eyebrow">
            JAK ROVNÁ SAZBA S MINIMEM X VYTVÁŘÍ PROGRESI
          </text>
          <text x="1572" y="44" textAnchor="end" className="plot-tag">
            Y × (1 − X / PŘÍJEM)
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
            <text x="160" y="99" className="hp-legend hp-legend-primary">
              Kolik % z příjmu stát bere
            </text>

            <line
              x1="476"
              y1="93"
              x2="508"
              y2="93"
              stroke={colors["--b-blue"]}
              strokeWidth="2.2"
              strokeDasharray="6 4"
              strokeOpacity="0.75"
            />
            <text x="518" y="99" className="hp-legend">
              Y
            </text>

            <rect
              x="580"
              y="86"
              width="24"
              height="14"
              fill={colors["--b-yellow"]}
              fillOpacity="0.88"
            />
            <text x="614" y="99" className="hp-legend">
              Nezdanitelné minimum X
            </text>
          </g>

          {/* Plot Grid (0 % .. 70 %) */}
          <g>
            <PercentGrid plot={PLOT} />

            <line
              x1={X0}
              y1={Y0}
              x2={X0}
              y2="540"
              stroke={colors["--ink"]}
              strokeWidth="1.5"
            />
            <text x={X0} y="566" textAnchor="middle" className="plot-tick">
              0
            </text>

            {X_TICKS.map((tk) => {
              const x = sx(tk.inc);
              const isEnd = "end" in tk && tk.end;
              const anchor = isEnd ? "end" : "middle";
              return (
                <g key={tk.label}>
                  <line
                    x1={x}
                    y1={Y0}
                    x2={x}
                    y2="540"
                    stroke={colors["--ink"]}
                    strokeWidth="1.5"
                  />
                  <text
                    x={x}
                    y="566"
                    textAnchor={anchor}
                    className={tk.key ? "hp-tick-key" : "plot-tick"}
                  >
                    {tk.label}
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
              y="330"
              textAnchor="middle"
              transform="rotate(-90 30 330)"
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
              ROČNÍ PŘÍJEM (KČ)
            </text>
          </g>

          {/* Yellow zero-tax floor highlight (0..X) */}
          <ZeroFloor plot={PLOT} width={zeroSpan} />

          {/* Dashed horizontal marginal rate line Y (starts where Y applies: xPos) */}
          <line
            x1={xPos}
            y1={yAsym}
            x2={X1}
            y2={yAsym}
            stroke={colors["--b-blue"]}
            strokeWidth="1.8"
            strokeDasharray="6 5"
            strokeOpacity="0.65"
          />
          <text
            x={X1}
            y={r2(yAsym - 19)}
            textAnchor="end"
            className="plot-val plot-halo"
          >
            Y = {roundedY} %
          </text>

          {/* Area wash under curve */}
          <path d={curveGeometry.area} fill={`url(#${washId})`} />

          {/* Smooth Bauhaus blue curve */}
          <path
            d={curveGeometry.line}
            fill="none"
            stroke={colors["--b-blue"]}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* 4 Live story landmark dots & percentages */}
          {livePoints.map((pt) => (
            <g key={pt.label}>
              <circle
                cx={pt.px}
                cy={pt.py}
                r="6"
                fill={colors["--b-blue"]}
                stroke={colors["--surface-elevated"]}
                strokeWidth="2"
              />
              <text
                x={pt.labelX}
                y={pt.labelY}
                textAnchor={pt.anchor}
                className="plot-val plot-halo"
              >
                {fmtPct(pt.pct)}
              </text>
            </g>
          ))}

          {/* Continuous Bauhaus bead gliding along the live blue curve */}
          <Bead ref={beadRef} />

          {/* RIGHT SPECIFICATION COLUMN: single unified Swiss card (x=1108..1572) */}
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
              {cardHeadline}
            </text>
            <line
              x1="1128"
              y1="164"
              x2="1552"
              y2="164"
              stroke={colors["--border-strong"]}
              strokeWidth="1.2"
            />

            {/* Column headers (IBM Plex Sans bold, 18 px) */}
            <text x="1128" y="200" className="plot-table-head">
              PŘÍJEM
            </text>
            <text
              x="1372"
              y="200"
              textAnchor="end"
              className="plot-table-head plot-table-head-blue"
            >
              STÁT BERE
            </text>
            <text x="1552" y="200" textAnchor="end" className="plot-table-head">
              KČ / ROK
            </text>
            <line
              x1="1128"
              y1="224"
              x2="1552"
              y2="224"
              stroke={colors["--border"]}
              strokeWidth="1"
            />

            {/* 4 live story rows */}
            {livePoints.map((pt, i) => {
              const ry = 288 + i * 86;
              return (
                <g key={pt.label}>
                  {i > 0 && (
                    <line
                      x1="1128"
                      y1={ry - 50}
                      x2="1552"
                      y2={ry - 50}
                      stroke={colors["--border"]}
                      strokeWidth="1"
                    />
                  )}
                  <text x="1128" y={ry} className="hp-table-income">
                    {pt.label}
                  </text>
                  <text
                    x="1372"
                    y={ry}
                    textAnchor="end"
                    className="hp-table-rate"
                  >
                    {fmtPct(pt.pct)}
                  </text>
                  <text
                    x="1552"
                    y={ry}
                    textAnchor="end"
                    className="hp-table-tax"
                  >
                    {fmtTax(pt.tax)}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <p {...stylex.props(text.srOnly)} aria-live="polite">
        {targetHeadline}: 200 tis. {fmtPct(targetRates[0])}, 400 tis.{" "}
        {fmtPct(targetRates[1])}, 800 tis. {fmtPct(targetRates[2])}, 2 mil.{" "}
        {fmtPct(targetRates[3])}.
      </p>
      <DiagramNotes descId={descId} description={description} />
    </figure>
  );
};
