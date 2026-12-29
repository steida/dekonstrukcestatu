import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import { BANK_ACCOUNT } from "@/lib/payment";
import { ruled } from "@/styles/layout";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import {
  colors,
  fonts,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.sm]: "repeat(2, minmax(0, 1fr))",
    },
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-2"],
    paddingBlockStart: sizes["--v-2"],
  },
  card: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  cardWide: {
    gridColumn: {
      default: null,
      [media.sm]: "1 / -1",
    },
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    alignItems: {
      default: null,
      [media.sm]: "flex-end",
    },
    gap: sizes["--v-1"],
  },
  bar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    justifyContent: "space-between",
    columnGap: "0.75rem",
    marginBlockStart: sizes["--v-1"],
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
  },
  barInline: {
    flexShrink: 0,
    justifyContent: "flex-start",
    columnGap: "1rem",
    marginBlockStart: 0,
    boxShadow: {
      default: "none",
      [media.belowSm]: {
        default: rules["--rule-top"],
        [media.forcedColors]: "none",
      },
    },
    borderTopWidth: {
      default: 0,
      [media.belowSm]: { [media.forcedColors]: "1px" },
    },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
});

export const ArticleFooterCta: FC = () => (
  <Cz>
    <aside
      aria-label="Připomínky, kontakt a podpora výzkumu"
      data-print="none"
      {...stylex.props(ruled.topStrong, styles.root)}
    >
      <div
        data-grid="footer-cta__card"
        {...stylex.props(tile.box, styles.card, styles.cardWide)}
      >
        <div>
          <p
            data-grid="eyebrow"
            {...stylex.props(text.eyebrow, text.eyebrowMuted)}
          >
            Připomínky, námitky a opravy
          </p>
          <p {...stylex.props(text.body, text.bodyMuted)}>
            Našli jste chybu nebo máte námitku? Celý obsah webu je na
            GitHubu&nbsp;– otevřete issue.
          </p>
        </div>
        <div {...stylex.props(ruled.top, styles.bar, styles.barInline)}>
          <ExternalLink
            href="https://github.com/steida/dekonstrukcestatu/issues/new"
            style={[text.bl, text.blLink, link.primary]}
            icon="↗"
          >
            Otevřít GitHub Issue
          </ExternalLink>
          <ExternalLink
            href="https://github.com/steida/dekonstrukcestatu/issues"
            style={[text.bl, text.blLink, link.secondary]}
          >
            Všechny issues
          </ExternalLink>
        </div>
      </div>

      <div
        data-grid="footer-cta__card"
        {...stylex.props(tile.box, styles.card)}
      >
        <div>
          <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
            Podcasty, debaty a přednášky
          </p>
          <p {...stylex.props(text.body, text.bodyMuted)}>
            Chcete mě pozvat do podcastu nebo uspořádat přednášku o dekonstrukci
            státu a&nbsp;daňové reformě?
          </p>
        </div>
        <div {...stylex.props(ruled.top, styles.bar)}>
          <a
            href="mailto:info@dekonstrukcestatu.cz"
            {...stylex.props(
              text.bl,
              text.blLink,
              text.monoSmall,
              link.listItem,
            )}
          >
            info@
            <wbr />
            dekonstrukce
            <wbr />
            statu.cz
          </a>
          <a
            href="/o-autorovi#press-kit"
            {...stylex.props(text.bl, text.blLink, link.primary)}
          >
            Press Kit&#160;<span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div
        data-grid="footer-cta__card"
        {...stylex.props(tile.box, styles.card)}
      >
        <div>
          <p
            data-grid="eyebrow"
            {...stylex.props(text.eyebrow, text.eyebrowMuted)}
          >
            Nezávislý výzkum bez peněz od státu
          </p>
          <p {...stylex.props(text.body, text.bodyMuted)}>
            Projekt vzniká bez jakýchkoli peněz od státu (dotací, veřejných
            grantů i&nbsp;zakázek). Podpořit ho můžete dobrovolným bankovním
            převodem.
          </p>
        </div>
        <div {...stylex.props(ruled.top, styles.bar)}>
          <span {...stylex.props(text.bl, text.monoSmall)}>{BANK_ACCOUNT}</span>
          <a
            href="/podpora"
            {...stylex.props(text.bl, text.blLink, link.primary)}
          >
            QR Platba a údaje&#160;<span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </aside>
  </Cz>
);
