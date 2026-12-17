import type { FC } from "react";
import { Cz } from "./Cz";

interface DiagramFigureProps {
  id: string;
  anchorId?: string;
  svg: string;
  description: string;
  caption: string;
  /** Hero variant omits the horizontal scroll hint and supports a credit line. */
  variant?: "diagram" | "hero";
  credit?: string;
}

export const DiagramFigure: FC<DiagramFigureProps> = ({
  id,
  anchorId,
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
      id={anchorId}
      className={isHero ? "ds-figure ds-figure--hero" : "ds-figure"}
      aria-describedby={descId}
    >
      {/* Browsers make the frame focusable only when it scrolls (narrow screens). */}
      <div className="ds-figure__frame" dangerouslySetInnerHTML={{ __html: svg }} />
      {/* Hidden, yet still the region's description */}
      <p id={descId} hidden>
        {description}
      </p>
      {!isHero && (
        <p className="ds-figure__hint ds-bl" aria-hidden="true">
          Diagram posuňte do strany{"\u00A0"}→
        </p>
      )}
      {isHero && (
        <figcaption className="ds-figure__caption ds-bl">
          <Cz>{caption}</Cz>
          {credit && (
            <>
              <br />
              <span className="ds-figure__credit">
                <Cz>{credit}</Cz>
              </span>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
};
