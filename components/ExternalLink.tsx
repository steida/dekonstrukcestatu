import type { FC, ReactNode } from "react";

interface ExternalLinkProps {
  href: string;
  className?: string;
  /** Trailing arrow glyph (default `"↗"`). Pass `null` to omit. */
  icon?: string | null;
  children: ReactNode;
}

export const ExternalLink: FC<ExternalLinkProps> = ({
  href,
  className,
  icon = "↗",
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
  >
    {children}
    {icon && (
      <>
        {"\u00A0"}
        <span aria-hidden="true">{icon}</span>
      </>
    )}
    <span className="sr-only"> (otevře se v{"\u00A0"}novém okně)</span>
  </a>
);
