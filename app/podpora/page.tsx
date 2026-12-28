import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { CopyValue } from "@/components/CopyValue";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import {
  AUTHOR_PERSON_LD,
  buildBreadcrumbList,
  JsonLd,
  ORGANIZATION_LD,
} from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getStaticPageMeta, SITE_URL } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import {
  BANK_ACCOUNT,
  BANK_ACCOUNT_NUMBER,
  BANK_CODE,
  IBAN,
  IBAN_DISPLAY,
  PAYMENT_NOTE,
  paymentQrSvg,
} from "@/lib/payment";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

const PAGE_META = getStaticPageMeta("/podpora");

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META, {
  imageAlt: `Podpořte Dekonstrukci státu – 0 Kč od státu, účet ${BANK_ACCOUNT} a QR Platba`,
});

const styles = stylex.create({
  // The payment card starts with its own heavy rule, one is enough.
  pageHead: {
    paddingBlockEnd: 0,
    boxShadow: "none",
    borderBottomWidth: 0,
  },
  payment: {
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    alignItems: {
      default: null,
      [media.sm]: "center",
    },
    "--box-edge": `inset 0 2px 0 ${colors["--rule-strong"]}`,
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderTopColor: colors["--rule-strong"],
  },
  details: {
    minWidth: 0,
  },
  accountRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "0.75rem",
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
  account: {
    minWidth: 0,
    fontFamily: fonts["--font-mono"],
    fontSize: {
      default: fonts["--ds-step-2"],
      "@media (width >= 24em)": fonts["--ds-step-3"],
    },
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
  },
  facts: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
    marginBlockStart: sizes["--v-1"],
  },
  fact: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    columnGap: "0.5rem",
    rowGap: 0,
  },
  factLabel: {
    color: colors["--ink-faint"],
  },
  factValue: {
    color: colors["--ink"],
  },
  iban: {
    display: "inline-flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "0.5rem",
    rowGap: sizes["--v-1"],
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    fontVariantNumeric: "tabular-nums",
  },
  qrFrame: {
    position: "relative",
    flexShrink: 0,
    alignSelf: {
      default: "flex-start",
      [media.sm]: "center",
    },
    width: `min(calc(${sizes["--v-1"]} * 7), round(down, 100%, 1rlh))`,
    aspectRatio: "1",
    // The SVG carries its own 4-module quiet zone.
    padding: 0,
    // Dark on white in every theme, high contrast included: scanners may not
    // read an inverted code.
    background: "#ffffff",
    forcedColorAdjust: "none",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "rgba(0, 0, 0, 0.15)",
    // Half the top/bottom padding difference of the card, so the QR sits in its visual middle.
    marginBlockStart: {
      default: null,
      [media.sm]: {
        [supports.textBoxTrim]: sizes["--v-1"],
      },
    },
  },
  // Out of flow, the SVG just fills the square. In flow, Safari sized the frame
  // to the SVG's own height, 2px over the aspect ratio, and pushed the page off the grid.
  qr: {
    position: "absolute",
    inset: 0,
    display: "block",
    width: "100%",
    height: "100%",
    shapeRendering: "crispEdges",
  },
  bulletList: {
    listStyleType: "square",
    paddingInlineStart: "1.5rem",
    marginBlockStart: sizes["--v-1"],
  },
  bullet: {
    maxWidth: "none",
    "::marker": {
      color: colors["--accent"],
    },
  },
});

const QR_SVG = paymentQrSvg().replace(
  "<svg ",
  `<svg class="${stylex.props(styles.qr).className}" `,
);

