"use client";

import {
  type FC,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Cz } from "./Cz";

interface ProgresePohledniceDiagramProps {
  id: string;
  anchorId?: string;
  description: string;
  caption: string;
}

interface ScenarioState {
  key: string;
  shortNum: string;
  tabLabel: string;
  tabMetaX: string;
  tabMetaY: string;
  ariaMeta: string;
  xYear: number; // CZK / year
  yRate: number; // % (0..100)
}

const SCENARIOS: readonly ScenarioState[] = [
  {
    key: "zadna",
    shortNum: "01",
    tabLabel: "Žádná",
    tabMetaX: "X\u00A0=\u00A00\u00A0Kč/rok",
    tabMetaY: "Y\u00A0=\u00A042,2\u00A0%",
    ariaMeta: "X = 0 Kč/rok · Y = 42,2 %",
    xYear: 0,
    yRate: 42.2,
  },
  {
    key: "jako-dnes",
    shortNum: "02",
    tabLabel: "Jako dnes",
    tabMetaX: "X\u00A0=\u00A075\u00A0tis./rok",
    tabMetaY: "Y\u00A0=\u00A046,2\u00A0%",
    ariaMeta: "X = 75 tis. Kč/rok · Y = 46,2 %",
    xYear: 75_000,
    yRate: 46.2,
  },
  {
    key: "velka",
    shortNum: "03",
    tabLabel: "Velká",
    tabMetaX: "X\u00A0=\u00A0250\u00A0tis./rok",
    tabMetaY: "Y\u00A0=\u00A059,2\u00A0%",
    ariaMeta: "X = 250 tis. Kč/rok · Y = 59,2 %",
    xYear: 250_000,
    yRate: 59.2,
  },
];

// Plot geometry (viewBox 1600×640, matching Graf 1 & 2 Bauhaus broadsheet)
const X0 = 118.0;
const X1 = 1056.0;
const Y0 = 510.0;
const Y_TOP = 128.0; // 70 %
const Y_MAX_PCT = 70.0;
const LC_MAX = 1_138_575.3; // 1 mil. CZK gross (2026)
const LOG_SHIFT = 50_000.0;
const LOG_DENOM = Math.log(1 + LC_MAX / LOG_SHIFT);

const Y_GRID_TICKS = [0, 10, 20, 30, 40, 50, 60, 70] as const;

function r2(v: number): number {
  return Math.round(v * 100) / 100;
}

function sx(lc: number): number {
  return r2(X0 + ((X1 - X0) * Math.log(1 + lc / LOG_SHIFT)) / LOG_DENOM);
}

function sy(pct: number): number {
  return r2(Y0 - (pct / Y_MAX_PCT) * (Y0 - Y_TOP));
}

// 2026 Czech statutory payroll wedge (childless employee; monthly eq. of 48x annual SP cap = 4x monthly avg)
const AVG_2026 = 48_967;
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
    48_967,
    146_901,
    195_868,
    500_000,
    1_000_000,
  ]);
  for (let i = 1; i <= 110; i++) {
    const t = i / 110;
    grossSamples.add(Math.exp(t * Math.log(1_000_001)) - 1);
  }
  const sorted = Array.from(grossSamples).sort((a, b) => a - b);
  const pts = sorted.map((g) => {
    const { lc, pct } = czWedgeFromGross(g);
    return { x: sx(lc), y: sy(pct) };
  });

  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
}

function hrPct(lc: number, xYear: number, yRate: number): number {
  const xMonth = xYear / 12;
  if (xMonth <= 0) return yRate;
  if (lc <= xMonth) return 0;
  return yRate * (1 - xMonth / lc);
}

