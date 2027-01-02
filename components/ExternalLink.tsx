import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { text } from "@/styles/design";
import type { Styles } from "@/styles/types";

interface ExternalLinkProps {
  href: string;
  style?: Styles;
  ariaLabel?: string;
  /** Trailing arrow glyph (e.g. `"↗"` for external titles or primary actions). Defaults to `null`. */
  icon?: string | null;
  children: ReactNode;
}

export const ExternalLink: FC<ExternalLinkProps> = ({
  href,
  style,
  ariaLabel,
  icon = null,
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={
      ariaLabel ? `${ariaLabel} (otevře se v\u00A0novém okně)` : undefined
    }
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
