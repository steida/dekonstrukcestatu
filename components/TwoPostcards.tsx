import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { Cz } from "@/components/Cz";
import { PostcardHead } from "@/components/PostcardHead";
import { link } from "@/styles/link";
import { postcard } from "@/styles/postcard";
import { text } from "@/styles/text";
import {
  colors,
  fonts,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

const styles = stylex.create({
  root: {
    marginBlock: sizes["--v-2"],
    paddingBlock: sizes["--v-1"],
    boxShadow: {
      default: `${rules["--rule-top-strong"]}, ${rules["--rule-under-strong"]}`,
      [media.printOrForcedColors]: "none",
    },
    borderBlockWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderBlockStyle: "solid",
    borderBlockColor: colors["--rule-strong"],
  },
  head: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
  },
  grid: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "repeat(2, minmax(0, 1fr))",
    },
  },
  row: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "0.75rem",
    lineHeight: sizes["--v-1"],
  },
  rowRuled: {
    boxShadow: {
      default: `0 calc(round(up, 0.25em, 1px) - 1px) 0 ${colors["--surface-elevated"]}, 0 round(up, 0.25em, 1px) 0 ${colors["--border"]}`,
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
  },
  rowTotal: {
    fontWeight: 600,
  },
  // Locks the text of a row directly onto the 1rlh baseline grid.
  cell: {
    textBox: "trim-both cap alphabetic",
    paddingBlockStart: {
      default: null,
      [supports.textBoxTrim]: sizes["--bl-lock"],
    },
    height: {
      default: null,
      [supports.textBoxTrim]: sizes["--bl-snap"],
    },
  },
  number: {
    marginInlineEnd: "0.5rem",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1,
    color: colors["--ink-faint"],
  },
  numberAccent: {
    color: colors["--accent"],
  },
  sign: {
    flexShrink: 0,
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
  chip: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    height: "1.5rem",
    marginBlockStart: {
      default: "calc((1rlh - 1.5rem) / 2)",
      [supports.textBoxTrim]: "calc(1rlh - 1.5rem)",
    },
    paddingInline: "0.5rem",
    borderWidth: {
      default: 0,
      [media.print]: "1px",
      [media.screenForcedColors]: "1px",
    },
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.print]: "#000000",
      [media.screenForcedColors]: "CanvasText",
    },
    background: {
      default: colors["--accent"],
      [media.print]: "transparent",
    },
    color: {
      default: colors["--bg"],
      [media.print]: "#000000",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: 1,
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
  },
  chipInk: {
    background: {
      default: colors["--ink"],
      [media.print]: "transparent",
    },
  },
  link: {
    textDecoration: {
      default: "underline",
      [media.print]: "none !important",
    },
  },
  foot: {
    marginBlockStart: sizes["--v-1"],
    paddingBlockStart: {
      default: "0.5rlh",
      [supports.textBoxTrim]: sizes["--bl-lock"],
    },
    paddingBlockEnd: {
      default: "0.5rlh",
      [supports.textBoxTrim]: sizes["--v-1"],
    },
    paddingInline: "0.75rem",
    height: {
      default: null,
      [supports.textBoxTrim]: sizes["--bl-snap"],
    },
    borderWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    background: colors["--accent-soft"],
    boxShadow: {
      default: `inset 0 0 0 1px color-mix(in srgb, ${colors["--accent"]} 40%, transparent)`,
      [media.printOrForcedColors]: "none",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
    color: colors["--ink"],
    textBox: "trim-both cap alphabetic",
  },
  footMuted: {
    background: colors["--surface"],
    boxShadow: {
      default: rules["--rule-box"],
      [media.printOrForcedColors]: "none",
    },
    color: colors["--ink-muted"],
  },
});

interface TwoPostcardsProps {
  variant?: "simple" | "detailed";
  style?: Styles;
}

/** One line of a postcard. */
const Row: FC<{
  children: ReactNode;
  number: string;
  sign: string;
  total?: boolean;
  /** The postcard of businesses. */
  biz?: boolean;
}> = ({ children, number, sign, total = false, biz = false }) => (
  <li {...stylex.props(styles.row, total ? styles.rowTotal : styles.rowRuled)}>
    <span {...stylex.props(styles.cell)}>
      <span
        {...stylex.props(
          styles.number,
          total && (biz ? text.strong : styles.numberAccent),
        )}
      >
        {number}
      </span>
      <Cz>{children}</Cz>
    </span>
    <span
      {...stylex.props(
        total
          ? [styles.chip, biz && styles.chipInk]
          : [styles.cell, styles.sign, sign !== "+" && text.strong],
      )}
    >
      <Cz>{sign}</Cz>
    </span>
  </li>
);

