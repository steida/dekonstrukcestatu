import Link from "next/link";
import type { FC } from "react";
import { Cz } from "@/components/Cz";
import { BANK_ACCOUNT } from "@/lib/payment";

export const ArticleFooterCta: FC = () => (
  <Cz>
    <aside
      aria-label="Připomínky, kontakt a podpora výzkumu"
      className="ds-footer-cta no-print"
    >
      <div className="ds-footer-cta__card ds-footer-cta__card--wide">
        <div>
          <p className="ds-eyebrow ds-eyebrow--muted">
            Připomínky, námitky a opravy
          </p>
          <p className="ds-body">
            Našli jste chybu nebo máte námitku? Celý obsah webu je na
            GitHubu&nbsp;— otevřete issue.
          </p>
        </div>
        <div className="ds-footer-cta__bar ds-footer-cta__bar--inline">
          <a
            href="https://github.com/steida/dekonstrukcestatu/issues/new"
            target="_blank"
            rel="noopener noreferrer"
            className="ds-card__action-primary ds-bl"
          >
            Otevřít GitHub Issue&#160;<span aria-hidden="true">→</span>
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
          <a
            href="https://github.com/steida/dekonstrukcestatu/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="ds-links-list__a ds-bl"
          >
            Všechny issues
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
        </div>
      </div>

      <div className="ds-footer-cta__card">
        <div>
          <p className="ds-eyebrow">Podcasty, debaty a přednášky</p>
          <p className="ds-body">
            Chcete mě pozvat do podcastu nebo uspořádat přednášku o dekonstrukci
            státu a&nbsp;daňové reformě?
          </p>
        </div>
        <div className="ds-footer-cta__bar">
          <a
            href="mailto:daniel@steigerwald.cz"
            className="ds-links-list__a ds-footer__link--mono ds-bl"
          >
            daniel@steigerwald.cz
          </a>
          <Link href="/o-autorovi" className="ds-card__action-primary ds-bl">
            Press Kit&#160;<span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="ds-footer-cta__card">
        <div>
          <p className="ds-eyebrow ds-eyebrow--muted">
            Nezávislý výzkum bez peněz od státu
          </p>
          <p className="ds-body">
            Projekt vzniká bez jakýchkoli peněz od státu (dotací, veřejných
            grantů i&nbsp;zakázek). Podpořit ho můžete dobrovolným bankovním
            převodem.
          </p>
        </div>
        <div className="ds-footer-cta__bar">
          <span className="ds-footer__link--mono ds-body--ink ds-bl">
            {BANK_ACCOUNT}
          </span>
          <Link href="/podpora" className="ds-card__action-primary ds-bl">
            QR Platba a údaje&#160;<span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </aside>
  </Cz>
);
