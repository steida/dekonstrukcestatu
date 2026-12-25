import type { FC, Ref } from "react";
import type { ProgressionPlot } from "@/lib/progression";
import { colors, fonts } from "@/styles/tokens.stylex";

/** What the texts of both progression charts look like. The class of the SVG is `svg-plot`. */
export const plotCss = `
  .svg-plot {
    font-family: ${fonts["--font-sans"]};
    color: ${colors["--ink"]};
  }
  .svg-plot text {
    font-family: ${fonts["--font-sans"]};
    fill: ${colors["--ink"]};
  }
  .svg-plot .plot-eyebrow {
    font-family: ${fonts["--font-mono"]};
    font-size: 23px;
    font-weight: 600;
    letter-spacing: 0.04em;
    fill: ${colors["--b-blue"]};
  }
  .svg-plot .plot-tag {
    font-family: ${fonts["--font-mono"]};
    font-size: 20px;
    font-weight: 500;
    letter-spacing: 0.04em;
    fill: ${colors["--ink-muted"]};
  }
  .svg-plot .plot-tick {
    font-family: ${fonts["--font-mono"]};
    font-size: 20px;
    font-weight: 500;
    fill: ${colors["--ink-muted"]};
  }
  .svg-plot .plot-axis-label {
    font-family: ${fonts["--font-mono"]};
    font-size: 20px;
    font-weight: 600;
    fill: ${colors["--ink-muted"]};
  }
  .svg-plot .plot-val {
    font-family: ${fonts["--font-mono"]};
    font-size: 20px;
    font-weight: 700;
    fill: ${colors["--b-blue"]};
  }
  .svg-plot .plot-card-title {
    font-family: ${fonts["--font-mono"]};
    font-size: 23px;
    font-weight: 700;
  }
  .svg-plot .plot-table-head {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.04em;
    fill: ${colors["--ink-faint"]};
  }
  .svg-plot .plot-table-head-blue {
    fill: ${colors["--b-blue"]};
  }
  .svg-plot .plot-halo {
    paint-order: stroke;
    stroke: ${colors["--bg"]};
    stroke-width: 5px;
    stroke-opacity: 0.88;
    stroke-linejoin: round;
  }
  .svg-plot .plot-bead {
    pointer-events: none;
    opacity: 0;
  }
  @media print, (prefers-reduced-motion: reduce) {
    .svg-plot .plot-bead {
      display: none;
    }
  }
`;

const TICKS = [0, 10, 20, 30, 40, 50, 60, 70] as const;

/** The fill under the curve of a proposal. */
export const PlotWash: FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={colors["--b-blue"]} stopOpacity="0.16" />
      <stop offset="100%" stopColor={colors["--b-blue"]} stopOpacity="0.02" />
    </linearGradient>
  </defs>
);

/** The rules around a diagram and the one between its two parts. */
export const DiagramRules: FC<{ divider: number; strong?: boolean }> = ({
  divider,
  strong,
}) => (
  <>
    <line
      x1="28"
      y1="64"
      x2="1572"
      y2="64"
      stroke={colors["--border-strong"]}
      strokeWidth="1.5"
    />
    <line
      x1="28"
      y1="622"
      x2="1572"
      y2="622"
      stroke={colors["--border"]}
      strokeWidth="1.5"
    />
    <line
      x1={divider}
      y1="64"
      x2={divider}
      y2="622"
      stroke={strong ? colors["--border-strong"] : colors["--border"]}
      strokeWidth={strong ? "1.5" : "1.2"}
    />
  </>
);

/** Horizontal lines from 0 to 70 % with their labels. */
export const PercentGrid: FC<{ plot: ProgressionPlot }> = ({ plot }) =>
  TICKS.map((pct) => {
    const y = plot.sy(pct);
    return (
      <g key={pct}>
        <line
          x1={plot.x0}
          y1={y}
          x2="1060"
          y2={y}
          stroke={pct === 0 ? colors["--ink"] : colors["--border"]}
          strokeWidth={pct === 0 ? 2 : 1}
        />
        <text x="104" y={y + 7} textAnchor="end" className="plot-tick">
          {pct} %
        </text>
      </g>
    );
  });

/** The yellow part of the axis where a proposal takes nothing. */
export const ZeroFloor: FC<{ plot: ProgressionPlot; width: number }> = ({
  plot,
  width,
}) =>
  width > 2 && (
    <rect
      x={plot.x0}
      y={plot.y0 - 14}
      width={width}
      height="14"
      fill={colors["--b-yellow"]}
      fillOpacity="0.88"
    />
  );

/** Glides along the curve, see `useProgressionCurve`. */
export const Bead: FC<{ ref: Ref<SVGGElement> }> = ({ ref }) => (
  <g ref={ref} className="plot-bead">
    <circle r="10.5" fill={colors["--b-blue"]} fillOpacity="0.16" />
    <circle
      r="5.6"
      fill={colors["--b-yellow"]}
      stroke={colors["--b-blue"]}
      strokeWidth="2.4"
    />
  </g>
);
