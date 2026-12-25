import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { ruled } from "@/styles/layout";
import { postcard } from "@/styles/postcard";
import { text } from "@/styles/text";

/** The title of a postcard, with the stamp of the tax office. */
export const PostcardHead: FC<{
  eyebrow: ReactNode;
  title: ReactNode;
  headingAs: "h3" | "h4";
  /** The postcard of businesses. */
  biz?: boolean;
}> = ({ eyebrow, title, headingAs: Heading, biz = false }) => (
  <div {...stylex.props(ruled.under, postcard.top)}>
    <div {...stylex.props(postcard.topText)}>
      <p
        data-grid="eyebrow"
        {...stylex.props(
          text.eyebrow,
          biz && text.eyebrowInkMuted,
          postcard.eyebrow,
        )}
      >
        {eyebrow}
      </p>
      <Heading
        {...stylex.props(text.h3, text.headingAfterMeta, postcard.title)}
      >
        {title}
      </Heading>
    </div>
    <div data-grid="postcard__stamp" {...stylex.props(postcard.stamp)}>
      Finanční úřad
      <br />
      ČR
    </div>
  </div>
);
