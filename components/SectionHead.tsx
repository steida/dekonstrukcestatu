import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { Cz } from "./Cz";
import { layout } from "@/styles/layout";
import { text } from "@/styles/text";

/** A small ruled heading above a list, with a note or a link at its end. */
export const SectionHead: FC<{
  title: ReactNode;
  id?: string;
  headingAs?: "h2" | "h3";
  /** Gray instead of the accent color. */
  muted?: boolean;
  note?: ReactNode;
  children?: ReactNode;
}> = ({
  title,
  id,
  headingAs: Heading = "h2",
  muted = false,
  note,
  children,
}) => (
  <Cz>
    <div {...stylex.props(layout.groupHead)}>
      <Heading
        id={id}
        data-grid="eyebrow"
        {...stylex.props(
          text.eyebrow,
          muted && text.eyebrowInkMuted,
          text.eyebrowHeading,
        )}
      >
        {title}
      </Heading>
      {note && (
        <span
          data-grid="eyebrow"
          {...stylex.props(text.eyebrow, text.eyebrowMuted)}
        >
          {note}
        </span>
      )}
      {children}
    </div>
  </Cz>
);
