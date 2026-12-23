import type { FC } from "react";
import { ExternalLink } from "./ExternalLink";

export const SiteFooter: FC = () => (
  <footer className="ds-footer no-print">
    <div className="ds-container ds-footer__inner">
      <div className="ds-footer__brand">
        <a href="/o-autorovi" className="ds-footer__link ds-footer__link--author ds-bl">
          Daniel Steigerwald
        </a>
        <span aria-hidden="true" data-grid-dot="true" className="ds-footer__dot ds-bl">
          ·
        </span>
        <ExternalLink
          href="https://creativecommons.org/licenses/by/4.0/deed.cs"
          className="ds-footer__link ds-footer__link--mono ds-bl"
          icon={null}
        >
          CC BY 4.0
        </ExternalLink>
      </div>

      <nav aria-label="Odkazy v patičce" className="ds-footer__nav">
        <a href="/novinky" className="ds-footer__link ds-bl">
          Novinky
        </a>
        <ExternalLink
          href="https://x.com/dekonstrukcecz"
          className="ds-footer__link ds-footer__link--compact ds-bl"
          icon={null}
        >
          X<span className="sr-only"> (@dekonstrukcecz)</span>
        </ExternalLink>
        <ExternalLink
          href="https://github.com/steida/dekonstrukcestatu"
          className="ds-footer__link ds-bl"
          icon={null}
        >
          GitHub
        </ExternalLink>
        <ExternalLink
          href="https://github.com/steida/dekonstrukcestatu/issues"
          className="ds-footer__link ds-bl"
          icon={null}
        >
          Issues
        </ExternalLink>
        <a href="/rss.xml" className="ds-footer__link ds-footer__link--mono ds-bl">
          RSS
        </a>
      </nav>
    </div>
  </footer>
);
