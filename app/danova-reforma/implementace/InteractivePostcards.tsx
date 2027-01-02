"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PostcardHead } from "@/components/PostcardHead";
import { NBSP, czechNbsp } from "@/lib/czech-typography";
import { CALCULATOR_SECTIONS } from "@/lib/implementace-sections";
import type {
  MacroBudgetResult,
  SevenNumberConfig,
} from "@/lib/tax-reform-model/types";
import { calcSection } from "./calcSection";
import { layout, link, postcard, text } from "@/styles/design";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

interface InteractivePostcardsProps {
  config: SevenNumberConfig;
  macro: MacroBudgetResult;
  childrenCount: number;
  onChildrenChange: (children: number) => void;
  introContent?: ReactNode;
  bridgeContent: ReactNode;
}

export const MAX_CHILDREN = 4;

const DEFAULT_PERSON_WAGE = 750_000;
const DEFAULT_BIZ_REVENUE = 5_000_000;
const DEFAULT_BIZ_SUPPLIERS = 1_800_000;
const DEFAULT_BIZ_INVESTMENTS = 600_000;
const DEFAULT_BIZ_WAGES = 1_800_000;

export function fmtInt(n: number): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return rounded < 0 ? `−${abs}` : abs;
}

export function fmtKc(n: number): string {
  return `${fmtInt(n)}${NBSP}Kč`;
}

export function fmtPct(v: number, decimals = 1): string {
  return `${v
    .toFixed(decimals)
    .replace(/^-(?=0(\.0+)?$)/, "")
    .replace(".", ",")}${NBSP}%`;
}

export function fmtCleanDec(v: number, decimals = 1): string {
  return v.toFixed(decimals).replace(/\.0+$/, "").replace(".", ",");
}

interface MoneyInputProps {
  id: string;
  label?: string;
  style?: Styles;
  value: number;
  step?: number;
  max?: number;
  readOnly?: boolean;
  onChange: (next: number) => void;
}

const TRAILING_DOT_DECIMAL_RE = /\.(?:\d{0,2}|[-–]{1,2})?(?=\D*$)/;

function parseWholeCzk(
  raw: string,
  max: number,
  treatDotAsDecimal: boolean,
): { isEmpty: boolean; value: number } {
  const trimmed = raw.trim();
  if (trimmed === "") return { isEmpty: true, value: 0 };
  // V češtině je čárka vždy desetinný oddělovač: ignorujeme ji i vše za ní.
  let wholePart = trimmed.split(",")[0] ?? "";
  if (treatDotAsDecimal) {
    wholePart = wholePart.split(".")[0] ?? "";
  } else {
    wholePart = wholePart.replace(TRAILING_DOT_DECIMAL_RE, "");
  }
  const digits = wholePart.replace(/[^\d]/g, "");
  if (digits === "") return { isEmpty: true, value: 0 };
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed)) return { isEmpty: true, value: 0 };
  return { isEmpty: false, value: Math.min(max, Math.max(0, parsed)) };
}

function formatDigitGroups(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

function caretOffsetForDigits(formatted: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (formatted[i] >= "0" && formatted[i] <= "9") {
      seen += 1;
      if (seen === digitCount) return i + 1;
    }
  }
  return formatted.length;
}

