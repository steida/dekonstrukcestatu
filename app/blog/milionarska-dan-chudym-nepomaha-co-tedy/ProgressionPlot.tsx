import * as stylex from "@stylexjs/stylex";
import type { FC, Ref } from "react";
import type { ProgressionPlot } from "./progression";
import { svgText } from "@/styles/design";
import { colors } from "@/styles/tokens.stylex";

const PRINT_OR_REDUCED_MOTION =
  "@media print, (prefers-reduced-motion: reduce)";

const styles = stylex.create({
  bead: {
    pointerEvents: "none",
    opacity: 0,
    display: { default: null, [PRINT_OR_REDUCED_MOTION]: "none" },
  },
});

const TICKS = [0, 10, 20, 30, 40, 50, 60, 70] as const;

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
        <text
          x="104"
          y={y + 7}
          textAnchor="end"
          {...stylex.props(svgText.data)}
        >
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
  <g ref={ref} {...stylex.props(styles.bead)}>
    <circle r="10.5" fill={colors["--b-blue"]} fillOpacity="0.16" />
    <circle
      r="5.6"
      fill={colors["--b-yellow"]}
      stroke={colors["--b-blue"]}
      strokeWidth="2.4"
    />
  </g>
);
