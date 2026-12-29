import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { ExternalLink } from "./ExternalLink";
import type { Styles } from "@/styles/types";

interface SiteLinkProps {
  href: string;
  style?: Styles;
  ariaLabel?: string;
  /** Trailing arrow glyph when `href` is external (e.g. `"↗"` for standalone titles). Defaults to `null`. */
  icon?: string | null;
  children: ReactNode;
}

/**
 * For an `href` that comes from data and may lead out of the site. Where the
 * target is known, use `<a>` or `ExternalLink`.
 */
export const SiteLink: FC<SiteLinkProps> = ({
  href,
  style,
  ariaLabel,
  icon = null,
  children,
}) =>
  /^https?:\/\//.test(href) ? (
    <ExternalLink href={href} style={style} ariaLabel={ariaLabel} icon={icon}>
      {children}
    </ExternalLink>
  ) : (
    <a href={href} aria-label={ariaLabel} {...stylex.props(style)}>
      {children}
    </a>
  );
