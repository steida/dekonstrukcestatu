import type { Metadata } from "next";
import Link from "next/link";
import { CopyValue } from "@/components/CopyValue";
import { JsonLd, ORGANIZATION_LD } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";
import {
  BANK_ACCOUNT,
  BANK_ACCOUNT_NUMBER,
  BANK_CODE,
  IBAN,
  IBAN_DISPLAY,
  PAYMENT_NOTE,
  paymentQrSvg,
} from "@/lib/payment";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: "/podpora",
  title: "Podpora",
  description:
    "Podpořte nezávislý výzkum think-tanku Dekonstrukce státu. Fungujeme bez jakýchkoli státních dotací, grantů i zakázek — dobrovolný bankovní převod a QR Platba.",
  image: "/images/og-podpora.png",
  imageAlt: `Podpořte Dekonstrukci státu — 0 Kč od státu, účet ${BANK_ACCOUNT} a QR Platba`,
});

export default function PodporaPage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE_URL}/podpora#webpage`,
              url: `${SITE_URL}/podpora`,
              name: "Podpořte Dekonstrukci státu",
              description:
                "Dobrovolná podpora nezávislého think-tanku Dekonstrukce státu bez jakýchkoli peněz od státu.",
              inLanguage: "cs-CZ",
            },
            ORGANIZATION_LD,
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Domů",
                  item: SITE_URL,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Podpora",
                  item: `${SITE_URL}/podpora`,
                },
              ],
            },
          ],
        }}
      />

      <div className="ds-narrow ds-narrow--left">
        <header className="ds-page-head">
          <p className="ds-eyebrow">Dobrovolná podpora · 0 Kč od státu</p>
          <h1 className="ds-h1">Podpořte Dekonstrukci státu</h1>
          <p className="ds-lead ds-lead--muted">
            Dekonstrukce státu funguje bez jakýchkoli peněz od státu — bez
            dotací, veřejných grantů i státních zakázek. Pokud vám analýzy,
            fact-checky a návrhy reforem dávají smysl, můžete mou práci podpořit
            dobrovolným bankovním převodem.
          </p>
        </header>

        {/* Primary active payment card */}
        <section aria-labelledby="bankovni-prevod" className="ds-payment">
          <div className="ds-payment__details">
            <h2 id="bankovni-prevod" className="ds-eyebrow">
              Bankovní převod (CZK)
            </h2>

            <div className="ds-payment__account-row">
              <p className="ds-payment__account ds-bl">
                <CopyValue text={BANK_ACCOUNT} label="Číslo účtu">
                  {BANK_ACCOUNT_NUMBER}/
                  <wbr />
                  {BANK_CODE}
                </CopyValue>
              </p>
            </div>

            <dl className="ds-payment__dl">
              <div className="ds-payment__dl-row">
                <dt className="ds-payment__dt ds-bl">Majitel účtu:</dt>
                <dd className="ds-payment__dd ds-bl">
                  Daniel Steigerwald (soukromý účet)
                </dd>
              </div>
              <div className="ds-payment__dl-row">
                <dt className="ds-payment__dt ds-bl">IBAN:</dt>
                <dd className="ds-payment__dd ds-payment__iban-row">
                  <span className="ds-bl">
                    <CopyValue text={IBAN} label="IBAN">
                      {IBAN_DISPLAY}
                    </CopyValue>
                  </span>
                </dd>
              </div>
              <div className="ds-payment__dl-row">
                <dt className="ds-payment__dt ds-bl">Poznámka:</dt>
                <dd className="ds-payment__dd ds-bl">{PAYMENT_NOTE}</dd>
              </div>
            </dl>

            <p className="ds-eyebrow ds-eyebrow--muted ds-subblock">
              Air Bank · QR Platba (SPAYD) · libovolná částka
            </p>
          </div>

          {/* Generated at build time from the IBAN above (lib/payment.ts) */}
          <div
            role="img"
            aria-label={`QR Platba pro bankovní účet ${BANK_ACCOUNT}`}
            className="ds-payment__qr-frame"
            dangerouslySetInnerHTML={{ __html: paymentQrSvg() }}
          />
        </section>

        {/* Transparency: what support enables */}
        <section
          aria-labelledby="na-co-podpora-jde"
          className="ds-section ds-section--ruled"
        >
          <h2 id="na-co-podpora-jde" className="ds-h2">
            Co vaše podpora umožňuje
          </h2>
          <ul className="ds-bullet-list">
            <li className="ds-body">
              Čas na hloubkový výzkum, ověřování primárních dat a psaní nových
              publikací i knihy.
            </li>
            <li className="ds-body">
              Otevřený web — všechny texty jsou veřejně dostupné pod licencí CC
              BY 4.0 na{" "}
              <a
                href="https://github.com/steida/dekonstrukcestatu"
                target="_blank"
                rel="noopener noreferrer"
                className="ds-link ds-link--ink"
              >
                GitHubu&#160;<span aria-hidden="true">↗</span>
                <span className="sr-only"> (otevře se v novém okně)</span>
              </a>
              .
            </li>
            <li className="ds-body">Plnou nezávislost.</li>
          </ul>

          <p className="ds-body ds-subblock">
            Máte dotaz k podpoře nebo chcete probrat větší dar? Napište mi přímo
            na{" "}
            <a
              href="mailto:daniel@steigerwald.cz"
              className="ds-link ds-link--mono"
            >
              daniel@steigerwald.cz
            </a>
            .
          </p>
        </section>

        <nav aria-label="Navigace" className="ds-bottom-nav no-print">
          <Link href="/" className="ds-card__action-primary ds-bl">
            <span aria-hidden="true">←</span> Zpět na úvod
          </Link>
          <Link href="/publikace" className="ds-card__action-primary ds-bl">
            Publikace a výzkum <span aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
