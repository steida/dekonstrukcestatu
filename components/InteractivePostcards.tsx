"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import Link from "next/link";
import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { NBSP, czechNbsp } from "@/lib/czech-typography";
import type { MacroBudgetResult, SevenNumberConfig } from "@/lib/tax-reform-model/types";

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
  className?: string;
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
  className = "ds-pc-input",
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

  const displayValue = editDraft !== null ? editDraft : isEmpty ? "" : fmtInt(value);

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
      pendingCaretDigitsRef.current = Math.min(cappedDigits.length, digitsBeforeCaret);
      setCaretTick((t) => t + 1);
      onChange(clamped);
      return;
    }

    setEditDraft(null);
    const normalizedLen = String(clamped).length;
    const leadingZeros =
      parsed === 0 ? Math.max(0, digits.length - 1) : (digits.match(/^0+/)?.[0].length ?? 0);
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
      const delta = (e.shiftKey ? step * 2 : step) * (e.key === "ArrowUp" ? 1 : -1);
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
      const digitsBefore = el.value.slice(0, start).replace(/[^\d]/g, "").length;
      if (digitsBefore <= 0) return;
      const allDigits = el.value.replace(/[^\d]/g, "");
      const nextDigits = allDigits.slice(0, digitsBefore - 1) + allDigits.slice(digitsBefore);
      applyDigits(nextDigits, digitsBefore - 1);
    } else if (e.key === "Delete" && start < el.value.length && el.value[start] === NBSP) {
      e.preventDefault();
      const digitsBefore = el.value.slice(0, start).replace(/[^\d]/g, "").length;
      const allDigits = el.value.replace(/[^\d]/g, "");
      if (digitsBefore >= allDigits.length) return;
      const nextDigits = allDigits.slice(0, digitsBefore) + allDigits.slice(digitsBefore + 1);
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
      className={className}
      value={displayValue}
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
        const digitsBeforeCaret = raw.slice(0, caret).replace(/[^\d]/g, "").length;
        const digits = raw.replace(/[^\d]/g, "");
        applyDigits(digits, digitsBeforeCaret);
      }}
    />
  );
};

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export const InteractivePostcards: FC<InteractivePostcardsProps> = ({
  config,
  macro,
  childrenCount,
  onChildrenChange,
  introContent,
  bridgeContent,
}) => {
  const hydrated = useSyncExternalStore(emptySubscribe, getClientHydrated, getServerHydrated);

  const [personWage, setPersonWage] = useState<number>(DEFAULT_PERSON_WAGE);
  const [bizRevenue, setBizRevenue] = useState<number>(DEFAULT_BIZ_REVENUE);
  const [bizSuppliers, setBizSuppliers] = useState<number>(DEFAULT_BIZ_SUPPLIERS);
  const [bizInvestments, setBizInvestments] = useState<number>(DEFAULT_BIZ_INVESTMENTS);
  const [bizWages, setBizWages] = useState<number>(DEFAULT_BIZ_WAGES);

  const yPct = Math.round(config.yRate * 100);
  const penPct = Math.round(config.pensionTaxRate * 100);
  const isSteadyState = config.pensionTaxRate <= 0;

  // Pohlednice 01 — Člověk (shodné vzorce jako engine.ts)
  const clampedChildren = Math.min(MAX_CHILDREN, Math.max(0, Math.round(childrenCount)));
  const workerXYearly = config.xWorkerYearly;
  const childrenXYearly = clampedChildren * config.xChildYearly;
  const totalXForY = workerXYearly + childrenXYearly;
  const personBaseY = Math.max(0, personWage - totalXForY);
  const personTaxY = Math.round(personBaseY * config.yRate);
  const personBasePen = Math.max(0, personWage - workerXYearly);
  const personTaxPen = isSteadyState ? 0 : Math.round(personBasePen * config.pensionTaxRate);
  const personTotalTax = personTaxY + personTaxPen;
  const personHealthYearly = Math.round(
    (config.healthAdultMonthly + clampedChildren * macro.healthcare.childMonthlyCzk) * 12,
  );
  const personNetYearly = personWage - personTotalTax - personHealthYearly;
  const personNetMonthly = Math.round(personNetYearly / 12);

  // Pohlednice 02 — Podnikání (cash flow)
  const bizNetBeforeTax = bizRevenue - bizSuppliers - bizInvestments - bizWages;
  const bizTax = bizNetBeforeTax > 0 ? Math.round(bizNetBeforeTax * config.yRate) : 0;
  const bizAfterTax = bizNetBeforeTax - bizTax;
  const sroWithholdingPct = macro.sroNeutralWithholdingRate * 100;

  const childrenWord =
    clampedChildren === 1 ? "dítě" : clampedChildren >= 2 && clampedChildren <= 4 ? "děti" : "dětí";
  const childrenLabel = `${clampedChildren}${NBSP}${childrenWord}`;

  return (
    <div className="ds-live-postcards-wrap ds-calc__block">
      <section
        id="pohlednice"
        aria-labelledby="pohlednice-priznani-nadpis"
        className="ds-postcards ds-postcards--live ds-section-anchor postcards-print"
      >
        <span id="okruh-03" className="ds-section-anchor" aria-hidden="true" />
        <div className="ds-calc__block-head">
          <h3 id="pohlednice-priznani-nadpis" className="ds-h3">
            Daňové přiznání na dvě pohlednice
          </h3>
          <span className="ds-meta">{czechNbsp("Roční čísla v Kč podle táhel výše")}</span>
        </div>

        {introContent && <p className="ds-body ds-calc__intro">{introContent}</p>}

        <div className="ds-postcards__grid ds-pc-grid">
          {/* Sloupec 1: Pohlednice 01 — Člověk + řádek pod pohlednicí */}
          <div className="ds-pc-col">
            <div className="ds-postcard postcard-card">
              <div>
                <div className="ds-postcard__top">
                  <div>
                    <p className="ds-eyebrow">Pohlednice 01 · Člověk</p>
                    <h4 className="ds-h3">Mzdy a{NBSP}odměny</h4>
                  </div>
                  <div className="ds-postcard__stamp">
                    Finanční úřad
                    <br />
                    ČR
                  </div>
                </div>

                <ol className="ds-pc-rows">
                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">1.</span>
                    <label htmlFor="pc-person-wage" className="ds-pc-row__label">
                      Mzdy a{NBSP}odměny
                    </label>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      +
                    </span>
                    <MoneyInput
                      id="pc-person-wage"
                      label="Mzdy a odměny za rok v korunách"
                      value={personWage}
                      step={50_000}
                      readOnly={!hydrated}
                      onChange={setPersonWage}
                    />
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">2.</span>
                    <span className="ds-pc-row__label" id="pc-children-label">
                      Počet dětí
                    </span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <div className="ds-pc-stepper" role="group" aria-labelledby="pc-children-label">
                      <button
                        type="button"
                        className="ds-pc-step-btn"
                        aria-label="Odebrat dítě"
                        disabled={!hydrated}
                        aria-disabled={!hydrated || clampedChildren <= 0}
                        onClick={() => {
                          if (!hydrated || clampedChildren <= 0) return;
                          onChildrenChange(Math.max(0, clampedChildren - 1));
                        }}
                      >
                        −
                      </button>
                      <span
                        className={
                          clampedChildren === 0
                            ? "ds-pc-step-val ds-pc-step-val--zero"
                            : "ds-pc-step-val"
                        }
                        aria-live="polite"
                        aria-atomic="true"
                      >
                        <span aria-hidden="true">{clampedChildren}</span>
                        <span className="sr-only">{childrenLabel}</span>
                      </span>
                      <button
                        type="button"
                        className="ds-pc-step-btn"
                        aria-label="Přidat dítě"
                        disabled={!hydrated}
                        aria-disabled={!hydrated || clampedChildren >= MAX_CHILDREN}
                        onClick={() => {
                          if (!hydrated || clampedChildren >= MAX_CHILDREN) return;
                          onChildrenChange(Math.min(MAX_CHILDREN, clampedChildren + 1));
                        }}
                      >
                        +
                      </button>
                    </div>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">Minimum X</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <span className="ds-pc-row__val ds-pc-row__val--muted">
                      {fmtInt(workerXYearly)}
                    </span>
                  </li>

                  <li
                    className={
                      childrenXYearly === 0 ? "ds-pc-row ds-pc-row--inactive" : "ds-pc-row"
                    }
                  >
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">Odpočet na děti</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <span className="ds-pc-row__val ds-pc-row__val--muted">
                      {fmtInt(childrenXYearly)}
                    </span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">Základ daně{NBSP}Y</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      =
                    </span>
                    <span className="ds-pc-row__val ds-pc-row__val--muted">
                      {fmtInt(personBaseY)}
                    </span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">
                      Daň{NBSP}Y {yPct}
                      {NBSP}%
                    </span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <span className="ds-pc-row__val">{fmtInt(personTaxY)}</span>
                  </li>

                  <li className={isSteadyState ? "ds-pc-row ds-pc-row--inactive" : "ds-pc-row"}>
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">
                      Důchodová {penPct}
                      {NBSP}%
                    </span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <span className="ds-pc-row__val">{fmtInt(personTaxPen)}</span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label ds-pc-row__label--total">Daň celkem</span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <span className="ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--accent ds-pc-row__val--double">
                      {fmtInt(personTotalTax)}
                    </span>
                  </li>

                  <li className="ds-pc-row ds-pc-row--gap-top">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">Zdravotnictví</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <span className="ds-pc-row__val ds-pc-row__val--muted">
                      {fmtInt(personHealthYearly)}
                    </span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label ds-pc-row__label--total">Zbude vám</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      =
                    </span>
                    <span
                      className={
                        personNetYearly > 0
                          ? "ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--pos"
                          : personNetYearly < 0
                            ? "ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--accent"
                            : "ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--muted"
                      }
                    >
                      {fmtInt(personNetYearly)}
                    </span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label ds-pc-row__label--muted">Měsíčně</span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <span
                      className={
                        personNetMonthly < 0
                          ? "ds-pc-row__val ds-pc-row__val--accent"
                          : "ds-pc-row__val ds-pc-row__val--muted"
                      }
                    >
                      {fmtInt(personNetMonthly)}
                    </span>
                  </li>
                </ol>
              </div>
            </div>

            <p className="ds-pc-footnote">
              Zbude vám ={NBSP}mzdy −{NBSP}daň celkem −{NBSP}zdravotnictví. Zdravotnictví se platí
              přímo pojišťovně ({fmtKc(config.healthAdultMonthly)}/měs. dospělý,{" "}
              {fmtKc(Math.round(macro.healthcare.childMonthlyCzk))}/měs. dítě).
            </p>
          </div>

          {/* Sloupec 2: Pohlednice 02 — Podnikání + poznámka pod pohlednicí */}
          <div className="ds-pc-col">
            <div className="ds-postcard ds-postcard--biz postcard-card">
              <div>
                <div className="ds-postcard__top">
                  <div>
                    <p className="ds-eyebrow ds-eyebrow--ink-muted">
                      Pohlednice 02 · Firmy a{NBSP}OSVČ
                    </p>
                    <h4 className="ds-h3">Podnikání (cash flow)</h4>
                  </div>
                  <div className="ds-postcard__stamp">
                    Finanční úřad
                    <br />
                    ČR
                  </div>
                </div>

                <ol className="ds-pc-rows">
                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">1.</span>
                    <label htmlFor="pc-biz-rev" className="ds-pc-row__label">
                      Tržby
                    </label>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      +
                    </span>
                    <MoneyInput
                      id="pc-biz-rev"
                      label="Tržby za rok v korunách"
                      value={bizRevenue}
                      step={250_000}
                      readOnly={!hydrated}
                      onChange={setBizRevenue}
                    />
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">2.</span>
                    <label htmlFor="pc-biz-sup" className="ds-pc-row__label">
                      Nákupy od dodavatelů
                    </label>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <MoneyInput
                      id="pc-biz-sup"
                      label="Nákupy od dodavatelů za rok v korunách"
                      value={bizSuppliers}
                      step={100_000}
                      readOnly={!hydrated}
                      onChange={setBizSuppliers}
                    />
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">3.</span>
                    <label htmlFor="pc-biz-inv" className="ds-pc-row__label">
                      Investice (100{NBSP}% hned)
                    </label>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <MoneyInput
                      id="pc-biz-inv"
                      label="Investice (100 % hned) za rok v korunách"
                      value={bizInvestments}
                      step={100_000}
                      readOnly={!hydrated}
                      onChange={setBizInvestments}
                    />
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num">4.</span>
                    <label htmlFor="pc-biz-wages" className="ds-pc-row__label">
                      Vyplacené mzdy a{NBSP}odměny
                    </label>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      −
                    </span>
                    <MoneyInput
                      id="pc-biz-wages"
                      label="Vyplacené mzdy a odměny v korunách"
                      value={bizWages}
                      step={100_000}
                      readOnly={!hydrated}
                      onChange={setBizWages}
                    />
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label">Základ daně</span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      =
                    </span>
                    <span className="ds-pc-row__val ds-pc-row__val--muted">
                      {fmtInt(bizNetBeforeTax)}
                    </span>
                  </li>

                  <li className="ds-pc-row">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label ds-pc-row__label--total">
                      Daň Y {yPct}
                      {NBSP}%
                    </span>
                    <span className="ds-pc-row__sign" aria-hidden="true" />
                    <span className="ds-pc-row__val ds-pc-row__val--total">{fmtInt(bizTax)}</span>
                  </li>

                  <li className="ds-pc-row ds-pc-row--gap-top">
                    <span className="ds-pc-row__num" aria-hidden="true" />
                    <span className="ds-pc-row__label ds-pc-row__label--total">
                      Zbude po dani{NBSP}Y
                    </span>
                    <span className="ds-pc-row__sign" aria-hidden="true">
                      =
                    </span>
                    <span
                      className={
                        bizAfterTax > 0
                          ? "ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--pos ds-pc-row__val--double"
                          : "ds-pc-row__val ds-pc-row__val--total ds-pc-row__val--muted ds-pc-row__val--double"
                      }
                    >
                      {fmtInt(bizAfterTax)}
                    </span>
                  </li>
                </ol>
              </div>
            </div>

            <p className="ds-pc-footnote">
              Ztráta se{" "}
              <Link href="/danova-reforma/doplneni#1" className="ds-link">
                přenáší do dalších let
              </Link>
              .{" "}
              {isSteadyState
                ? `Při nulové důchodové dani odpadá i${NBSP}srážka při výplatě zisku z${NBSP}vlastní firmy.`
                : `OSVČ platí důchodovou daň z${NBSP}celého zisku nad X, majitel vlastní firmy až při výplatě zisku (srážkou ${fmtCleanDec(sroWithholdingPct)}${NBSP}%), prodeji podílu nebo likvidaci firmy.`}
            </p>
          </div>
        </div>
      </section>

      <noscript>
        <p className="ds-body ds-calc__intro">
          {czechNbsp(
            "Zobrazené pohlednice jsou statická ukázka – pro živý přepočet vlastních čísel zapněte JavaScript.",
          )}
        </p>
      </noscript>

      {/* Pointa pod pohlednicemi */}
      <div className="ds-postcards-after">
        <p className="ds-body ds-postcards-punchline">{bridgeContent}</p>
      </div>
    </div>
  );
};
