import type { FC } from "react";
import { colors } from "@/styles/tokens.stylex";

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