export const MoneyInput: FC<MoneyInputProps> = ({
  id,
  label,
  style = styles.input,
  value,
  step = 50_000,
  max = 999_000_000,
  readOnly = false,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaretDigitsRef = useRef<number | null>(null);
  const lastAppliedTickRef = useRef(0);
  const [isEmpty, setIsEmpty] = useState(false);
  const [editDraft, setEditDraft] = useState<string | null>(null);
  const [caretTick, setCaretTick] = useState(0);

  const displayValue =
    editDraft !== null ? editDraft : isEmpty ? "" : fmtInt(value);

  useLayoutEffect(() => {
    if (caretTick === lastAppliedTickRef.current) return;
    lastAppliedTickRef.current = caretTick;
    const targetDigits = pendingCaretDigitsRef.current;
    if (targetDigits === null) return;
    pendingCaretDigitsRef.current = null;
    const el = inputRef.current;
    if (!el || document.activeElement !== el) return;
    const pos = caretOffsetForDigits(displayValue, targetDigits);
    el.setSelectionRange(pos, pos);
  }, [displayValue, caretTick]);

  const applyDigits = (digits: string, digitsBeforeCaret: number) => {
    if (digits === "") {
      setEditDraft(null);
      setIsEmpty(true);
      pendingCaretDigitsRef.current = 0;
      setCaretTick((t) => t + 1);
      onChange(0);
      return;
    }
    setIsEmpty(false);
    const parsed = Number.parseInt(digits, 10);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(max, Math.max(0, parsed));

    // Zachovej vedoucí nuly během psaní (např. 200 000 → smazání „2“ → 00 000 → dopsání „4“ → 400 000),
    // kromě případu, kdy bylo v poli jen „0“ a uživatel dopisuje za ni („04“ → „4“).
    const maxDigitsLen = String(max).length;
    const keepLeadingZeros =
      digits.length > 1 &&
      digits.startsWith("0") &&
      parsed <= max &&
      !(displayValue === "0" && digitsBeforeCaret === digits.length);

    if (keepLeadingZeros) {
      const cappedDigits = digits.slice(0, maxDigitsLen);
      setEditDraft(formatDigitGroups(cappedDigits));
      pendingCaretDigitsRef.current = Math.min(
        cappedDigits.length,
        digitsBeforeCaret,
      );
      setCaretTick((t) => t + 1);
      onChange(clamped);
      return;
    }

    setEditDraft(null);
    const normalizedLen = String(clamped).length;
    const leadingZeros =
      parsed === 0
        ? Math.max(0, digits.length - 1)
        : (digits.match(/^0+/)?.[0].length ?? 0);
    pendingCaretDigitsRef.current = Math.max(
      0,
      Math.min(normalizedLen, digitsBeforeCaret - leadingZeros),
    );
    setCaretTick((t) => t + 1);
    onChange(clamped);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta =
        (e.shiftKey ? step * 2 : step) * (e.key === "ArrowUp" ? 1 : -1);
      const next = Math.min(max, Math.max(0, value + delta));
      setEditDraft(null);
      setIsEmpty(false);
      pendingCaretDigitsRef.current = String(next).length;
      setCaretTick((t) => t + 1);
      onChange(next);
      return;
    }

    if (editDraft !== null && /[.,]/.test(editDraft)) return;

    // Backspace / Delete directly adjacent to a thousands separator space
    // deletes the adjacent digit instead of getting stuck on the NBSP.
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === null || end === null || start !== end) return;

    if (e.key === "Backspace" && start > 0 && el.value[start - 1] === NBSP) {
      e.preventDefault();
      const digitsBefore = el.value
        .slice(0, start)
        .replace(/[^\d]/g, "").length;
      if (digitsBefore <= 0) return;
      const allDigits = el.value.replace(/[^\d]/g, "");
      const nextDigits =
        allDigits.slice(0, digitsBefore - 1) + allDigits.slice(digitsBefore);
      applyDigits(nextDigits, digitsBefore - 1);
    } else if (
      e.key === "Delete" &&
      start < el.value.length &&
      el.value[start] === NBSP
    ) {
      e.preventDefault();
      const digitsBefore = el.value
        .slice(0, start)
        .replace(/[^\d]/g, "").length;
      const allDigits = el.value.replace(/[^\d]/g, "");
      if (digitsBefore >= allDigits.length) return;
      const nextDigits =
        allDigits.slice(0, digitsBefore) + allDigits.slice(digitsBefore + 1);
      applyDigits(nextDigits, digitsBefore);
    }
  };

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      readOnly={readOnly}
      aria-label={label}
      data-grid="input"
      value={displayValue}
      onFocus={(e) => {
        // WebKit's FrameSelection::revealSelection ignores scroll-margin-top on text inputs,
        // leaving them behind the sticky calculator dock on Shift+Tab.
        e.currentTarget.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: "instant",
        });
      }}
      onBlur={() => {
        setEditDraft(null);
        setIsEmpty(false);
      }}
      onKeyDown={handleKeyDown}
      onChange={(e) => {
        if (readOnly) return;
        const raw = e.target.value;
        const wasDotDecimal = editDraft !== null && editDraft.includes(".");
        const hasDecimalDraft =
          raw.includes(",") ||
          (wasDotDecimal && raw.includes(".")) ||
          TRAILING_DOT_DECIMAL_RE.test(raw);
        if (hasDecimalDraft) {
          setEditDraft(raw);
          const parsed = parseWholeCzk(raw, max, wasDotDecimal);
          setIsEmpty(parsed.isEmpty);
          onChange(parsed.value);
          return;
        }
        const caret = e.target.selectionStart ?? raw.length;
        const digitsBeforeCaret = raw
          .slice(0, caret)
          .replace(/[^\d]/g, "").length;
        const digits = raw.replace(/[^\d]/g, "");
        applyDigits(digits, digitsBeforeCaret);
      }}
      {...stylex.props(style)}
    />
  );
};

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

