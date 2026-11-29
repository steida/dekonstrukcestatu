import Link from "next/link";
import type { FC } from "react";

export const SiteFooter: FC = () => (
  <footer className="ds-footer no-print">
    <div className="ds-container ds-footer__inner">
      <div className="ds-footer__brand">
        <Link
          href="/o-autorovi"
          className="ds-footer__link ds-footer__link--author"
        >
          Daniel Steigerwald
        </Link>
        <span aria-hidden="true" data-grid-dot="true" className="ds-footer__dot">
          ·
        </span>
        <a
          href="https://creativecommons.org/licenses/by/4.0/deed.cs"
          target="_blank"
          rel="noopener noreferrer"
          className="ds-footer__link ds-footer__link--mono"
        >
          CC BY 4.0
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
      </div>

      <nav aria-label="Odkazy v patičce" className="ds-footer__nav">
        <a
          href="https://x.com/steidacz"
          target="_blank"
          rel="noopener noreferrer"
          className="ds-footer__link"
        >
          X (@steidacz)
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
        <a
          href="https://github.com/steida/dekonstrukcestatu"
          target="_blank"
          rel="noopener noreferrer"
          className="ds-footer__link"
        >
          GitHub
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
        <a
          href="https://github.com/steida/dekonstrukcestatu/issues"
          target="_blank"
          rel="noopener noreferrer"
          className="ds-footer__link"
        >
          Issues
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
        <a href="/rss.xml" className="ds-footer__link ds-footer__link--mono">
          RSS
        </a>
      </nav>
    </div>
  </footer>
);
