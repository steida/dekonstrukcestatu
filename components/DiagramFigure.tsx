import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { styleDiagramSvg } from "@/lib/diagram-styles";
import { Cz } from "./Cz";
import { DiagramFrame } from "./DiagramFrame";
import { DiagramNotes } from "./DiagramNotes";
import { figure, text } from "@/styles/design";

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
  const markup = { __html: styleDiagramSvg(svg, id, isHero) };

  return (
    <figure
      id={anchorId}
      aria-describedby={descId}
      data-grid="figure"
      {...stylex.props(figure.root, isHero && figure.rootHero)}
    >
      {isHero ? (
        <div
          data-grid="figure__frame"
          {...stylex.props(figure.frame, figure.frameHero)}
          dangerouslySetInnerHTML={markup}
        />
      ) : (
        <DiagramFrame aria-label={caption} dangerouslySetInnerHTML={markup} />
      )}
      {isHero ? (
        <p id={descId} hidden>
          {description}
        </p>
      ) : (
        <DiagramNotes descId={descId} description={description} />
      )}
      {isHero && (
        <figcaption
          data-grid="figure__caption"
          {...stylex.props(text.bl, figure.caption)}
        >
          <Cz>{caption}</Cz>
          {credit && (
            <>
              <br />
              <span {...stylex.props(figure.credit)}>
                <Cz>{credit}</Cz>
              </span>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
};