/** One line of a postcard. */
const Row: FC<{
  /** The label. */
  children: ReactNode;
  number?: string;
  sign?: "+" | "−" | "=";
  amount?: string;
  /** An input in place of the amount. */
  field?: ReactNode;
  /** The input that the label belongs to. */
  inputId?: string;
  labelId?: string;
  total?: boolean;
  /** Counts for nothing now. */
  inactive?: boolean;
  gapTop?: boolean;
  labelStyle?: Styles;
  amountStyle?: Styles;
}> = ({
  children,
  number,
  sign,
  amount,
  field,
  inputId,
  labelId,
  total = false,
  inactive = false,
  gapTop = false,
  labelStyle,
  amountStyle,
}) => {
  const Label = inputId ? "label" : "span";
  return (
    <li {...stylex.props(styles.row, gapTop && styles.rowGapTop)}>
      <span
        {...stylex.props(styles.cell, styles.number)}
        aria-hidden={number === undefined ? true : undefined}
      >
        {number}
      </span>
      <Label
        id={labelId}
        htmlFor={inputId}
        {...stylex.props(
          styles.cell,
          styles.label,
          total && styles.labelTotal,
          inactive && styles.inactive,
          labelStyle,
        )}
      >
        {children}
      </Label>
      <span
        {...stylex.props(styles.cell, styles.sign, inactive && styles.inactive)}
        aria-hidden="true"
      >
        {sign}
      </span>
      {field ?? (
        <span
          {...stylex.props(
            styles.cell,
            styles.value,
            total && styles.valueTotal,
            amountStyle,
            inactive && styles.inactive,
          )}
        >
          {amount}
        </span>
      )}
    </li>
  );
};

