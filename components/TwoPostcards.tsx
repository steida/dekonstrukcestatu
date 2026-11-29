import Link from "next/link";
import type { FC } from "react";
import { PrintPostcardsButton } from "./PrintPostcardsButton";
import { Cz } from "@/components/Cz";

interface TwoPostcardsProps {
  variant?: "simple" | "detailed";
}

export const TwoPostcards: FC<TwoPostcardsProps> = ({
  variant = "simple",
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
        className="ds-postcards postcards-print"
      >
        <div className="ds-postcards__head">
          <div>
            <p className="ds-eyebrow">
              {isDetailed
                ? "Podrobný rozpis řádků s odkazy na doplnění"
                : "Podle modelu Hall–Rabushka · 2 formuláře, 2 parametry (X a Y %)"}
            </p>
            <h2 className="ds-h2">
              {isDetailed
                ? "Dvě pohlednice podrobně"
                : "Celý daňový systém na dvě pohlednice"}
            </h2>
          </div>
          <PrintPostcardsButton />
        </div>

        <div className="ds-postcards__grid">
          {/* Pohlednice 1 — Člověk */}
          <div className="ds-postcard postcard-card">
            <div>
              <div className="ds-postcard__top">
                <div>
                  <p className="ds-eyebrow">Pohlednice 01 · Člověk</p>
                  <h3 className="ds-h3">Mzdy a odměny</h3>
                </div>
                <div className="ds-postcard__stamp">
                  Finanční úřad
                  <br />
                  ČR
                </div>
              </div>

              <ol className="ds-postcard__rows">
                <li className="ds-postcard__row">
                  <span>
                    <span className="ds-postcard__row-num">1.</span>
                    {isDetailed
                      ? "Celkové mzdy a odměny za rok"
                      : "Mzdy a odměny za rok"}
                  </span>
                  <span className="ds-postcard__row-op">
                    {isDetailed ? "Kč" : "+"}
                  </span>
                </li>
                <li className="ds-postcard__row">
                  <span>
                    <span className="ds-postcard__row-num">2.</span>
                    {isDetailed ? (
                      <>
                        Odpočet ročního nezdanitelného minima <strong>X</strong>{" "}
                        (příp. navýšení <strong>X</strong> za každé dítě, viz{" "}
                        <Link
                          href="/danova-reforma/doplneni#9"
                          className="ds-link"
                        >
                          Doplnění #9
                        </Link>
                        )
                      </>
                    ) : (
                      <>
                        Nezdanitelné minimum <strong>X</strong>
                      </>
                    )}
                  </span>
                  <span className="ds-postcard__row-op ds-postcard__row-op--ink">
                    − X
                  </span>
                </li>
                <li className="ds-postcard__row ds-postcard__row--total">
                  <span>
                    <span className="ds-postcard__row-num ds-postcard__row-num--accent">
                      3.
                    </span>
                    {isDetailed
                      ? "Daň ze zbytku nad nulou (řádek 1 − řádek 2)"
                      : "Daň ze zbytku nad nulou"}
                  </span>
                  <span className="ds-postcard__chip">× Y %</span>
                </li>
              </ol>
            </div>

            <div className="ds-postcard__foot">
              <strong className="ds-meta__accent">0 %:</strong> úspory · úroky ·
              dividendy · akcie · Bitcoin · vlastní bydlení · dědictví
            </div>
          </div>

          {/* Pohlednice 2 — Firmy a OSVČ */}
          <div className="ds-postcard ds-postcard--biz postcard-card">
            <div>
              <div className="ds-postcard__top">
                <div>
                  <p className="ds-eyebrow ds-eyebrow--ink-muted">
                    Pohlednice 02 · Firmy a&nbsp;OSVČ
                  </p>
                  <h3 className="ds-h3">Podnikání (cash flow)</h3>
                </div>
                <div className="ds-postcard__stamp">
                  Finanční úřad
                  <br />
                  ČR
                </div>
              </div>

              {isDetailed ? (
                <ol className="ds-postcard__rows">
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">1.</span>
                      Veškeré tržby
                    </span>
                    <span className="ds-postcard__row-op">+</span>
                  </li>
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">2.</span>
                      Nákupy od jiných firem
                    </span>
                    <span className="ds-postcard__row-op ds-postcard__row-op--ink">
                      −
                    </span>
                  </li>
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">3.</span>
                      <strong>100 % investic</strong> hned první rok (ztráta se
                      přenáší, viz{" "}
                      <Link
                        href="/danova-reforma/doplneni#1"
                        className="ds-link"
                      >
                        Doplnění #1
                      </Link>
                      )
                    </span>
                    <span className="ds-postcard__row-op ds-postcard__row-op--ink">
                      −
                    </span>
                  </li>
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">4.</span>
                      Vyplacené mzdy a odměny (vč. vlastní odměny pro X, viz{" "}
                      <Link
                        href="/danova-reforma/doplneni#2"
                        className="ds-link"
                      >
                        Doplnění #2
                      </Link>
                      )
                    </span>
                    <span className="ds-postcard__row-op ds-postcard__row-op--ink">
                      −
                    </span>
                  </li>
                  <li className="ds-postcard__row ds-postcard__row--total">
                    <span>
                      <span className="ds-postcard__row-num ds-postcard__row-op--ink">
                        5.
                      </span>
                      Daň ze zbytku (stejná sazba jako na Pohlednici 1)
                    </span>
                    <span className="ds-postcard__chip ds-postcard__chip--ink">
                      × Y %
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="ds-postcard__rows">
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">1.</span>
                      Tržby za rok
                    </span>
                    <span className="ds-postcard__row-op">+</span>
                  </li>
                  <li className="ds-postcard__row">
                    <span>
                      <span className="ds-postcard__row-num">2.</span>
                      Podnikatelské náklady, investice a mzdy
                    </span>
                    <span className="ds-postcard__row-op ds-postcard__row-op--ink">
                      −
                    </span>
                  </li>
                  <li className="ds-postcard__row ds-postcard__row--total">
                    <span>
                      <span className="ds-postcard__row-num ds-postcard__row-op--ink">
                        3.
                      </span>
                      Daň ze zbytku
                    </span>
                    <span className="ds-postcard__chip ds-postcard__chip--ink">
                      × Y %
                    </span>
                  </li>
                </ol>
              )}
            </div>

            <div className="ds-postcard__foot ds-postcard__foot--muted">
              Bez odpisových skupin · bez hotovostních vratek (karuselů) · bez
              švarcsystému
            </div>
          </div>
        </div>
      </section>
    </Cz>
  );
};
