"use client";

import {
  type ChangeEvent,
  type FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Cz } from "./Cz";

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
const X0 = 118.0;
const X1 = 1056.0;
const Y0 = 532.0;
const Y_TOP = 128.0; // 70 %
const Y_MAX_PCT = 70.0;
const INC_MAX = 2_000_000.0; // 2 mil. Kč / rok
const LOG_SHIFT = 200_000.0;
const LOG_DENOM = Math.log(1 + INC_MAX / LOG_SHIFT);

const Y_GRID_TICKS = [0, 10, 20, 30, 40, 50, 60, 70] as const;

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

function r2(v: number): number {
  return Math.round(v * 100) / 100;
}

function sx(inc: number): number {
  return r2(X0 + ((X1 - X0) * Math.log(1 + inc / LOG_SHIFT)) / LOG_DENOM);
}

function sy(pct: number): number {
  return r2(Y0 - (pct / Y_MAX_PCT) * (Y0 - Y_TOP));
}

function effPct(inc: number, xYear: number, yRate: number): number {
  if (xYear <= 0) return yRate;
  if (inc <= xYear) return 0;
  return yRate * (1 - xYear / inc);
}

function taxCzk(inc: number, xYear: number, yRate: number): number {
  return Math.max(0, ((inc - xYear) * yRate) / 100);
}