export const InteractivePostcards: FC<InteractivePostcardsProps> = ({
  config,
  macro,
  childrenCount,
  onChildrenChange,
  introContent,
  bridgeContent,
}) => {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated,
  );

  const [personWage, setPersonWage] = useState<number>(DEFAULT_PERSON_WAGE);
  const [bizRevenue, setBizRevenue] = useState<number>(DEFAULT_BIZ_REVENUE);
  const [bizSuppliers, setBizSuppliers] = useState<number>(
    DEFAULT_BIZ_SUPPLIERS,
  );
  const [bizInvestments, setBizInvestments] = useState<number>(
    DEFAULT_BIZ_INVESTMENTS,
  );
  const [bizWages, setBizWages] = useState<number>(DEFAULT_BIZ_WAGES);

  const yPct = Math.round(config.yRate * 100);
  const penPct = Math.round(config.pensionTaxRate * 100);
  const isSteadyState = config.pensionTaxRate <= 0;

  // Pohlednice 01 — Člověk (shodné vzorce jako engine.ts)
  const clampedChildren = Math.min(
    MAX_CHILDREN,
    Math.max(0, Math.round(childrenCount)),
  );
  const canRemoveChild = hydrated && clampedChildren > 0;
  const canAddChild = hydrated && clampedChildren < MAX_CHILDREN;
  const workerXYearly = config.xWorkerYearly;
  const childrenXYearly = clampedChildren * config.xChildYearly;
  const totalXForY = workerXYearly + childrenXYearly;
  const personBaseY = Math.max(0, personWage - totalXForY);
  const personTaxY = Math.round(personBaseY * config.yRate);
  const personBasePen = Math.max(0, personWage - workerXYearly);
  const personTaxPen = isSteadyState
    ? 0
    : Math.round(personBasePen * config.pensionTaxRate);
  const personTotalTax = personTaxY + personTaxPen;
  const personHealthYearly = Math.round(
    (config.healthAdultMonthly +
      clampedChildren * macro.healthcare.childMonthlyCzk) *
      12,
  );
  const personNetYearly = personWage - personTotalTax - personHealthYearly;
  const personNetMonthly = Math.round(personNetYearly / 12);

  // Pohlednice 02 — Podnikání (cash flow)
  const bizNetBeforeTax = bizRevenue - bizSuppliers - bizInvestments - bizWages;
  const bizTax =
    bizNetBeforeTax > 0 ? Math.round(bizNetBeforeTax * config.yRate) : 0;
  const bizAfterTax = bizNetBeforeTax - bizTax;
  const sroWithholdingPct = macro.sroNeutralWithholdingRate * 100;

  const childrenWord =
    clampedChildren === 1
      ? "dítě"
      : clampedChildren >= 2 && clampedChildren <= 4
        ? "děti"
        : "dětí";
  const childrenLabel = `${clampedChildren}${NBSP}${childrenWord}`;

  return (
    <div {...stylex.props(calcSection.block)}>
      <section
        id={CALCULATOR_SECTIONS.postcards.id}
        aria-labelledby="pohlednice-priznani-nadpis"
        {...stylex.props(calcSection.belowDock, styles.root)}
      >
        <span
          id="okruh-03"
          {...stylex.props(layout.anchorSpan, calcSection.belowDock)}
          aria-hidden="true"
        />
        <div {...stylex.props(calcSection.blockHead)}>
          <h3
            id="pohlednice-priznani-nadpis"
            {...stylex.props(text.h3, styles.heading, calcSection.belowDock)}
          >
            {CALCULATOR_SECTIONS.postcards.text}
          </h3>
          <span data-grid="meta" {...stylex.props(text.meta)}>
            {czechNbsp("Roční čísla v Kč podle táhel výše")}
          </span>
        </div>

        {introContent && (
          <p {...stylex.props(text.body, calcSection.intro)}>{introContent}</p>
        )}

        <div {...stylex.props(postcard.grid, styles.grid)}>
          {/* Sloupec 1: Pohlednice 01 — Člověk + řádek pod pohlednicí */}
          <div {...stylex.props(styles.column)}>
            <div
              data-grid="postcard"
              {...stylex.props(postcard.card, styles.card)}
            >
              <div>
                <PostcardHead
                  eyebrow="Pohlednice 01 · Člověk"
                  title={<>Mzdy a{NBSP}odměny</>}
                  headingAs="h4"
                />

                <ol {...stylex.props(postcard.rows, styles.rows)}>
                  <Row
                    number="1."
                    sign="+"
                    inputId="pc-person-wage"
                    field={
                      <MoneyInput
                        id="pc-person-wage"
                        label="Mzdy a odměny za rok v korunách"
                        value={personWage}
                        step={50_000}
                        readOnly={!hydrated}
                        onChange={setPersonWage}
                      />
                    }
                  >
                    Mzdy a{NBSP}odměny
                  </Row>

                  <Row
                    number="2."
                    labelId="pc-children-label"
                    labelStyle={calcSection.belowDock}
                    field={
                      <div
                        data-grid="pc-stepper"
                        {...stylex.props(styles.stepper)}
                        role="group"
                        aria-labelledby="pc-children-label"
                      >
                        <button
                          type="button"
                          {...stylex.props(
                            styles.stepButton,
                            canRemoveChild
                              ? styles.stepButtonOn
                              : styles.stepButtonOff,
                          )}
                          aria-label="Odebrat dítě"
                          disabled={!hydrated}
                          aria-disabled={!canRemoveChild}
                          onClick={() => {
                            if (!canRemoveChild) return;
                            onChildrenChange(Math.max(0, clampedChildren - 1));
                          }}
                        >
                          −
                        </button>
                        <span
                          {...stylex.props(
                            styles.cell,
                            styles.stepValue,
                            clampedChildren === 0 && styles.inactive,
                          )}
                          aria-live="polite"
                          aria-atomic="true"
                        >
                          <span aria-hidden="true">{clampedChildren}</span>
                          <span {...stylex.props(text.srOnly)}>
                            {childrenLabel}
                          </span>
                        </span>
                        <button
                          type="button"
                          {...stylex.props(
                            styles.stepButton,
                            canAddChild
                              ? styles.stepButtonOn
                              : styles.stepButtonOff,
                          )}
                          aria-label="Přidat dítě"
                          disabled={!hydrated}
                          aria-disabled={!canAddChild}
                          onClick={() => {
                            if (!canAddChild) return;
                            onChildrenChange(
                              Math.min(MAX_CHILDREN, clampedChildren + 1),
                            );
                          }}
                        >
                          +
                        </button>
                      </div>
                    }
                  >
                    Počet dětí
                  </Row>

                  <Row
                    sign="−"
                    amountStyle={styles.muted}
                    amount={fmtInt(workerXYearly)}
                  >
                    Minimum X
                  </Row>

                  <Row
                    sign="−"
                    inactive={childrenXYearly === 0}
                    amountStyle={styles.muted}
                    amount={fmtInt(childrenXYearly)}
                  >
                    Odpočet na děti
                  </Row>

                  <Row
                    sign="="
                    amountStyle={styles.muted}
                    amount={fmtInt(personBaseY)}
                  >
                    Základ daně{NBSP}Y
                  </Row>

                  <Row amount={fmtInt(personTaxY)}>
                    Daň{NBSP}Y {yPct}
                    {NBSP}%
                  </Row>

                  <Row inactive={isSteadyState} amount={fmtInt(personTaxPen)}>
                    Důchodová {penPct}
                    {NBSP}%
                  </Row>

                  <Row
                    total
                    amountStyle={[styles.tax, styles.valueDouble]}
                    amount={fmtInt(personTotalTax)}
                  >
                    Daň celkem
                  </Row>

                  <Row
                    sign="−"
                    gapTop
                    amountStyle={styles.muted}
                    amount={fmtInt(personHealthYearly)}
                  >
                    Zdravotnictví
                  </Row>

                  <Row
                    sign="="
                    total
                    amountStyle={
                      personNetYearly > 0
                        ? styles.positive
                        : personNetYearly < 0
                          ? styles.accent
                          : styles.muted
                    }
                    amount={fmtInt(personNetYearly)}
                  >
                    Zbude vám
                  </Row>

                  <Row
                    amountStyle={
                      personNetMonthly < 0 ? styles.accent : styles.muted
                    }
                    labelStyle={styles.muted}
                    amount={fmtInt(personNetMonthly)}
                  >
                    Měsíčně
                  </Row>
                </ol>
              </div>
            </div>

            <p data-grid="pc-footnote" {...stylex.props(styles.footnote)}>
              Zbude vám ={NBSP}mzdy −{NBSP}daň celkem −{NBSP}zdravotnictví.
              Zdravotnictví se platí přímo pojišťovně (
              {fmtKc(config.healthAdultMonthly)}/měs. dospělý,{" "}
              {fmtKc(Math.round(macro.healthcare.childMonthlyCzk))}/měs. dítě).
            </p>
          </div>

          {/* Sloupec 2: Pohlednice 02 — Podnikání + poznámka pod pohlednicí */}
          <div {...stylex.props(styles.column)}>
            <div
              data-grid="postcard"
              {...stylex.props(postcard.card, styles.card)}
            >
              <div>
                <PostcardHead
                  eyebrow={<>Pohlednice 02 · Firmy a{NBSP}OSVČ</>}
                  title="Podnikání (cash flow)"
                  headingAs="h4"
                />

                <ol {...stylex.props(postcard.rows, styles.rows)}>
                  <Row
                    number="1."
                    sign="+"
                    inputId="pc-biz-rev"
                    field={
                      <MoneyInput
                        id="pc-biz-rev"
                        label="Tržby za rok v korunách"
                        value={bizRevenue}
                        step={250_000}
                        readOnly={!hydrated}
                        onChange={setBizRevenue}
                      />
                    }
                  >
                    Tržby
                  </Row>

                  <Row
                    number="2."
                    sign="−"
                    inputId="pc-biz-sup"
                    field={
                      <MoneyInput
                        id="pc-biz-sup"
                        label="Nákupy od dodavatelů za rok v korunách"
                        value={bizSuppliers}
                        step={100_000}
                        readOnly={!hydrated}
                        onChange={setBizSuppliers}
                      />
                    }
                  >
                    Nákupy od dodavatelů
                  </Row>

                  <Row
                    number="3."
                    sign="−"
                    inputId="pc-biz-inv"
                    field={
                      <MoneyInput
                        id="pc-biz-inv"
                        label="Investice (100 % hned) za rok v korunách"
                        value={bizInvestments}
                        step={100_000}
                        readOnly={!hydrated}
                        onChange={setBizInvestments}
                      />
                    }
                  >
                    Investice (100{NBSP}% hned)
                  </Row>

                  <Row
                    number="4."
                    sign="−"
                    inputId="pc-biz-wages"
                    field={
                      <MoneyInput
                        id="pc-biz-wages"
                        label="Vyplacené mzdy a odměny v korunách"
                        value={bizWages}
                        step={100_000}
                        readOnly={!hydrated}
                        onChange={setBizWages}
                      />
                    }
                  >
                    Vyplacené mzdy a{NBSP}odměny
                  </Row>

                  <Row
                    sign="="
                    amountStyle={styles.muted}
                    amount={fmtInt(bizNetBeforeTax)}
                  >
                    Základ daně
                  </Row>

                  <Row total amountStyle={styles.tax} amount={fmtInt(bizTax)}>
                    Daň Y {yPct}
                    {NBSP}%
                  </Row>

                  <Row
                    sign="="
                    total
                    gapTop
                    amountStyle={[
                      bizAfterTax > 0 ? styles.positive : styles.muted,
                      styles.valueDouble,
                    ]}
                    amount={fmtInt(bizAfterTax)}
                  >
                    Zbude po dani{NBSP}Y
                  </Row>
                </ol>
              </div>
            </div>

            <p data-grid="pc-footnote" {...stylex.props(styles.footnote)}>
              Ztráta se{" "}
              <a
                href="/danova-reforma/doplneni#1"
                {...stylex.props(link.base, calcSection.belowDock)}
              >
                přenáší do dalších let
              </a>
              .{" "}
              {isSteadyState
                ? `Při nulové důchodové dani odpadá i${NBSP}srážka při výplatě zisku z${NBSP}vlastní firmy.`
                : `OSVČ platí důchodovou daň z${NBSP}celého zisku nad X, majitel vlastní firmy až při výplatě zisku (srážkou ${fmtCleanDec(sroWithholdingPct)}${NBSP}%), prodeji podílu nebo likvidaci firmy.`}
            </p>
          </div>
        </div>
      </section>

      <noscript>
        <p {...stylex.props(text.body, calcSection.intro)}>
          {czechNbsp(
            "Zobrazené pohlednice jsou statická ukázka – pro živý přepočet vlastních čísel zapněte JavaScript.",
          )}
        </p>
      </noscript>

      {/* Pointa pod pohlednicemi */}
      <div {...stylex.props(styles.after)}>
        <p {...stylex.props(text.body, styles.punchline)}>{bridgeContent}</p>
      </div>
    </div>
  );
};

