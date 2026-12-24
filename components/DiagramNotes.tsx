import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { figure } from "@/styles/figure";
import { text } from "@/styles/text";

/** What follows the drawing: its description for screen readers and a hint that it scrolls. */
export const DiagramNotes: FC<{ descId: string; description: string }> = ({
  descId,
  description,
}) => (
  <>
    {/* Hidden, yet still the region's description */}
    <p id={descId} hidden>
      {description}
    </p>
    <p {...stylex.props(text.bl, figure.hint)} aria-hidden="true">
      {"Diagram posuňte do strany\u00A0→"}
    </p>
  </>
);