export const TwoPostcards: FC<TwoPostcardsProps> = ({
  variant = "simple",
  style,
}) => {
  const isDetailed = variant === "detailed";

  return (
    <Cz>
      <section
        aria-label={
          isDetailed
            ? "Podrobný rozpis obou daňových pohlednic"
            : "Celý daňový systém na dvě pohlednice"
        }
        {...stylex.props(styles.root, style)}
      >
        <div {...stylex.props(styles.head)}>
          <div>
            <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
              {isDetailed
                ? "Podrobný rozpis řádků s odkazy na doplnění"
                : "Podle modelu Hall–Rabushka · 2 formuláře, 2 parametry (X a Y %)"}
            </p>
            <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
              {isDetailed
                ? "Dvě pohlednice podrobně"
                : "Celý daňový systém na dvě pohlednice"}
            </h2>
          </div>
        </div>

        <div {...stylex.props(postcard.grid, styles.grid)}>
          {/* Pohlednice 1 – Člověk */}
          <div data-grid="postcard" {...stylex.props(postcard.card)}>
            <div>
              <PostcardHead
                eyebrow="Pohlednice 01 · Člověk"
                title={<>Mzdy a&nbsp;odměny</>}
                headingAs="h3"
              />

              <ol {...stylex.props(postcard.rows)}>
                <Row number="1." sign="+">
                  {isDetailed
                    ? "Celkové mzdy a odměny za rok"
                    : "Mzdy a odměny za rok"}
                </Row>
                <Row number="2." sign="− X">
                  {isDetailed ? (
                    <>
                      Odpočet ročního nezdanitelného minima <strong>X</strong>{" "}
                      (příp. navýšení <strong>X</strong> za každé dítě, viz{" "}
                      <a
                        href="/danova-reforma/doplneni#9"
                        {...stylex.props(link.base, styles.link)}
                      >
                        Doplnění #9
                      </a>
                      )
                    </>
                  ) : (
                    <>
                      Nezdanitelné minimum <strong>X</strong>
                    </>
                  )}
                </Row>
                <Row number="3." sign="× Y %" total>
                  {isDetailed
                    ? "Daň ze zbytku nad nulou (řádek 1 − řádek 2)"
                    : "Daň ze zbytku nad nulou"}
                </Row>
              </ol>
            </div>

            <div data-grid="postcard__foot" {...stylex.props(styles.foot)}>
              <strong {...stylex.props(text.metaAccent)}>0 %:</strong> úspory ·
              úroky · dividendy · akcie · kryptoaktiva · vlastní bydlení ·
              dědictví
            </div>
          </div>

          {/* Pohlednice 2 – Firmy a OSVČ */}
          <div
            data-grid="postcard"
            {...stylex.props(postcard.card, postcard.cardBiz)}
          >
            <div>
              <PostcardHead
                eyebrow={<>Pohlednice 02 · Firmy a&nbsp;OSVČ</>}
                title="Podnikání (cash flow)"
                headingAs="h3"
                biz
              />

              {isDetailed ? (
                <ol {...stylex.props(postcard.rows)}>
                  <Row number="1." sign="+">
                    Veškeré tržby
                  </Row>
                  <Row number="2." sign="−">
                    Nákupy od dodavatelů
                  </Row>
                  <Row number="3." sign="−">
                    <strong>100 % investic</strong> hned první rok (ztráta se
                    přenáší, viz{" "}
                    <a
                      href="/danova-reforma/doplneni#1"
                      {...stylex.props(link.base, styles.link)}
                    >
                      Doplnění #1
                    </a>
                    )
                  </Row>
                  <Row number="4." sign="−">
                    Vyplacené mzdy a odměny (vč. vlastní odměny pro X, viz{" "}
                    <a
                      href="/danova-reforma/doplneni#2"
                      {...stylex.props(link.base, styles.link)}
                    >
                      Doplnění #2
                    </a>
                    )
                  </Row>
                  <Row number="5." sign="× Y %" total biz>
                    Daň ze zbytku (stejná sazba jako na Pohlednici 1)
                  </Row>
                </ol>
              ) : (
                <ol {...stylex.props(postcard.rows)}>
                  <Row number="1." sign="+">
                    Tržby za rok
                  </Row>
                  <Row number="2." sign="−">
                    Podnikatelské náklady, investice a mzdy
                  </Row>
                  <Row number="3." sign="× Y %" total biz>
                    Daň ze zbytku
                  </Row>
                </ol>
              )}
            </div>

            <div
              data-grid="postcard__foot postcard__foot--muted"
              {...stylex.props(styles.foot, styles.footMuted)}
            >
              Bez odpisových skupin · bez hotovostních vratek (karuselů) · bez
              švarcsystému
            </div>
          </div>
        </div>
      </section>
    </Cz>
  );
};