function buildCurvePath(xYear: number, yRate: number): {
  line: string;
  area: string;
} {
  const samples = new Set<number>([
    0,
    100_000,
    200_000,
    400_000,
    800_000,
    INC_MAX,
  ]);
  if (xYear > 0) {
    samples.add(xYear);
    for (let k = 1; k <= 16; k++) {
      const v = xYear * (1 + (k / 16) * 1.4);
      if (v <= INC_MAX) samples.add(v);
    }
  }
  for (let i = 1; i <= 96; i++) {
    const t = i / 96;
    const inc = LOG_SHIFT * (Math.exp(t * LOG_DENOM) - 1);
    samples.add(inc);
  }
  const sorted = Array.from(samples).sort((a, b) => a - b);
  const pts = sorted.map((inc) => ({
    x: sx(inc),
    y: sy(effPct(inc, xYear, yRate)),
  }));
  const line = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L ${X1.toFixed(1)},${Y0.toFixed(1)} L ${X0.toFixed(1)},${Y0.toFixed(1)} Z`;
  return { line, area };
}

function fmtPct(v: number): string {
  const tenths = Math.round(Number((v * 10).toFixed(8)));
  return `${(tenths / 10).toFixed(1).replace(".", ",")} %`;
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

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const HristeProgreseDiagram: FC<HristeProgreseDiagramProps> = ({
  id,
  anchorId,
  description,
}) => {
  const descId = `${id}-popis`;
  const rangeXId = `${id}-range-x`;
  const rangeYId = `${id}-range-y`;
  const washId = `${id}-blue-wash`;

  // Default to the article's concrete example: X = 200 000 Kč/rok, Y = 50 %
  const [targetParams, setTargetParams] = useState<{
    xYear: number;
    yRate: number;
  }>({ xYear: 200_000, yRate: 50 });
  const [animParams, setAnimParams] = useState<{
    xYear: number;
    yRate: number;
  }>({ xYear: 200_000, yRate: 50 });
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [isMorphing, setIsMorphing] = useState<boolean>(false);

  const figureRef = useRef<HTMLElement | null>(null);
  const beadRef = useRef<SVGGElement | null>(null);
  const rangeXRef = useRef<HTMLInputElement | null>(null);
  const rangeYRef = useRef<HTMLInputElement | null>(null);
  const targetParamsRef = useRef(targetParams);
  targetParamsRef.current = targetParams;
  const currentParamsRef = useRef(animParams);
  currentParamsRef.current = animParams;
  const rafRef = useRef<number | null>(null);

  const curveGeometry = useMemo(
    () => buildCurvePath(animParams.xYear, animParams.yRate),
    [animParams.xYear, animParams.yRate],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Range thumbs move natively before hydration or across Firefox reload – adopt DOM values on mount
  useEffect(() => {
    const x = Number(rangeXRef.current?.value);
    const y = Number(rangeYRef.current?.value);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const cur = targetParamsRef.current;
    if (x === cur.xYear && y === cur.yRate) return;
    const next = { xYear: x, yRate: y };
    targetParamsRef.current = next;
    currentParamsRef.current = next;
    setTargetParams(next);
    setAnimParams(next);
  }, []);

  // Continuous Bauhaus bead gliding smoothly along the live curve (paused off-screen)
  useEffect(() => {
    const el = beadRef.current;
    if (reducedMotion) {
      if (el) el.style.opacity = "0";
      return;
    }
    let rafId: number | null = null;
    let inView = true;
    const BEAD_PERIOD_MS = 7500;
    const startTs = performance.now();

    const tick = (now: number) => {
      if (!inView) {
        rafId = null;
        return;
      }
      const node = beadRef.current;
      if (node) {
        const t = ((now - startTs) % BEAD_PERIOD_MS) / BEAD_PERIOD_MS;
        const { xYear, yRate } = currentParamsRef.current;
        const inc = LOG_SHIFT * (Math.exp(t * LOG_DENOM) - 1);
        const x = X0 + t * (X1 - X0);
        const y = Y0 - (effPct(inc, xYear, yRate) / Y_MAX_PCT) * (Y0 - Y_TOP);
        const fade = t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1;
        node.setAttribute(
          "transform",
          `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
        );
        node.style.opacity = fade.toFixed(3);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && inView) rafId = requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    let io: IntersectionObserver | null = null;
    if (
      typeof IntersectionObserver !== "undefined" &&
      figureRef.current !== null
    ) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) startLoop();
          else stopLoop();
        },
        { rootMargin: "80px" },
      );
      io.observe(figureRef.current);
    }

    startLoop();
    return () => {
      io?.disconnect();
      stopLoop();
    };
  }, [reducedMotion]);

  const stopMorph = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setIsMorphing(false);
    }
  }, []);

  const handleRangeX = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      stopMorph();
      const next = {
        xYear: Number(e.target.value),
        yRate: targetParamsRef.current.yRate,
      };
      targetParamsRef.current = next;
      currentParamsRef.current = next;
      setTargetParams(next);
      setAnimParams(next);
    },
    [stopMorph],
  );

  const handleRangeY = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      stopMorph();
      const next = {
        xYear: targetParamsRef.current.xYear,
        yRate: Number(e.target.value),
      };
      targetParamsRef.current = next;
      currentParamsRef.current = next;
      setTargetParams(next);
      setAnimParams(next);
    },
    [stopMorph],
  );

  const applyPreset = useCallback(
    (preset: Preset) => {
      stopMorph();
      const nextTarget = { xYear: preset.xYear, yRate: preset.yRate };
      targetParamsRef.current = nextTarget;
      setTargetParams(nextTarget);

      const start = { ...currentParamsRef.current };
      if (
        reducedMotion ||
        (Math.abs(start.xYear - preset.xYear) < 1 &&
          Math.abs(start.yRate - preset.yRate) < 0.001)
      ) {
        currentParamsRef.current = nextTarget;
        setAnimParams(nextTarget);
        return;
      }

      setIsMorphing(true);
      const t0 = performance.now();
      const step = (now: number) => {
        const raw = Math.min(1, (now - t0) / MORPH_MS);
        const e = easeInOutCubic(raw);
        const nextFrame =
          raw < 1
            ? {
                xYear: start.xYear + (preset.xYear - start.xYear) * e,
                yRate: start.yRate + (preset.yRate - start.yRate) * e,
              }
            : nextTarget;
        currentParamsRef.current = nextFrame;
        setAnimParams(nextFrame);
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setIsMorphing(false);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [reducedMotion, stopMorph],
  );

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
    const pct = effPct(pt.inc, animParams.xYear, animParams.yRate);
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
  const targetRates = STORY_POINTS.map((pt) =>
    effPct(pt.inc, targetParams.xYear, targetParams.yRate),
  );
  const targetHeadline =
    targetParams.xYear < 500
      ? `X = 0, Y = ${targetParams.yRate} % (rovná)`
      : `X = ${Math.round(targetParams.xYear / 1000)} tis. Kč/rok, Y = ${targetParams.yRate} %`;

  return (
    <figure
      ref={figureRef}
      id={anchorId}
      className="ds-figure"
      aria-describedby={descId}
    >
      <div className="ds-diagram-controls ds-narrow">
        <div className="ds-diagram-sliders">
          <div className="ds-diagram-slider">
            <div className="ds-diagram-slider__head">
              <label htmlFor={rangeXId} className="ds-diagram-slider__label">
                <Cz>{"Nezdanitelné minimum\u00A0X"}</Cz>
              </label>
              <span className="ds-diagram-slider__value">
                {fmtXValue(targetParams.xYear)}
              </span>
            </div>
            <input
              ref={rangeXRef}
              id={rangeXId}
              type="range"
              className="ds-range"
              min={0}
              max={400_000}
              step={10_000}
              value={targetParams.xYear}
              onChange={handleRangeX}
              aria-valuetext={fmtXValue(targetParams.xYear)}
            />
            <div className="ds-diagram-slider__bounds" aria-hidden="true">
              <span>0 Kč</span>
              <span>400 tis. Kč</span>
            </div>
          </div>

          <div className="ds-diagram-slider">
            <div className="ds-diagram-slider__head">
              <label htmlFor={rangeYId} className="ds-diagram-slider__label">
                Y
              </label>
              <span className="ds-diagram-slider__value">
                {targetParams.yRate} %
              </span>
            </div>
            <input
              ref={rangeYRef}
              id={rangeYId}
              type="range"
              className="ds-range"
              min={10}
              max={60}
              step={1}
              value={targetParams.yRate}
              onChange={handleRangeY}
              aria-valuetext={`${targetParams.yRate} procent`}
            />
            <div className="ds-diagram-slider__bounds" aria-hidden="true">
              <span>10 %</span>
              <span>60 %</span>
            </div>
          </div>
        </div>

        <div
          className="ds-diagram-presets"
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
                className={
                  isActive
                    ? "ds-diagram-preset ds-diagram-preset--active"
                    : "ds-diagram-preset"
                }
                onClick={() => applyPreset(preset)}
              >
                <Cz>{preset.label}</Cz>
              </button>
            );
          })}
        </div>
      </div>

      <div className="ds-figure__frame">
        <svg
          className="svg-hp"
          viewBox="0 0 1600 640"
          role="img"
          aria-label="Interaktivní hřiště progrese rovné daně s nezdanitelným minimem X a sazbou Y procent: křivka efektivní sazby podle vzorce Y krát závorka jedna minus X děleno roční příjem pro roční příjmy od nuly do dvou milionů korun"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`
            .svg-hp {
              font-family: var(--font-sans);
              color: var(--ink);
            }
            .svg-hp text {
              font-family: var(--font-sans);
              fill: var(--ink);
            }
            .svg-hp .hp-eyebrow {
              font-family: var(--font-mono);
              font-size: 23px;
              font-weight: 600;
              letter-spacing: 0.05em;
              fill: var(--b-blue);
            }
            .svg-hp .hp-tag {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 500;
              letter-spacing: 0.04em;
              fill: var(--ink-muted);
            }
            .svg-hp .hp-legend {
              font-size: 20px;
              font-weight: 600;
              fill: var(--ink-muted);
            }
            .svg-hp .hp-legend-primary {
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-hp .hp-tick {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 500;
              fill: var(--ink-muted);
            }
            .svg-hp .hp-tick-key {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--ink);
            }
            .svg-hp .hp-axis-label {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 600;
              fill: var(--ink-muted);
            }
            .svg-hp .hp-plot-val {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-hp .hp-card-title {
              font-family: var(--font-mono);
              font-size: 23px;
              font-weight: 700;
            }
            .svg-hp .hp-table-head {
              font-size: 18px;
              font-weight: 700;
              letter-spacing: 0.04em;
              fill: var(--ink-faint);
            }
            .svg-hp .hp-table-head-rate {
              fill: var(--b-blue);
            }
            .svg-hp .hp-table-income {
              font-family: var(--font-mono);
              font-size: 20px;
            }
            .svg-hp .hp-table-rate {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-hp .hp-table-tax {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 600;
              fill: var(--ink-muted);
            }
            .svg-hp .hp-halo {
              paint-order: stroke;
              stroke: var(--bg);
              stroke-width: 5px;
              stroke-opacity: 0.88;
              stroke-linejoin: round;
            }
            .svg-hp .hp-anim-dot {
              pointer-events: none;
              opacity: 0;
            }
            @media print, (prefers-reduced-motion: reduce) {
              .svg-hp .hp-anim-dot {
                display: none;
              }
            }
          `}</style>

          <defs>
            <linearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--b-blue)" stopOpacity="0.16" />
              <stop
                offset="100%"
                stopColor="var(--b-blue)"
                stopOpacity="0.02"
              />
            </linearGradient>
          </defs>

          {/* Structural Swiss rules */}
          <line
            x1="28"
            y1="64"
            x2="1572"
            y2="64"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          <line
            x1="28"
            y1="622"
            x2="1572"
            y2="622"
            stroke="var(--border)"
            strokeWidth="1.5"
          />
          <line
            x1="1086"
            y1="64"
            x2="1086"
            y2="622"
            stroke="var(--border)"
            strokeWidth="1.2"
          />

          {/* Header */}
          <text x="28" y="44" className="hp-eyebrow">
            JAK ROVNÁ SAZBA S MINIMEM X VYTVÁŘÍ PROGRESI
          </text>
          <text x="1572" y="44" textAnchor="end" className="hp-tag">
            Y × (1 − X / PŘÍJEM)
          </text>

          {/* Chart Legend strip (IBM Plex Sans, 20 px) */}
          <g>
            <line
              x1="118"
              y1="93"
              x2="150"
              y2="93"
              stroke="var(--b-blue)"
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
              stroke="var(--b-blue)"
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
              fill="var(--b-yellow)"
              fillOpacity="0.88"
            />
            <text x="614" y="99" className="hp-legend">
              Nezdanitelné minimum X
            </text>
          </g>

          {/* Plot Grid (0 % .. 70 %) */}
          <g>
            {Y_GRID_TICKS.map((pct) => {
              const y = sy(pct);
              return (
                <g key={pct}>
                  <line
                    x1={X0}
                    y1={y}
                    x2="1060"
                    y2={y}
                    stroke={pct === 0 ? "var(--ink)" : "var(--border)"}
                    strokeWidth={pct === 0 ? 2 : 1}
                  />
                  <text
                    x="104"
                    y={y + 7}
                    textAnchor="end"
                    className="hp-tick"
                  >
                    {pct} %
                  </text>
                </g>
              );
            })}

            <line
              x1={X0}
              y1={Y0}
              x2={X0}
              y2="540"
              stroke="var(--ink)"
              strokeWidth="1.5"
            />
            <text x={X0} y="566" textAnchor="middle" className="hp-tick">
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
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x}
                    y="566"
                    textAnchor={anchor}
                    className={tk.key ? "hp-tick-key" : "hp-tick"}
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
              stroke="var(--ink)"
              strokeWidth="2"
            />
            <text
              x="30"
              y="330"
              textAnchor="middle"
              transform="rotate(-90 30 330)"
              className="hp-axis-label"
            >
              STÁT BERE Z PŘÍJMU (%)
            </text>
            <text
              x="587"
              y="606"
              textAnchor="middle"
              className="hp-axis-label"
            >
              ROČNÍ PŘÍJEM (KČ)
            </text>
          </g>

          {/* Yellow zero-tax floor highlight (0..X) */}
          {zeroSpan > 2 && (
            <rect
              x={X0}
              y={Y0 - 14}
              width={zeroSpan}
              height="14"
              fill="var(--b-yellow)"
              fillOpacity="0.88"
            />
          )}

          {/* Dashed horizontal marginal rate line Y (starts where Y applies: xPos) */}
          <line
            x1={xPos}
            y1={yAsym}
            x2={X1}
            y2={yAsym}
            stroke="var(--b-blue)"
            strokeWidth="1.8"
            strokeDasharray="6 5"
            strokeOpacity="0.65"
          />
          <text
            x={X1}
            y={r2(yAsym - 19)}
            textAnchor="end"
            className="hp-plot-val hp-halo"
          >
            Y = {roundedY} %
          </text>

          {/* Area wash under curve */}
          <path d={curveGeometry.area} fill={`url(#${washId})`} />

          {/* Smooth Bauhaus blue curve */}
          <path
            d={curveGeometry.line}
            fill="none"
            stroke="var(--b-blue)"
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
                fill="var(--b-blue)"
                stroke="var(--surface-elevated)"
                strokeWidth="2"
              />
              <text
                x={pt.labelX}
                y={pt.labelY}
                textAnchor={pt.anchor}
                className="hp-plot-val hp-halo"
              >
                {fmtPct(pt.pct)}
              </text>
            </g>
          ))}

          {/* Continuous Bauhaus bead gliding along the live blue curve */}
          <g ref={beadRef} className="hp-anim-dot">
            <circle r="10.5" fill="var(--b-blue)" fillOpacity="0.16" />
            <circle
              r="5.6"
              fill="var(--b-yellow)"
              stroke="var(--b-blue)"
              strokeWidth="2.4"
            />
          </g>

          {/* RIGHT SPECIFICATION COLUMN: single unified Swiss card (x=1108..1572) */}
          <g>
            <rect
              x="1108"
              y="84"
              width="464"
              height="518"
              fill="var(--surface-elevated)"
              stroke="var(--ink)"
              strokeWidth="2"
            />
            <rect x="1108" y="84" width="464" height="8" fill="var(--b-blue)" />
            <text x="1128" y="138" className="hp-card-title">
              {cardHeadline}
            </text>
            <line
              x1="1128"
              y1="164"
              x2="1552"
              y2="164"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* Column headers (IBM Plex Sans bold, 18 px) */}
            <text x="1128" y="200" className="hp-table-head">
              PŘÍJEM
            </text>
            <text
              x="1372"
              y="200"
              textAnchor="end"
              className="hp-table-head hp-table-head-rate"
            >
              STÁT BERE
            </text>
            <text x="1552" y="200" textAnchor="end" className="hp-table-head">
              KČ / ROK
            </text>
            <line
              x1="1128"
              y1="224"
              x2="1552"
              y2="224"
              stroke="var(--border)"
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
                      stroke="var(--border)"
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

      <p className="sr-only" aria-live="polite">
        {targetHeadline}: 200 tis. {fmtPct(targetRates[0])}, 400 tis.{" "}
        {fmtPct(targetRates[1])}, 800 tis. {fmtPct(targetRates[2])}, 2 mil.{" "}
        {fmtPct(targetRates[3])}.
      </p>
      <p id={descId} hidden>
        {description}
      </p>
      <p className="ds-figure__hint ds-bl" aria-hidden="true">
        {"Diagram posuňte do strany\u00A0→"}
      </p>
    </figure>
  );
};
