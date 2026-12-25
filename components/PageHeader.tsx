import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { Cz } from "./Cz";
import { layout } from "@/styles/layout";
import { text } from "@/styles/text";
import type { Styles } from "@/styles/types";

/** The head of a page that is not an article, see `ArticleHeader`. */
export const PageHeader: FC<{
  eyebrow: ReactNode;
  title: ReactNode;
  /** A button at the end of the title's row. */
  action?: ReactNode;
  lead?: ReactNode;
  style?: Styles;
  children?: ReactNode;
}> = ({ eyebrow, title, action, lead, style, children }) => (
  <Cz>
    <header {...stylex.props(layout.pageHead, style)}>
      <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
        {eyebrow}
      </p>
      {action ? (
        <div {...stylex.props(layout.pageHeadRow)}>
          <h1 data-grid="h1" {...stylex.props(text.h1)}>
            {title}
          </h1>
          {action}
        </div>
      ) : (
        <h1 data-grid="h1" {...stylex.props(text.h1, text.headingAfterMeta)}>
          {title}
        </h1>
      )}
      {lead && (
        <p {...stylex.props(text.lead, text.leadMuted, text.leadPageHead)}>
          {lead}
        </p>
      )}
      {children}
    </header>
  </Cz>
);