// The width of one postcard.
const TINY = "@container (width <= 16rem)";
const SMALL = "@container (width <= 24rem)";
const SMALL_ONLY = "@container (16rem < width <= 24rem)";

const cardPadding = "clamp(12px, 2vi, 16px)";

// The writing line of a fillable field, 2px below the text baseline.
const lineIdle = `0 2px 0 ${colors["--surface-elevated"]}, 0 3px 0 ${colors["--ink-muted"]}`;
const lineHover = `0 2px 0 ${colors["--surface-elevated"]}, 0 3px 0 ${colors["--ink"]}`;
const lineFocus = `0 2px 0 ${colors["--surface-elevated"]}, 0 4px 0 ${colors["--b-blue"]}`;

/** The place of an amount in a row. A very narrow card moves it to a second line. */
const amountPlace = {
  gridColumn: {
    default: null,
    [TINY]: "3",
  },
  gridRow: {
    default: null,
    [TINY]: "2",
  },
  alignSelf: "end",
} as const;

const styles = stylex.create({
  root: {
    marginBlockEnd: sizes["--v-1"],
    height: {
      default: null,
      [media.screen]: {
        [supports.calcSize]: sizes["--bl-snap"],
      },
    },
  },
  heading: {
    minWidth: 0,
  },
  grid: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (width >= 60em)": "repeat(2, minmax(0, 1fr))",
    },
  },
  // A postcard and its footnote. Side by side, both columns share the same two rows.
  column: {
    display: {
      default: "flex",
      "@media (width >= 60em)": "grid",
    },
    flexDirection: "column",
    minWidth: 0,
    gridTemplateRows: {
      default: null,
      "@media (width >= 60em)": "subgrid",
    },
    gridRow: {
      default: null,
      "@media (width >= 60em)": "span 2",
    },
    rowGap: {
      default: null,
      "@media (width >= 60em)": 0,
    },
  },
  card: {
    alignSelf: {
      default: null,
      "@media (width >= 60em)": "start",
    },
    paddingInline: cardPadding,
  },

  // --pc-col is the width of the amounts. A narrow card trims it, so the labels
  // keep clean air before the sign. A very narrow one (16rem, for example with an
  // enlarged root font) puts the sign and the amount under the label, so Czech
  // words never break. Every line stays on the 1rlh grid.
  rows: {
    "--pc-col": {
      default: "7.6rem",
      [SMALL]: "7.125rem",
    },
  },
  row: {
    display: "grid",
    gridTemplateColumns: {
      default:
        "1.2rem minmax(0, 1fr) 0.75rem minmax(var(--pc-col), max-content)",
      [TINY]: "1.2rem 0.75rem minmax(0, 1fr)",
    },
    alignItems: "start",
    columnGap: "0.25rem",
    lineHeight: sizes["--v-1"],
  },
  rowGapTop: {
    marginBlockStart: sizes["--v-1"],
  },
  cell: {
    display: "block",
    lineHeight: sizes["--v-1"],
    textBox: "trim-both cap alphabetic",
    paddingBlockStart: sizes["--bl-lock"],
    height: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: sizes["--bl-snap"],
      },
    },
  },
  number: {
    gridColumn: {
      default: null,
      [TINY]: "1",
    },
    gridRow: {
      default: null,
      [TINY]: "1",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
  label: {
    gridColumn: {
      default: null,
      [TINY]: "2 / -1",
    },
    gridRow: {
      default: null,
      [TINY]: "1",
    },
    minWidth: 0,
    paddingInlineEnd: {
      default: "0.375rem",
      [SMALL_ONLY]: "0.25rem",
      [TINY]: 0,
    },
  },
  labelTotal: {
    fontWeight: 700,
  },
  sign: {
    gridColumn: {
      default: null,
      [TINY]: "2",
    },
    gridRow: {
      default: null,
      [TINY]: "2",
    },
    alignSelf: "end",
    textAlign: "center",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    color: colors["--ink-muted"],
  },
  value: {
    ...amountPlace,
    width: "100%",
    paddingInline: {
      default: "0.35rem",
      [SMALL]: "0.2rem",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--1"],
    fontWeight: 600,
    textAlign: "right",
    color: colors["--ink"],
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  valueTotal: {
    fontSize: {
      default: fonts["--ds-step-0"],
      [SMALL]: fonts["--ds-step--1"],
    },
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  // Accounting double underline under a final total, without any layout height.
  valueDouble: {
    position: "relative",
    "::after": {
      content: '""',
      position: "absolute",
      insetInline: 0,
      top: "calc(100% + 2px)",
      height: "4px",
      borderBlockWidth: "1px",
      borderBlockStyle: "solid",
      borderBlockColor: {
        default: colors["--ink"],
        [media.forcedColors]: "CanvasText",
      },
      pointerEvents: "none",
    },
  },
  muted: {
    color: colors["--ink-muted"],
  },
  tax: {
    color: colors["--b-blue"],
  },
  accent: {
    color: colors["--accent"],
  },
  positive: {
    color: colors["--pos"],
  },
  inactive: {
    color: colors["--ink-faint"],
    fontWeight: 400,
  },

  // A field of a paper form: no fill or box, only a writing line, and a hit area of 1rlh.
  input: {
    scrollMarginTop: "var(--calc-dock-h)",
    ...amountPlace,
    display: "block",
    width: {
      default: "var(--pc-col)",
      [TINY]: "100%",
    },
    minWidth: 0,
    height: sizes["--v-1"],
    marginBlock: 0,
    // Text in an <input> cannot be trimmed. This pushes the digits down to the
    // baseline that they share with the label and the computed amounts.
    paddingBlockStart: {
      default: 0,
      [supports.textBoxTrim]: "calc(1rlh - 0.75em)",
      [media.print]: {
        [supports.textBoxTrim]: "calc(1rlh - 0.75em - 3px)",
      },
      [media.screenForcedColors]: {
        [supports.textBoxTrim]: "calc(1rlh - 0.75em - 5px)",
      },
    },
    paddingBlockEnd: {
      default: 0,
      [media.printOrForcedColors]: "3px",
    },
    paddingInline: {
      default: "0.35rem",
      [SMALL]: "0.2rem",
    },
    borderWidth: 0,
    borderBottomWidth: {
      default: 0,
      [media.print]: "1px",
      [media.screenForcedColors]: "2px",
    },
    borderBottomStyle: "solid",
    borderBottomColor: {
      default: null,
      [media.print]: colors["--ink"],
      [media.screenForcedColors]: "CanvasText",
    },
    borderRadius: 0,
    background: "transparent",
    boxShadow: {
      default: null,
      [media.screen]: {
        default: lineIdle,
        ":focus": lineFocus,
        ":active": lineFocus,
        [media.hover]: {
          ":hover": lineHover,
          ":focus": lineFocus,
          ":active": lineFocus,
        },
      },
    },
    transition: "box-shadow 150ms ease",
    outline: {
      default: null,
      ":focus": "2px solid transparent",
      [media.forcedColors]: {
        ":focus-visible": "2px solid Highlight",
      },
    },
    outlineOffset: {
      default: null,
      [media.forcedColors]: {
        ":focus-visible": 0,
      },
    },
    color: colors["--ink"],
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 700,
    lineHeight: 1,
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },

  // Sits on the same writing line as the inputs.
  stepper: {
    ...amountPlace,
    position: {
      default: null,
      [media.printOrForcedColors]: "relative",
    },
    display: "grid",
    gridTemplateColumns: {
      default: "2rem minmax(0, 1fr) 2rem",
      [media.print]: "minmax(0, 1fr)",
    },
    alignItems: "start",
    width: {
      default: "var(--pc-col)",
      [TINY]: "100%",
    },
    height: sizes["--v-1"],
    boxShadow: {
      default: null,
      [media.screen]: {
        default: lineIdle,
        ":has(:focus-visible)": lineFocus,
        [media.hover]: {
          ":hover": {
            default: lineHover,
            ":has(:focus-visible)": lineFocus,
          },
        },
      },
    },
    "::after": {
      content: {
        default: null,
        [media.printOrForcedColors]: '""',
      },
      position: "absolute",
      insetInline: 0,
      top: {
        default: "calc(100% + 1px)",
        [media.print]: "calc(100% + 2px)",
      },
      borderTopWidth: { default: "2px", [media.print]: "1px" },
      borderTopStyle: "solid",
      borderTopColor: {
        default: "CanvasText",
        [media.print]: colors["--ink"],
        [media.forcedColors]: {
          ":has(:focus-visible)": "Highlight",
        },
      },
      pointerEvents: "none",
    },
  },
  stepButton: {
    scrollMarginTop: "var(--calc-dock-h)",
    display: {
      default: "block",
      [media.print]: "none",
    },
    width: "100%",
    height: sizes["--v-1"],
    padding: 0,
    paddingBlockStart: sizes["--bl-lock"],
    borderWidth: 0,
    background: "transparent",
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
      [media.forcedColors]: {
        ":focus-visible": 0,
      },
    },
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step-0"],
    fontWeight: 600,
    lineHeight: sizes["--v-1"],
    textAlign: "center",
    textBox: "trim-both cap alphabetic",
  },
  stepButtonOn: {
    backgroundColor: {
      default: null,
      ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
    },
    color: {
      default: colors["--ink-muted"],
      ":focus-visible": colors["--b-blue"],
      [media.hover]: {
        ":hover": colors["--ink"],
      },
    },
    transition: "background-color 150ms ease, color 150ms ease",
    cursor: "pointer",
  },
  stepButtonOff: {
    color: {
      default: colors["--ink-muted"],
      ":focus-visible": colors["--b-blue"],
      [media.forcedColors]: "GrayText",
    },
    cursor: "not-allowed",
    opacity: {
      default: "0.28",
      ":focus-visible": "1",
      [media.forcedColors]: "1",
    },
  },
  stepValue: {
    paddingInline: {
      default: null,
      [media.print]: "0.35rem",
    },
    textAlign: {
      default: "center",
      [media.print]: "right",
    },
    fontFamily: fonts["--font-mono"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 700,
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
  },

  footnote: {
    alignSelf: {
      default: null,
      "@media (width >= 60em)": "start",
    },
    marginBlockStart: {
      default: null,
      [supports.noTextBoxTrim]: "0.5rlh",
    },
    paddingBlockStart: sizes["--bl-lock"],
    paddingInline: cardPadding,
    height: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: sizes["--bl-snap"],
      },
    },
    fontSize: fonts["--ds-step--1"],
    lineHeight: {
      default: sizes["--v-1"],
      [media.screen]: {
        [supports.textBoxTrimAndCalcSize]: "1.4",
      },
    },
    color: colors["--ink-muted"],
    textBox: "trim-both cap alphabetic",
    textWrap: "pretty",
  },
  after: {
    marginBlockStart: sizes["--v-1"],
  },
  punchline: {
    maxWidth: sizes["--ds-measure"],
  },
});