function buildHrPath(xYear: number, yRate: number): {
  line: string;
  area: string;
} {
  const xMonth = xYear / 12;
  const lcSamples = new Set<number>([
    0,
    29_971.2,
    65_517.8,
    196_553.5,
    262_071.4,
    593_575.3,
    LC_MAX,
  ]);
  if (xMonth > 0) {
    lcSamples.add(xMonth);
    for (let k = 1; k <= 16; k++) {
      const f = 1 + (k / 16) * 1.4;
      const v = xMonth * f;
      if (v <= LC_MAX) lcSamples.add(v);
    }
  }
  for (let i = 1; i <= 96; i++) {
    const t = i / 96;
    const lc = LOG_SHIFT * (Math.exp(t * LOG_DENOM) - 1);
    lcSamples.add(lc);
  }
  const sorted = Array.from(lcSamples).sort((a, b) => a - b);
  const pts = sorted.map((lc) => ({
    x: sx(lc),
    y: sy(hrPct(lc, xYear, yRate)),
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

function flipOpacity(drop: number): number {
  return r2(Math.min(1, Math.max(0, (Math.abs(2 * drop - 1) - 0.25) / 0.55)));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const LANDMARKS = [
  { lc: 29_971.2, tick: "30 tis.", sub: "min. mzda", anchor: "middle" as const },
  { lc: 65_517.8, tick: "65,5 tis.", sub: "průměr", anchor: "middle" as const },
  { lc: 196_553.5, tick: "197 tis.", sub: "práh 23 %", anchor: "end" as const },
  {
    lc: 262_071.4,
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

export const ProgresePohledniceDiagram: FC<ProgresePohledniceDiagramProps> = ({
  id,
  anchorId,
  description,
}) => {
  const descId = `${id}-popis`;
  const panelId = `${id}-panel`;
  const washId = `${id}-blue-wash`;

  // Default to State 02 (index 1, Jako dnes) – directly mirrors today's CZ curve while fixing both ends.
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [animParams, setAnimParams] = useState<{
    xYear: number;
    yRate: number;
  }>({
    xYear: SCENARIOS[1].xYear,
    yRate: SCENARIOS[1].yRate,
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const figureRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const beadRef = useRef<SVGGElement | null>(null);
  const currentParamsRef = useRef(animParams);
  currentParamsRef.current = animParams;
  const rafRef = useRef<number | null>(null);

  const czLine = useMemo(() => buildCzPath(), []);
  const hrGeometry = useMemo(
    () => buildHrPath(animParams.xYear, animParams.yRate),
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
        const lc = LOG_SHIFT * (Math.exp(t * LOG_DENOM) - 1);
        const x = X0 + t * (X1 - X0);
        const y = Y0 - (hrPct(lc, xYear, yRate) / Y_MAX_PCT) * (Y0 - Y_TOP);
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

  const selectScenario = useCallback(
    (targetIdx: number) => {
      const target = SCENARIOS[targetIdx];
      setActiveIndex(targetIdx);

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const start = { ...currentParamsRef.current };
      if (
        reducedMotion ||
        (Math.abs(start.xYear - target.xYear) < 1 &&
          Math.abs(start.yRate - target.yRate) < 0.001)
      ) {
        setAnimParams({ xYear: target.xYear, yRate: target.yRate });
        return;
      }

      const t0 = performance.now();

      const step = (now: number) => {
        const raw = Math.min(1, (now - t0) / MORPH_MS);
        const e = easeInOutCubic(raw);
        setAnimParams({
          xYear: start.xYear + (target.xYear - start.xYear) * e,
          yRate: start.yRate + (target.yRate - start.yRate) * e,
        });
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [reducedMotion],
  );

  const handleTabKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
      let nextIdx: number | null = null;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % SCENARIOS.length;
      else if (e.key === "ArrowLeft")
        nextIdx = (idx - 1 + SCENARIOS.length) % SCENARIOS.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = SCENARIOS.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        selectScenario(nextIdx);
        tabRefs.current[nextIdx]?.focus();
      }
    },
    [selectScenario],
  );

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

  const hr0 = hrPct(0, animParams.xYear, animParams.yRate);
  const hrMin = hrPct(29_971.2, animParams.xYear, animParams.yRate);
  const hrAvg = hrPct(65_517.8, animParams.xYear, animParams.yRate);
  const hrCap = hrPct(262_071.4, animParams.xYear, animParams.yRate);
  const hr1M = hrPct(LC_MAX, animParams.xYear, animParams.yRate);

  // Target scenario values for screen-reader live announcement (1 announcement per switch)
  const activeMin = hrPct(29_971.2, active.xYear, active.yRate);
  const activeAvg = hrPct(65_517.8, active.xYear, active.yRate);
  const active1M = hrPct(LC_MAX, active.xYear, active.yRate);

  const yMin = sy(hrMin);
  const yAvg = sy(hrAvg);
  const yCap = sy(hrCap);
  const y1M = sy(hr1M);

  const cz0Pct = (45.4 / 133.8) * 100;
  const czAvg = czWedgeFromGross(48_967);
  const czCap = czWedgeFromGross(CAP_SP);
  const cz1M = czWedgeFromGross(1_000_000);

  // Smoothly place Blue Min label centered above dot in Žádná & Jako dnes (yMin <= 311), below-right in Velká (yMin ~412)
  const minDropT = Math.max(0, Math.min(1, (yMin - 318) / 22));
  const minDrop = minDropT * minDropT * (3 - 2 * minDropT);
  const minLabelX = r2(sx(29_971.2) + 48 * minDrop);
  const minLabelY = r2(yMin - 16 + 44 * minDrop);
  const minLabelOpacity = flipOpacity(minDrop);

  // Keep Blue Avg label cleanly above-left of the rising blue curve in Velká (centered in Žádná & Jako dnes)
  const avgLabelX = r2(sx(65_517.8) - 14 * minDrop);
  const avgLabelY = r2(Math.min(yAvg, sy(czAvg.pct)) - 18 - 4 * minDrop);

  // Smoothly place Blue Cap label centered above dot in Velká (yCap ~213), cleanly right of the red peak line in Žádná & Jako dnes (yCap >= 264)
  const capDropT = Math.max(0, Math.min(1, (yCap - 249) / 11));
  const capDrop = capDropT * capDropT * (3 - 2 * capDropT);
  const capLabelX = r2(sx(262_071.4) + 52 * capDrop);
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
      className="ds-figure"
      aria-describedby={descId}
    >
      <div className="ds-diagram-controls ds-narrow">
        <p id={`${id}-tabs-label`} className="ds-diagram-tabs-label">
          <Cz>{"Pomoc lidem dole (minimum\u00A0X)"}</Cz>
        </p>
        <div
          className="ds-diagram-tabs"
          role="tablist"
          aria-labelledby={`${id}-tabs-label`}
        >
          {SCENARIOS.map((sc, idx) => {
            const isActive = idx === activeIndex;
            const tabId = `${id}-tab-${sc.key}`;
            return (
              <button
                key={sc.key}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls={panelId}
                aria-label={`${sc.shortNum} ${sc.tabLabel}, ${sc.ariaMeta}`}
                className={
                  isActive
                    ? "ds-diagram-tab ds-diagram-tab--active"
                    : "ds-diagram-tab"
                }
                onClick={() => selectScenario(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="ds-diagram-tab__num" aria-hidden="true">
                  {sc.shortNum}
                </span>
                <span className="ds-diagram-tab__body" aria-hidden="true">
                  <span className="ds-diagram-tab__label">
                    <Cz>{sc.tabLabel}</Cz>
                  </span>
                  <span className="ds-diagram-tab__meta">
                    <span className="ds-nowrap">{sc.tabMetaX}</span>
                    <span className="ds-nowrap">{sc.tabMetaY}</span>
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
        aria-labelledby={`${id}-tab-${active.key}`}
        className="ds-figure__frame"
      >
        <svg
          className="svg-p1"
          viewBox="0 0 1600 640"
          role="img"
          aria-label="Dvě pohlednice (X, Y procent) oproti dnešnímu Česku při stejném celkovém výběru přímých daní a odvodů bez DPH v roce 2026"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`
            .svg-p1 {
              font-family: var(--font-sans);
              color: var(--ink);
            }
            .svg-p1 text {
              font-family: var(--font-sans);
              fill: var(--ink);
            }
            .svg-p1 .p1-eyebrow {
              font-family: var(--font-mono);
              font-size: 23px;
              font-weight: 600;
              letter-spacing: 0.04em;
              fill: var(--b-blue);
            }
            .svg-p1 .p1-tag {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 500;
              letter-spacing: 0.04em;
              fill: var(--ink-muted);
            }
            .svg-p1 .p1-legend {
              font-size: 20px;
              font-weight: 700;
            }
            .svg-p1 .p1-legend-blue {
              fill: var(--b-blue);
            }
            .svg-p1 .p1-legend-red {
              fill: var(--accent);
            }
            .svg-p1 .p1-legend-ochre {
              fill: var(--b-ochre-ink);
            }
            .svg-p1 .p1-tick {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 500;
              fill: var(--ink-muted);
            }
            .svg-p1 .p1-tick-accent {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--accent);
            }
            .svg-p1 .p1-tick-sub {
              font-size: 18px;
              fill: var(--ink-faint);
            }
            .svg-p1 .p1-axis-label {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 600;
              fill: var(--ink-muted);
            }
            .svg-p1 .p1-plot-val {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-p1 .p1-red-val {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--accent);
            }
            .svg-p1 .p1-sro-val {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-ochre-ink);
            }
            .svg-p1 .p1-card-title {
              font-family: var(--font-mono);
              font-size: 23px;
              font-weight: 700;
            }
            .svg-p1 .p1-card-title-y {
              fill: var(--b-blue);
            }
            .svg-p1 .p1-table-head {
              font-size: 18px;
              font-weight: 700;
              letter-spacing: 0.04em;
              fill: var(--ink-faint);
            }
            .svg-p1 .p1-table-head-blue {
              fill: var(--b-blue);
            }
            .svg-p1 .p1-table-head-red {
              fill: var(--accent);
            }
            .svg-p1 .p1-table-label {
              font-size: 20px;
              fill: var(--ink);
            }
            .svg-p1 .p1-table-sro-label {
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-ochre-ink);
            }
            .svg-p1 .p1-table-rate {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-blue);
            }
            .svg-p1 .p1-table-today {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 600;
              fill: var(--accent);
            }
            .svg-p1 .p1-table-sro-today {
              font-family: var(--font-mono);
              font-size: 20px;
              font-weight: 700;
              fill: var(--b-ochre-ink);
            }
            .svg-p1 .p1-halo {
              paint-order: stroke;
              stroke: var(--bg);
              stroke-width: 5px;
              stroke-opacity: 0.88;
              stroke-linejoin: round;
            }
            .svg-p1 .p1-anim-dot {
              pointer-events: none;
              opacity: 0;
            }
            @media print, (prefers-reduced-motion: reduce) {
              .svg-p1 .p1-anim-dot {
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
          <text x="28" y="44" className="p1-eyebrow">
            DVĚ POHLEDNICE (X, Y %) VS. DNEŠNÍ ČESKO
          </text>
          <text x="1572" y="44" textAnchor="end" className="p1-tag">
            STEJNÝ VÝBĚR JAKO DNES · BEZ DPH · 2026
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
            <text x="160" y="99" className="p1-legend p1-legend-blue">
              Dvě pohlednice
            </text>

            <line
              x1="344"
              y1="93"
              x2="376"
              y2="93"
              stroke="var(--accent)"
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
              stroke="var(--b-ochre)"
              strokeWidth="2.8"
              strokeDasharray="7 4"
            />
            <text x="728" y="99" className="p1-legend p1-legend-ochre">
              Majitel firmy dnes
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
                    className="p1-tick"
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
              y2="518"
              stroke="var(--ink)"
              strokeWidth="1.5"
            />
            <text x={X0} y="542" textAnchor="middle" className="p1-tick">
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
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x}
                    y="542"
                    textAnchor={lm.anchor}
                    className={isAccent ? "p1-tick-accent" : "p1-tick"}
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
              stroke="var(--ink)"
              strokeWidth="2"
            />
            <text
              x="30"
              y="319"
              textAnchor="middle"
              transform="rotate(-90 30 319)"
              className="p1-axis-label"
            >
              STÁT BERE Z PŘÍJMU (%)
            </text>
            <text
              x="587"
              y="606"
              textAnchor="middle"
              className="p1-axis-label"
            >
              MĚSÍČNÍ CENA PRÁCE / ZISK (KČ)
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

          {/* Asymptote marginal rate label Y */}
          <text
            x={X1}
            y={r2(yAsym - 16)}
            textAnchor="end"
            className="p1-plot-val p1-halo"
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
            stroke="var(--b-ochre)"
            strokeWidth="2.6"
            strokeDasharray="8 5"
            strokeOpacity="0.92"
          />
          <text
            x={X1 - 8}
            y={r2(ySro + 26)}
            textAnchor="end"
            className="p1-sro-val p1-halo"
          >
            firma 32,85 %
          </text>

          {/* Czech 2026 statutory payroll wedge (crimson) */}
          <path
            d={czLine}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Two Postcards smooth hyperbola (Bauhaus blue) */}
          <path
            d={hrGeometry.line}
            fill="none"
            stroke="var(--b-blue)"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Czech 2026 reference callouts (single-line, zero redundant sublines) */}
          <path
            d={`M ${X0},${sy(cz0Pct).toFixed(1)} L ${X0 + 6},${sy(cz0Pct).toFixed(1)} L ${X0 + 6},362 L 126,362`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle
            cx={X0}
            cy={sy(cz0Pct)}
            r="5.5"
            fill="var(--accent)"
            stroke="var(--surface-elevated)"
            strokeWidth="2"
          />
          <rect
            x="126"
            y="344"
            width="92"
            height="36"
            fill="var(--surface-elevated)"
            stroke="var(--accent)"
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
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle
            cx={sx(czCap.lc)}
            cy={sy(czCap.pct)}
            r="6.5"
            fill="var(--accent)"
            stroke="var(--surface-elevated)"
            strokeWidth="2.2"
          />
          <rect
            x="556"
            y="404"
            width="208"
            height="38"
            fill="var(--surface-elevated)"
            stroke="var(--accent)"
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
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle
            cx={X1}
            cy={sy(cz1M.pct)}
            r="6.5"
            fill="var(--accent)"
            stroke="var(--surface-elevated)"
            strokeWidth="2.2"
          />
          <rect
            x="854"
            y="404"
            width="202"
            height="38"
            fill="var(--surface-elevated)"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
          <text x="955" y="430" textAnchor="middle" className="p1-red-val">
            PÁD NA 36,3 %
          </text>

          {/* HR Landmark Dots & Live Percentages */}
          <circle
            cx={sx(29_971.2)}
            cy={yMin}
            r="6"
            fill="var(--b-blue)"
            stroke="var(--surface-elevated)"
            strokeWidth="2"
          />
          <text
            x={minLabelX}
            y={minLabelY}
            textAnchor="middle"
            className="p1-plot-val p1-halo"
            opacity={minLabelOpacity}
          >
            {fmtPct(hrMin)}
          </text>

          <circle
            cx={sx(65_517.8)}
            cy={yAvg}
            r="6"
            fill="var(--b-blue)"
            stroke="var(--surface-elevated)"
            strokeWidth="2"
          />
          <text
            x={avgLabelX}
            y={avgLabelY}
            textAnchor="middle"
            className="p1-plot-val p1-halo"
          >
            {fmtPct(hrAvg)}
          </text>

          <circle
            cx={sx(262_071.4)}
            cy={yCap}
            r="6"
            fill="var(--b-blue)"
            stroke="var(--surface-elevated)"
            strokeWidth="2"
          />
          <text
            x={capLabelX}
            y={capLabelY}
            textAnchor="middle"
            className="p1-plot-val p1-halo"
            opacity={capLabelOpacity}
          >
            {fmtPct(hrCap)}
          </text>

          <circle
            cx={X1}
            cy={y1M}
            r="6"
            fill="var(--b-blue)"
            stroke="var(--surface-elevated)"
            strokeWidth="2"
          />
          {hr1MOpacity > 0 && (
            <text
              x={X1 - 8}
              y={r2(y1M + 28)}
              textAnchor="end"
              className="p1-plot-val p1-halo"
              opacity={hr1MOpacity}
            >
              {fmtPct(hr1M)}
            </text>
          )}

          {/* Continuous Bauhaus bead gliding along the live blue curve */}
          <g ref={beadRef} className="p1-anim-dot">
            <circle r="10.5" fill="var(--b-blue)" fillOpacity="0.16" />
            <circle
              r="5.6"
              fill="var(--b-yellow)"
              stroke="var(--b-blue)"
              strokeWidth="2.4"
            />
          </g>

          {/* RIGHT SPECIFICATION COLUMN: single unified Swiss comparison card (x=1108..1572) */}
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
            <text x="1128" y="138" className="p1-card-title">
              {liveHeadlineX}
            </text>
            <text
              x="1552"
              y="138"
              textAnchor="end"
              className="p1-card-title p1-card-title-y"
            >
              {liveHeadlineY}
            </text>
            <line
              x1="1128"
              y1="162"
              x2="1552"
              y2="162"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* Column headers (IBM Plex Sans bold, 18 px) */}
            <text x="1128" y="196" className="p1-table-head">
              SKUPINA
            </text>
            <text
              x="1442"
              y="196"
              textAnchor="end"
              className="p1-table-head p1-table-head-blue"
            >
              POHLEDNICE
            </text>
            <text
              x="1552"
              y="196"
              textAnchor="end"
              className="p1-table-head p1-table-head-red"
            >
              DNES
            </text>
            <line
              x1="1128"
              y1="214"
              x2="1552"
              y2="214"
              stroke="var(--border)"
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
                      stroke="var(--border)"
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
              stroke="var(--border-strong)"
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

      <p className="sr-only" aria-live="polite">
        {active.shortNum} {active.tabLabel} ({active.ariaMeta}): Min. mzda{" "}
        {fmtPct(activeMin)}, Průměrná mzda {fmtPct(activeAvg)}, 1 mil. hrubého{" "}
        {fmtPct(active1M)}, Majitel firmy {fmtPct(active.yRate)} (dnes 32,85
        %).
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
