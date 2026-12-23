import Link from "next/link";
import type { FC } from "react";
import { Cz } from "./Cz";

interface BottomNavLink {
  href: string;
  label: string;
}

interface BottomNavProps {
  ariaLabel?: string;
  prev: BottomNavLink;
  next: BottomNavLink;
}

export const BottomNav: FC<BottomNavProps> = ({
  ariaLabel = "Navigace mezi sekcemi",
  prev,
  next,
}) => (
  <nav aria-label={ariaLabel} className="ds-bottom-nav no-print">
    <Link href={prev.href} className="ds-card__action-primary ds-bl">
      <span aria-hidden="true">←&#160;</span>
      <Cz>{prev.label}</Cz>
    </Link>
    <Link href={next.href} className="ds-card__action-primary ds-bl">
      <Cz>{next.label}</Cz>
      <span aria-hidden="true">&#160;→</span>
    </Link>
  </nav>
);