export default function PodporaPage() {
  const page = (
    <div {...stylex.props(layout.page)}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE_URL}/podpora#webpage`,
              url: `${SITE_URL}/podpora`,
              name: "Podpořte Dekonstrukci státu",
              description: PAGE_META.description,
              inLanguage: "cs-CZ",
            },
            ORGANIZATION_LD,
            AUTHOR_PERSON_LD,
            buildBreadcrumbList([
              { name: "Domů", path: "/" },
              { name: "Podpora", path: "/podpora" },
            ]),
          ],
        }}
      />

      <div {...stylex.props(layout.narrow, layout.narrowLeft)}>
        <PageHeader
          eyebrow="Dobrovolná podpora · 0 Kč od státu"
          title="Podpořte Dekonstrukci státu"
          style={styles.pageHead}
          lead="Dekonstrukce státu funguje bez jakýchkoli peněz od státu – bez dotací, veřejných grantů i státních zakázek. Pokud vám analýzy, fact-checky a návrhy reforem dávají smysl, můžete mou práci podpořit dobrovolným bankovním převodem."
        />

        {/* Primary active payment card */}
        <section
          aria-labelledby="bankovni-prevod"
          data-grid="payment"
          {...stylex.props(tile.wideBox, styles.payment)}
        >
          <div {...stylex.props(styles.details)}>
            <h2
              id="bankovni-prevod"
              data-grid="eyebrow"
              {...stylex.props(text.eyebrow, text.eyebrowHeading)}
            >
              Bankovní převod (CZK)
            </h2>

            <div {...stylex.props(styles.accountRow)}>
              <p {...stylex.props(text.bl, styles.account)}>
                <CopyValue text={BANK_ACCOUNT} label="Číslo účtu">
                  {BANK_ACCOUNT_NUMBER}/
                  <wbr />
                  {BANK_CODE}
                </CopyValue>
              </p>
            </div>

            <dl {...stylex.props(styles.facts)}>
              <div {...stylex.props(styles.fact)}>
                <dt {...stylex.props(text.bl, styles.factLabel)}>
                  Majitel účtu:
                </dt>
                <dd {...stylex.props(text.bl, styles.factValue)}>
                  Daniel Steigerwald (soukromý účet)
                </dd>
              </div>
              <div {...stylex.props(styles.fact)}>
                <dt {...stylex.props(text.bl, styles.factLabel)}>IBAN:</dt>
                <dd {...stylex.props(styles.factValue, styles.iban)}>
                  <span {...stylex.props(text.bl)}>
                    <CopyValue text={IBAN} label="IBAN">
                      {IBAN_DISPLAY}
                    </CopyValue>
                  </span>
                </dd>
              </div>
              <div {...stylex.props(styles.fact)}>
                <dt {...stylex.props(text.bl, styles.factLabel)}>Poznámka:</dt>
                <dd {...stylex.props(text.bl, styles.factValue)}>
                  {PAYMENT_NOTE}
                </dd>
              </div>
            </dl>

            <p
              data-grid="eyebrow"
              {...stylex.props(
                text.eyebrow,
                text.eyebrowMuted,
                layout.subblock,
              )}
            >
              Air Bank · QR Platba (SPAYD) · libovolná částka
            </p>
          </div>

          {/* Generated at build time from the IBAN above (lib/payment.ts) */}
          <div
            role="img"
            aria-label={`QR Platba pro bankovní účet ${BANK_ACCOUNT}`}
            data-grid="payment__qr-frame"
            {...stylex.props(styles.qrFrame)}
            dangerouslySetInnerHTML={{ __html: QR_SVG }}
          />
        </section>

        {/* Transparency: what support enables */}
        <section
          aria-labelledby="na-co-podpora-jde"
          {...stylex.props(layout.section)}
        >
          <h2 id="na-co-podpora-jde" {...stylex.props(text.h2)}>
            Co vaše podpora umožňuje
          </h2>
          <ul {...stylex.props(styles.bulletList)}>
            <li {...stylex.props(text.body, styles.bullet)}>
              Čas na hloubkový výzkum, ověřování primárních dat a psaní nových
              publikací i knihy.
            </li>
            <li {...stylex.props(text.body, styles.bullet)}>
              Otevřený web – všechny texty jsou veřejně dostupné pod licencí CC
              BY 4.0 na{" "}
              <ExternalLink
                href="https://github.com/steida/dekonstrukcestatu"
                style={[link.base, link.ink]}
              >
                GitHubu
              </ExternalLink>
              .
            </li>
            <li {...stylex.props(text.body, styles.bullet)}>
              Plnou nezávislost.
            </li>
          </ul>

          <p {...stylex.props(text.body, layout.subblock)}>
            Máte dotaz k podpoře nebo chcete probrat větší dar?
            <br />
            Napište mi na{" "}
            <a
              href="mailto:info@dekonstrukcestatu.cz"
              {...stylex.props(link.base, link.mono)}
            >
              info@
              <wbr {...stylex.props(text.wbrNarrow)} />
              dekonstrukcestatu.cz
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
