import Link from "next/link";
import type { FC } from "react";
import { LogoMark } from "./LogoMark";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

export const SiteHeader: FC = () => (
  <header className="ds-header no-print">
    {/* Primary bar — exact 2rlh height */}
    <div className="ds-container ds-header__bar">
      <Link href="/" data-grid-logo="true" className="ds-brand">
        <LogoMark className="ds-brand__mark" />
        <span className="ds-brand__name">Dekonstrukce státu</span>
      </Link>

      {/* Desktop navigation + theme toggle */}
      <div className="ds-header__right">
        <SiteNav variant="desktop" />
        <span className="ds-header__sep" aria-hidden="true" />
        <ThemeToggle />
      </div>
    </div>

    {/* Compact mobile navigation row — exact 1rlh height */}
    <div className="ds-header__mobile-row">
      <div className="ds-container">
        <SiteNav variant="mobile" />
      </div>
    </div>
  </header>
);
