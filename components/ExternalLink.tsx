import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { text } from "@/styles/text";
import type { Styles } from "@/styles/types";

interface ExternalLinkProps {
  href: string;
  style?: Styles;
  /** Trailing arrow glyph (default `"↗"`). Pass `null` to omit. */
  icon?: string | null;
  children: ReactNode;
}

export const ExternalLink: FC<ExternalLinkProps> = ({
  href,
  style,
  icon = "↗",
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    {...stylex.props(style)}
  >
    {children}
    {icon && (
      <>
        {"\u00A0"}
        <span aria-hidden="true">{icon}</span>
      </>
    )}
    <span {...stylex.props(text.srOnly)}>
      {" "}
      (otevře se v{"\u00A0"}novém okně)
    </span>
  </a>
);
