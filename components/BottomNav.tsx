import Link from "next/link";
import type { FC } from "react";
import { czechNbsp } from "@/lib/czech-typography";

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
      <span aria-hidden="true">←</span> {czechNbsp(prev.label)}
    </Link>
    <Link href={next.href} className="ds-card__action-primary ds-bl">
      {czechNbsp(next.label)} <span aria-hidden="true">→</span>
    </Link>
  </nav>
);
