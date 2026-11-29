import type { FC } from "react";
import { czechNbsp } from "@/lib/czech-typography";

interface DiagramFigureProps {
  id: string;
  svg: string;
  description: string;
  caption: string;
  /** Hero variant omits the horizontal scroll hint and supports a credit line. */
  variant?: "diagram" | "hero";
  credit?: string;
}

export const DiagramFigure: FC<DiagramFigureProps> = ({
  id,
  svg,
  description,
  caption,
  variant = "diagram",
  credit,
}) => {
  const descId = `${id}-popis`;
  const isHero = variant === "hero";

  return (
    <figure
      className={isHero ? "ds-figure ds-figure--hero" : "ds-figure"}
      aria-describedby={descId}
    >
      {/* Browsers make the frame focusable only when it scrolls (narrow screens). */}
      <div
        className="ds-figure__frame"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {/* Hidden, yet still the region's description */}
      <p id={descId} hidden>
        {description}
      </p>
      {!isHero && (
        <p className="ds-figure__hint ds-bl" aria-hidden="true">
          Diagram posuňte do strany →
        </p>
      )}
      <figcaption className="ds-figure__caption ds-bl">
        {czechNbsp(caption)}
        {credit && (
          <>
            <br />
            <span className="ds-figure__credit">{czechNbsp(credit)}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
};
