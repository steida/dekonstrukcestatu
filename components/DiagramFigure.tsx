import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { Cz } from "./Cz";
import { DiagramNotes } from "./DiagramNotes";
import { figure } from "@/styles/figure";
import { text } from "@/styles/text";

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
  if (!svg.startsWith('<svg class="')) {
    throw new Error(`Diagram ${id} must start with <svg class="...">`);
  }
  const descId = `${id}-popis`;
  const isHero = variant === "hero";
  const svgProps = stylex.props(figure.svg, isHero && figure.svgHero);

  return (
    <figure
      id={anchorId}
      aria-describedby={descId}
      data-grid="figure"
      {...stylex.props(figure.root, isHero && figure.rootHero)}
    >
      {/* Browsers make the frame focusable only when it scrolls (narrow screens). */}
      <div
        data-grid="figure__frame"
        {...stylex.props(figure.frame, isHero && figure.frameHero)}
        dangerouslySetInnerHTML={{
          __html: svg.replace('<svg class="', `$&${svgProps.className} `),
        }}
      />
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
