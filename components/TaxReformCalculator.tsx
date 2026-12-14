"use client";

import Link from "next/link";
import { type FC, Fragment, useEffect, useMemo, useRef, useState } from "react";
import { replaceUrlHash } from "@/lib/history";
import {
  DEFAULT_PETADVACITKY_CONFIG,
  DEMOGRAPHY_2026,
  HEALTH_DISJOINT_GROUPS_2026,
  HealthAdultMonthly,
  HealthChildWeight,
  MACRO_2026,
  PensionTaxRate,
  VatRate,
  XChildYearly,
  XWorkerYearly,
  YRate,
  evaluateCustomProfile,
  formatConfigToHash,
  parseConfigFromHash,
  runTaxReformCalculator,
  type CustomProfileInput,
  type HouseholdGroup,
  type HouseholdImpactResult,
  type SevenNumberConfig,
} from "@/lib/tax-reform-model";
import type { HighlightedModelSource } from "@/lib/tax-reform-model/source-code";
import "./TaxReformCalculator.css";

export interface TaxReformCalculatorProps {
  modelSources: HighlightedModelSource;
}

const NBSP = "\u00A0";

function fmtInt(n: number): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return rounded < 0 ? `−${abs}` : abs;
}

function fmtKc(n: number): string {
  return `${fmtInt(n)}${NBSP}Kč`;
}

function fmtSignedKc(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) return `0${NBSP}Kč`;
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${fmtInt(Math.abs(rounded))}${NBSP}Kč`;
}

function fmtMld(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < -0.05 ? "−" : ""}${body}${NBSP}mld.`;
}

function fmtSignedMld(n: number, decimals = 0): string {
  const threshold = decimals === 0 ? 0.5 : 0.05;
  if (Math.abs(n) < threshold) return `0${NBSP}mld.`;
  const sign = n > 0 ? "+" : "−";
  return `${sign}${fmtMld(Math.abs(n), decimals)}`;
}

function fmtPct(v: number, decimals = 1): string {
  return `${v.toFixed(decimals).replace(".", ",")}${NBSP}%`;
}

const Chevron: FC = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    className="ds-calc__chev"
    aria-hidden="true"
  >
    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ROLE_OPTIONS: readonly { kind: HouseholdGroup; label: string }[] = [
  { kind: "employee", label: "Zaměstnanec" },
  { kind: "osvc_pausal", label: "OSVČ paušální daň" },
  { kind: "osvc_expenses", label: "OSVČ výdaje / paušál" },
  { kind: "sro_owner", label: "Majitel s. r. o." },
  { kind: "pensioner", label: "Důchodce" },
];

export const TaxReformCalculator: FC<TaxReformCalculatorProps> = ({
  modelSources,
}) => {
  const [config, setConfig] = useState<SevenNumberConfig>(
    DEFAULT_PETADVACITKY_CONFIG,
  );
  const [showRealAfterVat, setShowRealAfterVat] = useState<boolean>(false);
  const [includePrivateSaving, setIncludePrivateSaving] =
    useState<boolean>(false);
  const [expandedRows, setExpandedRows] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [copiedShareUrl, setCopiedShareUrl] = useState<boolean>(false);
  const [copiedAuditText, setCopiedAuditText] = useState<boolean>(false);
  const hasHydratedHashRef = useRef<boolean>(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const auditTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const applyHash = (scrollIfPresent: boolean) => {
      const parsed = parseConfigFromHash(window.location.hash);
      if (parsed.hasParams) {
        setConfig(parsed.config);
        if (scrollIfPresent) {
          window.requestAnimationFrame(() => {
            document
              .getElementById("kalkulacka")
              ?.scrollIntoView({ behavior: "smooth" });
          });
        }
      }
    };

    applyHash(true);
    hasHydratedHashRef.current = true;

    const onHashChange = () => applyHash(false);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      if (copiedTimerRef.current !== null) {
        clearTimeout(copiedTimerRef.current);
      }
      if (auditTimerRef.current !== null) {
        clearTimeout(auditTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedHashRef.current) return;
    const timer = window.setTimeout(() => {
      const nextHash = formatConfigToHash(config);
      const currentHash = window.location.hash;
      if (nextHash) {
        if (currentHash !== nextHash) {
          replaceUrlHash(nextHash);
        }
      } else if (currentHash.includes("=")) {
        replaceUrlHash("#kalkulacka");
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
    };
  }, [config]);

  const handleCopyShareUrl = async () => {
    const hash = formatConfigToHash(config) || "#kalkulacka";
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedShareUrl(true);
    if (copiedTimerRef.current !== null) {
      clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = setTimeout(() => setCopiedShareUrl(false), 2000);
  };

  const [custom, setCustom] = useState<CustomProfileInput>({
    kind: "employee",
    monthlyAmount: 65_000,
    secondEarnerGrossMonthly: 0,
    realExpenseRatio: 0.2,
    statutoryExpenseRate: 0.6,
    sroRetainInFirm: false,
    children: 0,
  });

  const result = useMemo(() => runTaxReformCalculator(config), [config]);
  const { macro, households } = result;

  const customResult = useMemo(
    () => evaluateCustomProfile(custom, config, macro),
    [custom, config, macro],
  );

  const updateConfig = (patch: Partial<SevenNumberConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isSteadyState = config.pensionTaxRate <= 0;

  const handleCopyAuditMarkdown = async () => {
    const lines = [
      "# Zadání pro kontrolu výpočtu – Kalkulačka daní na dvě pohlednice (ČR 2026)",
      "",
      "## Aktivních 7 parametrů",
      `- 1. Jednotná daň Y: ${Math.round(config.yRate * 100)} %`,
      `- 2. Jednotná DPH: ${Math.round(config.vatRate * 100)} %`,
      `- 3. Nezdanitelné X (pracující): ${fmtInt(config.xWorkerYearly)} Kč/rok`,
      `- 4. Nezdanitelné X (dítě): ${fmtInt(config.xChildYearly)} Kč/rok`,
      `- 5. Zdravotnictví dospělý: ${fmtInt(config.healthAdultMonthly)} Kč/měs.`,
      `- 6. Dětská sazba zdravotnictví: ${Math.round(config.healthChildWeight * 100)} % (${fmtInt(macro.healthcare.childMonthlyCzk)} Kč/měs.)`,
      `- 7. Důchodová daň nad X pracujícího: ${Math.round(config.pensionTaxRate * 100)} %`,
      `- Spotřební daně: ${config.exciseMode === "eu_min" ? "Minimum EU (130 mld. Kč)" : "Dnešní úroveň 2026 (180 mld. Kč)"}`,
      "",
      "## Vstupy a makro-výpočet (v mld. Kč)",
      `- Základna před nepřímými daněmi (C + G − imputované nájemné): ${MACRO_2026.conservativeBasePreIndirectMld} mld. (+${MACRO_2026.exactHrBaseAddonMld} mld. přesná základna H&R)`,
      `- Základna DPH bez daně: ${MACRO_2026.vatTaxableBaseNetMld} mld. → DPH = ${macro.vatRevenueMld.toFixed(1)} mld.`,
      `- Odpočet X (vyčerpané X pracujících ${macro.xExhaustion.usedWorkerXMld.toFixed(1)} + plné X na děti ${macro.xExhaustion.naiveChildXMld.toFixed(1)}): ${macro.xDeductedMacroMld.toFixed(1)} mld.`,
      `- Daň Y: ${macro.yRevenueConsMld.toFixed(1)}–${macro.yRevenueHrMld.toFixed(1)} mld.`,
      `- Řádek 1 (Obecný rozpočet): příjmy ${macro.row1RevenueConsMld.toFixed(1)}–${macro.row1RevenueHrMld.toFixed(1)} mld. vs. potřeba ${macro.row1NeedTotalMld.toFixed(1)} mld.`,
      `- Řádek 2 (Zdravotnictví): přímo pracující + děti ${macro.healthcare.directHouseholdRow2Mld.toFixed(1)} mld., důchodci ${macro.healthcare.oldAgePensionersFromRow3Mld.toFixed(1)} mld., stát za 1,458 mil. nepracujících ${macro.healthcare.stateNonOldAgeFromRow1Mld.toFixed(1)} mld. → celkem ${macro.healthcare.totalSystemFundingMld.toFixed(1)} mld. (dnes 548,3 mld.)`,
      `- Řádek 3 (Důchody): základna nad X = 4 484,6 − ${macro.xExhaustion.usedWorkerXMld.toFixed(1)} = ${macro.pensionTaxBaseMld.toFixed(1)} mld. × ${Math.round(config.pensionTaxRate * 100)} % = ${macro.oldAgePensionsTotalMld.toFixed(1)} mld. ÷ (2,396 mil. × 12) = ${Math.round(macro.pensionMonthlyGross)} Kč/měs. (${Math.round(macro.pensionerNetLivingMonthly)} Kč na život); vyrovnávací srážka s. r. o. d* = t / (1 − Y) = ${(macro.sroNeutralWithholdingRate * 100).toFixed(2)} %`,
      `- Konsolidovaný výběr celkem: ${Math.round(macro.totalConsolidatedConsMld)}–${Math.round(macro.totalConsolidatedHrMld)} mld. (střed ${Math.round(macro.totalConsolidatedMidMld)} mld. vs. dnes 2 865 mld.)`,
      "",
      "## 14 typových domácností (měsíčně, reálně po DPH)",
      ...households.map((h) =>
        h.group === "pensioner" && isSteadyState
          ? `- ${h.label}: dnes ${fmtKc(h.todayNetMonthly)} → cílový stav (vlastní úspory při 0 % dani)`
          : `- ${h.label} (${h.shortNote}): dnes ${fmtKc(h.todayNetMonthly)} → nově ${fmtKc(h.newNetNominalMonthly)} (na účet ${fmtSignedKc(h.diffNominalMonthly)}, reálně po DPH ${fmtSignedKc(h.diffRealMonthly)})`,
      ),
      "",
      "Zdrojový kód modelu (engine.ts + data.ts): https://www.dekonstrukcestatu.cz/danova-reforma/implementace-eu#overeni-vypoctu",
      "Prosím přepočítej všechny vzorce a zkontroluj, zda makro i dopady na domácnosti sedí.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = lines;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedAuditText(true);
    if (auditTimerRef.current !== null) {
      clearTimeout(auditTimerRef.current);
    }
    auditTimerRef.current = setTimeout(() => setCopiedAuditText(false), 2500);
  };

  const getDisplayDiff = (h: HouseholdImpactResult): number => {
    if (!showRealAfterVat) {
      return includePrivateSaving && isSteadyState
        ? h.diffNominalMonthly - h.privateSavingMonthly
        : h.diffNominalMonthly;
    }
    return includePrivateSaving && isSteadyState
      ? h.diffRealAfterSavingMonthly
      : h.diffRealMonthly;
  };

  const row1MidStatus =
    macro.row1BalanceMidMld >= -25
      ? macro.row1BalanceMidMld > 25
        ? "pos"
        : "blue"
      : "neg";

  const zpStatus =
    macro.healthcare.systemBalanceVsTodayMld >= -15 ? "pos" : "neg";

  const effectiveVatDisplay = `${Math.round(config.vatRate * 100)}${NBSP}%`;

  const handleRoleChange = (kind: HouseholdGroup) => {
    setCustom((prev) => {
      let nextAmount = prev.monthlyAmount;
      if (kind === "pensioner" && prev.kind !== "pensioner") {
        nextAmount = 21_803;
      } else if (kind === "sro_owner" && prev.kind !== "sro_owner") {
        nextAmount = 125_000;
      } else if (
        (kind === "osvc_pausal" || kind === "osvc_expenses") &&
        prev.kind !== "osvc_pausal" &&
        prev.kind !== "osvc_expenses"
      ) {
        nextAmount = 90_000;
      } else if (kind === "employee" && prev.kind !== "employee") {
        nextAmount = 65_000;
      }
      return { ...prev, kind, monthlyAmount: nextAmount };
    });
  };

  return (
    <section
      id="kalkulacka"
      aria-labelledby="kalkulacka-nadpis"
      className="ds-calc"
    >
      <div className="ds-calc__head">
        <div>
          <p className="ds-eyebrow">
            Interaktivní model · ČR 2026 · v0.1 (pracovní verze k diskusi)
          </p>
          <h2 id="kalkulacka-nadpis" className="ds-h2">
            Kalkulačka daní na dvě pohlednice
          </h2>
          <p className="ds-body ds-calc__intro">
            <span className="ds-calc__slider-num">1)</span> Nejdřív se níže
            podívejte, jak výchozí nastavení dopadá na vybrané skupiny i na vás.{" "}
            <strong>
              Pětadvacítky nejsou návrh <em>Dekonstrukce státu</em>
            </strong>{" "}
            – jsou to jen z voleje vybraná výchozí čísla, která zhruba trefila
            dnešní výběr daní a odvodů (proč je čísel zrovna sedm, vysvětluje
            esej{" "}
            <Link
              href="/blog/milionarska-dan-chudym-nepomaha-co-tedy"
              className="ds-link"
            >
              <em>Milionářská daň chudým nepomáhá. Co tedy?</em>
            </Link>
            ).
          </p>
          <p className="ds-body ds-calc__intro">
            <span className="ds-calc__slider-num">2)</span> Pak si sedmi čísly
            nastavte vlastní <em>Daně na dvě pohlednice</em> (pravice či levice,
            rodiny či důchodci, nižší DPH, nebo důchodová daň stažená až na 0
            %). Pro začátek zkuste posunout důchodovou daň – hned uvidíte dopad
            na výši důchodu i svou výplatu. Dole v sekci{" "}
            <a href="#overeni-vypoctu" className="ds-link">
              Nevěřím ti, chci si to přepočítat
            </a>{" "}
            najdete živé vzorce i přesný zdrojový kód.
          </p>
        </div>
        <div className="ds-calc__actions">
          <button
            type="button"
            className="ds-btn-sm ds-btn-sm--elevated"
            onClick={() => setConfig(DEFAULT_PETADVACITKY_CONFIG)}
          >
            Obnovit pětadvacítky
          </button>
          <button
            type="button"
            className="ds-btn-sm ds-btn-sm--elevated"
            onClick={() => {
              void handleCopyShareUrl();
            }}
          >
            {copiedShareUrl ? "Odkaz zkopírován" : "Kopírovat odkaz"}
          </button>
        </div>
      </div>

      {/* Ovládací panel: 7 čísel + přepínače */}
      <div className="ds-calc__deck">
        <div className="ds-calc__section-label">
          <span>Sedm čísel celého systému</span>
          <span>ČR 2026 · všechny výpočty živě</span>
        </div>

        <div className="ds-calc__sliders">
          {/* 1. Y */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-y" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">01</span>
                <span>Jednotná daň Y (lidi, OSVČ, firmy)</span>
              </label>
              <span className="ds-calc__slider-val">
                {Math.round(config.yRate * 100)}
                {NBSP}%
              </span>
            </div>
            <input
              id="calc-y"
              type="range"
              className="ds-range"
              min={0}
              max={60}
              step={1}
              autoComplete="off"
              value={Math.round(config.yRate * 100)}
              onChange={(e) => {
                const parsed = YRate.fromUnknown(Number(e.target.value) / 100);
                if (parsed.ok) updateConfig({ yRate: parsed.value });
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                {isSteadyState
                  ? `${Math.round(config.yRate * 100)}${NBSP}% z každé koruny nad X · bez důchodové daně`
                  : `+ ${fmtPct(macro.pensionTaxRate * 100)} důchodová = ${fmtPct(macro.combinedMarginalRateAboveXPct)} z každé koruny nad X`}
              </span>
            </div>
          </div>

          {/* 2. DPH */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-vat" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">02</span>
                <span>Jednotná DPH (v EU min. 15 %)</span>
              </label>
              <span className="ds-calc__slider-val">{effectiveVatDisplay}</span>
            </div>
            <input
              id="calc-vat"
              type="range"
              className="ds-range"
              min={15}
              max={30}
              step={1}
              autoComplete="off"
              value={Math.round(config.vatRate * 100)}
              onChange={(e) => {
                const parsed = VatRate.fromUnknown(
                  Number(e.target.value) / 100,
                );
                if (parsed.ok) updateConfig({ vatRate: parsed.value });
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>výnos {fmtMld(macro.vatRevenueMld)} (dnes 660 mld.)</span>
            </div>
          </div>

          {/* 3. X dospělý */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-xw" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">03</span>
                <span>Nezdanitelné X (pracující / rok)</span>
              </label>
              <span className="ds-calc__slider-val">
                {fmtInt(config.xWorkerYearly / 1000)}
                {NBSP}tis.
              </span>
            </div>
            <input
              id="calc-xw"
              type="range"
              className="ds-range"
              min={0}
              max={400_000}
              step={10_000}
              autoComplete="off"
              value={config.xWorkerYearly}
              onChange={(e) => {
                const parsed = XWorkerYearly.fromUnknown(
                  Number(e.target.value),
                );
                if (parsed.ok) updateConfig({ xWorkerYearly: parsed.value });
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                {fmtKc(config.xWorkerYearly / 12)} / měs. bez daně Y
                {!isSteadyState ? " i důchodové" : ""}
              </span>
            </div>
          </div>

          {/* 4. X dítě */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-xc" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">04</span>
                <span>Přídavné X na každé dítě / rok</span>
              </label>
              <span className="ds-calc__slider-val">
                {fmtInt(config.xChildYearly / 1000)}
                {NBSP}tis.
              </span>
            </div>
            <input
              id="calc-xc"
              type="range"
              className="ds-range"
              min={0}
              max={400_000}
              step={10_000}
              autoComplete="off"
              value={config.xChildYearly}
              onChange={(e) => {
                const parsed = XChildYearly.fromUnknown(Number(e.target.value));
                if (parsed.ok) updateConfig({ xChildYearly: parsed.value });
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                jen pro daň Y · 4členná rodina{" "}
                {fmtInt(
                  (2 * config.xWorkerYearly + 2 * config.xChildYearly) / 1000,
                )}
                {NBSP}tis. / rok
              </span>
            </div>
          </div>

          {/* 5. ZP dospělý */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-zp" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">05</span>
                <span>Zdravotnictví dospělého / měs.</span>
              </label>
              <span className="ds-calc__slider-val">
                {fmtKc(config.healthAdultMonthly)}
              </span>
            </div>
            <input
              id="calc-zp"
              type="range"
              className="ds-range"
              min={0}
              max={8_000}
              step={250}
              autoComplete="off"
              value={config.healthAdultMonthly}
              onChange={(e) => {
                const parsed = HealthAdultMonthly.fromUnknown(
                  Number(e.target.value),
                );
                if (parsed.ok) {
                  updateConfig({ healthAdultMonthly: parsed.value });
                }
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                celkem zdravotnictví:{" "}
                {fmtMld(macro.healthcare.totalSystemFundingMld)} (dnes 548 mld.)
              </span>
            </div>
          </div>

          {/* 6. ZP dítě poměr */}
          <div className="ds-calc__slider">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-zpc" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">06</span>
                <span>Poměr zdravotnictví pro dítě</span>
              </label>
              <span className="ds-calc__slider-val">
                {config.healthChildWeight.toFixed(2).replace(".", ",")}
              </span>
            </div>
            <input
              id="calc-zpc"
              type="range"
              className="ds-range"
              min={0}
              max={100}
              step={5}
              autoComplete="off"
              value={Math.round(config.healthChildWeight * 100)}
              onChange={(e) => {
                const parsed = HealthChildWeight.fromUnknown(
                  Number(e.target.value) / 100,
                );
                if (parsed.ok) {
                  updateConfig({ healthChildWeight: parsed.value });
                }
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                dítě platí {fmtKc(macro.healthcare.childMonthlyCzk)} / měs.
              </span>
            </div>
          </div>

          {/* 7. Důchodová daň nad X pracujícího */}
          <div className="ds-calc__slider ds-calc__slider--wide">
            <div className="ds-calc__slider-head">
              <label htmlFor="calc-pen" className="ds-calc__slider-title">
                <span className="ds-calc__slider-num">07</span>
                <span>
                  Důchodová daň (nad X pracujícího · 0 % = cílový stav)
                </span>
              </label>
              <span className="ds-calc__slider-val">
                {Math.round(config.pensionTaxRate * 100)}
                {NBSP}%
              </span>
            </div>
            <input
              id="calc-pen"
              type="range"
              className="ds-range"
              min={0}
              max={35}
              step={1}
              autoComplete="off"
              value={Math.round(config.pensionTaxRate * 100)}
              onChange={(e) => {
                const parsed = PensionTaxRate.fromUnknown(
                  Number(e.target.value) / 100,
                );
                if (parsed.ok) {
                  updateConfig({ pensionTaxRate: parsed.value });
                }
              }}
            />
            <div className="ds-calc__slider-sub">
              <span>
                {isSteadyState
                  ? "cílový stav · průběžný důchod 0 Kč, vlastní úspory při 0 % dani (50 mld. záchranná síť v rozpočtu)"
                  : `vybere ${fmtMld(macro.oldAgePensionsTotalMld)} → důchod ${fmtKc(macro.pensionMonthlyGross)}/m (${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} ZP) · srážka s. r. o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 klíčové KPI dlaždice */}
      <div className="ds-calc__kpis">
        <div className="ds-calc__kpi ds-calc__kpi--blue">
          <span className="ds-calc__kpi-label">Výběr celkem</span>
          <span className="ds-calc__kpi-val">
            {fmtInt(macro.totalConsolidatedConsMld)}–
            {fmtInt(macro.totalConsolidatedHrMld)}
            {NBSP}mld.
          </span>
          <span className="ds-calc__kpi-sub">
            dnes 2 865 mld. (
            {fmtSignedMld(
              macro.totalConsolidatedMidMld - macro.todayConsolidatedMld,
            )}{" "}
            střed)
          </span>
        </div>

        <div className={`ds-calc__kpi ds-calc__kpi--${row1MidStatus}`}>
          <span className="ds-calc__kpi-label">Bilance rozpočtu</span>
          <span
            className={`ds-calc__kpi-val ${macro.row1BalanceMidMld >= -25 ? (macro.row1BalanceMidMld > 25 ? "ds-calc__pos" : "ds-calc__blue") : "ds-calc__neg"}`}
          >
            {fmtSignedMld(macro.row1BalanceMidMld)}
          </span>
          <span className="ds-calc__kpi-sub">
            příjmy {fmtInt(macro.row1RevenueConsMld)}–
            {fmtInt(macro.row1RevenueHrMld)} vs. potřeba{" "}
            {fmtInt(macro.row1NeedTotalMld)}
          </span>
        </div>

        <div className={`ds-calc__kpi ds-calc__kpi--${zpStatus}`}>
          <span className="ds-calc__kpi-label">Zdravotnictví celkem</span>
          <span
            className={`ds-calc__kpi-val ${zpStatus === "pos" ? "ds-calc__pos" : "ds-calc__neg"}`}
          >
            {fmtMld(macro.healthcare.totalSystemFundingMld)}
          </span>
          <span className="ds-calc__kpi-sub">
            dnes 548 mld. (
            {fmtSignedMld(macro.healthcare.systemBalanceVsTodayMld)})
            {isSteadyState ? " · důchodci z úspor" : ""}
          </span>
        </div>

        <div className="ds-calc__kpi ds-calc__kpi--blue">
          <span className="ds-calc__kpi-label">Starobní důchod</span>
          <span className="ds-calc__kpi-val">
            {isSteadyState ? "0\u00A0Kč" : fmtKc(macro.pensionMonthlyGross)}
          </span>
          <span className="ds-calc__kpi-sub">
            {isSteadyState
              ? "cílový stav · vlastní úspory · srážka s. r. o. 0 %"
              : `${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} ZP · srážka s. r. o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`}
          </span>
        </div>
      </div>

      {/* Tabulka 14 typických případů – hned pod táhly a KPI */}
      <div className="ds-calc__block">
        <div className="ds-calc__block-head">
          <div>
            <p className="ds-eyebrow">14 typických případů · ČR 2026</p>
            <h3 className="ds-h3">
              Dopad na konkrétní domácnosti (klikněte pro rozpis)
            </h3>
          </div>
          <div
            className="ds-calc__seg"
            role="group"
            aria-label="Zobrazení rozdílu"
          >
            <button
              type="button"
              className={`ds-calc__seg-btn${!showRealAfterVat ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={!showRealAfterVat}
              onClick={() => setShowRealAfterVat(false)}
            >
              Nominálně na účet
            </button>
            <button
              type="button"
              className={`ds-calc__seg-btn${showRealAfterVat ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={showRealAfterVat}
              onClick={() => setShowRealAfterVat(true)}
            >
              Reálně po DPH
            </button>
            {isSteadyState && (
              <button
                type="button"
                className={`ds-calc__seg-btn ds-calc__seg-btn--blue${includePrivateSaving ? " ds-calc__seg-btn--active" : ""}`}
                aria-pressed={includePrivateSaving}
                onClick={() => setIncludePrivateSaving((v) => !v)}
              >
                −10 % vlastní spoření
              </button>
            )}
          </div>
        </div>

        <div className="ds-calc__table-wrap">
          <table className="ds-calc__table">
            <thead>
              <tr>
                <th>Domácnost / profese</th>
                <th className="num">Dnes čistě</th>
                <th className="num">Nově čistě</th>
                <th className="num">
                  {showRealAfterVat ? "Rozdíl po DPH" : "Rozdíl na účet"}
                </th>
                <th className="num">Státu dnes → nově</th>
                <th className="num" title="Daň z každé další vydělané koruny">
                  Mezní
                </th>
              </tr>
            </thead>
            <tbody>
              {households.map((h) => {
                const isOpen = expandedRows.has(h.id);
                const diff = getDisplayDiff(h);
                const isPos = Math.round(diff) >= 0;
                return (
                  <Fragment key={h.id}>
                    <tr>
                      <td>
                        <button
                          type="button"
                          className="ds-calc__row-btn"
                          aria-expanded={isOpen}
                          onClick={() => toggleRow(h.id)}
                        >
                          <span
                            className="ds-calc__row-expand-icon"
                            aria-hidden="true"
                          >
                            {isOpen ? "−" : "+"}
                          </span>
                          <span>
                            {h.label}
                            <span className="ds-calc__row-note">
                              {h.shortNote}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="num">{fmtKc(h.todayNetMonthly)}</td>
                      <td className="num">
                        {h.group === "pensioner" && isSteadyState
                          ? "z úspor"
                          : fmtKc(h.newNetNominalMonthly)}
                      </td>
                      <td className="num">
                        {h.group === "pensioner" && isSteadyState ? (
                          <span className="ds-calc__diff-pill ds-calc__diff-pill--neutral">
                            cílový stav
                          </span>
                        ) : (
                          <span
                            className={`ds-calc__diff-pill ${isPos ? "ds-calc__diff-pill--pos" : "ds-calc__diff-pill--neg"}`}
                          >
                            {fmtSignedKc(diff)}
                          </span>
                        )}
                      </td>
                      <td className="num">
                        {fmtPct(h.todayEffectivePct)} →{" "}
                        <strong>{fmtPct(h.newEffectiveDirectPct)}</strong>
                      </td>
                      <td className="num">{fmtPct(h.localMarginalRatePct)}</td>
                    </tr>
                    {isOpen && (
                      <tr className="ds-calc__row-detail">
                        <td colSpan={6}>
                          <div className="ds-calc__steps">
                            {h.formulaSteps.map((step, i) => (
                              <div key={i}>{step}</div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Osobní kalkulačka: Jak to vyjde mně – hned pod 14 případy */}
      <div className="ds-calc__me" aria-labelledby="calc-me-heading">
        <div className="ds-calc__block-head">
          <div>
            <p className="ds-eyebrow">Osobní dopad · zadejte své údaje</p>
            <h3 id="calc-me-heading" className="ds-h3">
              Jak to vyjde mně?
            </h3>
          </div>
        </div>

        <div
          className="ds-calc__seg"
          role="group"
          aria-label="Typ vašeho příjmu"
        >
          {ROLE_OPTIONS.map((r) => (
            <button
              key={r.kind}
              type="button"
              className={`ds-calc__seg-btn ds-calc__seg-btn--blue${custom.kind === r.kind ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={custom.kind === r.kind}
              onClick={() => handleRoleChange(r.kind)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="ds-calc__me-inputs">
          <div className="ds-calc__field">
            <label htmlFor="me-amount" className="ds-calc__field-label">
              {custom.kind === "employee"
                ? "Hrubá měsíční mzda (Kč)"
                : custom.kind === "osvc_pausal" ||
                    custom.kind === "osvc_expenses"
                  ? "Průměrné měsíční tržby (Kč)"
                  : custom.kind === "sro_owner"
                    ? "Měsíční zisk firmy před daní (Kč)"
                    : "Dnešní měsíční důchod (Kč)"}
            </label>
            <input
              id="me-amount"
              type="number"
              className="ds-calc__input"
              min={0}
              max={5_000_000}
              step={1_000}
              autoComplete="off"
              value={custom.monthlyAmount}
              onChange={(e) =>
                setCustom((p) => ({
                  ...p,
                  monthlyAmount: Math.max(0, Number(e.target.value) || 0),
                }))
              }
            />
          </div>

          {custom.kind === "employee" && (
            <div className="ds-calc__field">
              <label htmlFor="me-second" className="ds-calc__field-label">
                Partner · hrubá mzda (0 = sám)
              </label>
              <input
                id="me-second"
                type="number"
                className="ds-calc__input"
                min={0}
                max={5_000_000}
                step={1_000}
                autoComplete="off"
                value={custom.secondEarnerGrossMonthly}
                onChange={(e) =>
                  setCustom((p) => ({
                    ...p,
                    secondEarnerGrossMonthly: Math.max(
                      0,
                      Number(e.target.value) || 0,
                    ),
                  }))
                }
              />
            </div>
          )}

          {(custom.kind === "osvc_pausal" ||
            custom.kind === "osvc_expenses") && (
            <div className="ds-calc__field">
              <label htmlFor="me-real-exp" className="ds-calc__field-label">
                Skutečné náklady (% z tržeb)
              </label>
              <input
                id="me-real-exp"
                type="number"
                className="ds-calc__input"
                min={0}
                max={85}
                step={5}
                autoComplete="off"
                value={Math.round(custom.realExpenseRatio * 100)}
                onChange={(e) =>
                  setCustom((p) => ({
                    ...p,
                    realExpenseRatio:
                      Math.min(85, Math.max(0, Number(e.target.value) || 0)) /
                      100,
                  }))
                }
              />
            </div>
          )}

          {custom.kind === "osvc_expenses" && (
            <div className="ds-calc__field">
              <label htmlFor="me-stat-exp" className="ds-calc__field-label">
                Dnešní výdajový paušál
              </label>
              <select
                id="me-stat-exp"
                className="ds-calc__input"
                value={
                  custom.statutoryExpenseRate === null
                    ? "actual"
                    : String(custom.statutoryExpenseRate)
                }
                onChange={(e) =>
                  setCustom((p) => ({
                    ...p,
                    statutoryExpenseRate:
                      e.target.value === "actual"
                        ? null
                        : Number(e.target.value),
                  }))
                }
              >
                <option value="actual">Skutečné výdaje (evidence)</option>
                <option value="0.4">40 % výdajový paušál</option>
                <option value="0.6">60 % výdajový paušál</option>
                <option value="0.8">80 % výdajový paušál</option>
              </select>
            </div>
          )}

          {custom.kind === "sro_owner" && (
            <div className="ds-calc__field">
              <span className="ds-calc__field-label">Co děláte se ziskem?</span>
              <div className="ds-calc__seg">
                <button
                  type="button"
                  className={`ds-calc__seg-btn${!custom.sroRetainInFirm ? " ds-calc__seg-btn--active" : ""}`}
                  aria-pressed={!custom.sroRetainInFirm}
                  onClick={() =>
                    setCustom((p) => ({ ...p, sroRetainInFirm: false }))
                  }
                >
                  Vyplácím si
                </button>
                <button
                  type="button"
                  className={`ds-calc__seg-btn${custom.sroRetainInFirm ? " ds-calc__seg-btn--active" : ""}`}
                  aria-pressed={custom.sroRetainInFirm}
                  onClick={() =>
                    setCustom((p) => ({ ...p, sroRetainInFirm: true }))
                  }
                >
                  Nechávám ve firmě
                </button>
              </div>
            </div>
          )}

          {custom.kind !== "pensioner" &&
            !(custom.kind === "sro_owner" && custom.sroRetainInFirm) && (
              <div className="ds-calc__field">
                <span className="ds-calc__field-label">Vyživované děti</span>
                <div
                  className="ds-calc__seg"
                  role="group"
                  aria-label="Počet dětí"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`ds-calc__seg-btn${custom.children === n ? " ds-calc__seg-btn--active" : ""}`}
                      aria-pressed={custom.children === n}
                      onClick={() => setCustom((p) => ({ ...p, children: n }))}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
        </div>

        {custom.kind === "osvc_pausal" &&
          custom.monthlyAmount * 12 > 2_000_000 && (
            <p className="ds-calc__me-note">
              Roční tržby ({fmtKc(custom.monthlyAmount * 12)}) přesahují limit 2
              mil. Kč pro paušální daň – dnešní základna je proto spočítána s
              60% výdajovým paušálem.
            </p>
          )}

        {/* Výsledné dlaždice osobního výpočtu */}
        <div className="ds-calc__me-results">
          <div className="ds-calc__me-card">
            <span className="ds-calc__kpi-label">Dnes čistě (2026)</span>
            <span className="ds-calc__kpi-val">
              {fmtKc(customResult.todayNetMonthly)}
            </span>
            <span className="ds-calc__kpi-sub">
              státu {fmtKc(customResult.todayTotalTaxMonthly)} (
              {fmtPct(customResult.todayEffectivePct)})
            </span>
          </div>

          <div className="ds-calc__me-card">
            <span className="ds-calc__kpi-label">Dvě pohlednice čistě</span>
            <span className="ds-calc__kpi-val">
              {custom.kind === "pensioner" && isSteadyState
                ? "z úspor"
                : fmtKc(customResult.newNetNominalMonthly)}
            </span>
            <span className="ds-calc__kpi-sub">
              {custom.kind === "pensioner" && isSteadyState
                ? "průběžný důchod 0 Kč · vlastní úspory"
                : `Y ${fmtInt(customResult.newTaxYMonthly)} · důch. ${fmtInt(customResult.newPensionTaxMonthly)} · zdrav. ${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`}
            </span>
          </div>

          <div
            className={`ds-calc__me-card ${custom.kind === "pensioner" && isSteadyState ? "" : customResult.diffNominalMonthly >= 0 ? "ds-calc__me-card--highlight-pos" : "ds-calc__me-card--highlight-neg"}`}
          >
            <span className="ds-calc__kpi-label">Rozdíl na účet / měs.</span>
            <span
              className={`ds-calc__kpi-val ${custom.kind === "pensioner" && isSteadyState ? "ds-calc__blue" : customResult.diffNominalMonthly >= 0 ? "ds-calc__pos" : "ds-calc__neg"}`}
            >
              {custom.kind === "pensioner" && isSteadyState
                ? "cílový stav"
                : fmtSignedKc(customResult.diffNominalMonthly)}
            </span>
            <span className="ds-calc__kpi-sub">
              {custom.kind === "pensioner" && isSteadyState
                ? "důchodová daň 0 % (záchranná síť 50 mld.)"
                : `ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}${
                    isSteadyState &&
                    !(custom.kind === "sro_owner" && custom.sroRetainInFirm)
                      ? " (před vlastním spořením na stáří)"
                      : ""
                  }`}
            </span>
          </div>

          <div
            className={`ds-calc__me-card ${custom.kind === "pensioner" && isSteadyState ? "" : customResult.diffRealMonthly >= 0 ? "ds-calc__me-card--highlight-pos" : "ds-calc__me-card--highlight-neg"}`}
          >
            <span className="ds-calc__kpi-label">Reálně po koši DPH</span>
            <span
              className={`ds-calc__kpi-val ${custom.kind === "pensioner" && isSteadyState ? "ds-calc__blue" : customResult.diffRealMonthly >= 0 ? "ds-calc__pos" : "ds-calc__neg"}`}
            >
              {custom.kind === "pensioner" && isSteadyState
                ? "cílový stav"
                : fmtSignedKc(customResult.diffRealMonthly)}
            </span>
            <span className="ds-calc__kpi-sub">
              koš DPH {fmtPct(customResult.vatShockPct)} (
              {customResult.vatHitMonthly >= 0 ? "−" : "+"}
              {fmtKc(Math.abs(customResult.vatHitMonthly))})
              {isSteadyState &&
              custom.kind !== "pensioner" &&
              !(custom.kind === "sro_owner" && custom.sroRetainInFirm)
                ? " · před vlastním spořením"
                : ""}
            </span>
          </div>
        </div>

        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>Rozpis vašeho výpočtu krok za krokem</span>
            <Chevron />
          </summary>
          <div className="ds-calc__details-body">
            <div className="ds-calc__steps">
              {customResult.formulaSteps.map((step, i) => (
                <div key={i}>{step}</div>
              ))}
            </div>
          </div>
        </details>
      </div>

      {/* Makro-tabulka (1:1 s tabulkou v článku) */}
      <div className="ds-calc__block">
        <div className="ds-calc__block-head">
          <div>
            <p className="ds-eyebrow">Rozpočet · srovnání s rokem 2026</p>
            <h3 className="ds-h3">Tři řádky veřejných financí</h3>
          </div>
          <div
            className="ds-calc__seg"
            role="group"
            aria-label="Spotřební daně"
          >
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "current" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "current"}
              onClick={() => updateConfig({ exciseMode: "current" })}
            >
              Spotřební dnes (180 mld.)
            </button>
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "eu_min" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "eu_min"}
              onClick={() => updateConfig({ exciseMode: "eu_min" })}
            >
              Minimum EU (130 mld.)
            </button>
          </div>
        </div>

        <div className="ds-calc__table-wrap">
          <table className="ds-calc__table">
            <thead>
              <tr>
                <th>Položka</th>
                <th className="num">Dnes (2026)</th>
                <th className="num">Vaše nastavení</th>
                <th className="num">Poznámka / bilance</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Daně do rozpočtu</strong>
                  <span className="ds-calc__row-note">
                    Y {Math.round(config.yRate * 100)} %, DPH{" "}
                    {effectiveVatDisplay}, spotřební {fmtInt(macro.exciseMld)} a
                    poplatky {fmtInt(macro.otherFeesMld)} mld.
                  </span>
                </td>
                <td className="num">{fmtMld(macro.todayRow1Mld)}</td>
                <td className="num">
                  <strong>
                    {fmtInt(macro.row1RevenueConsMld)}–
                    {fmtInt(macro.row1RevenueHrMld)}
                    {NBSP}mld.
                  </strong>
                </td>
                <td className="num">
                  potřeba {fmtMld(macro.row1NeedTotalMld)} (
                  <span
                    className={
                      macro.row1BalanceMidMld > 25
                        ? "ds-calc__pos"
                        : macro.row1BalanceMidMld >= -25
                          ? "ds-calc__blue"
                          : "ds-calc__neg"
                    }
                  >
                    {fmtSignedMld(macro.row1BalanceMidMld)}
                  </span>
                  )
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Zdravotnictví (přímo)</strong>
                  <span className="ds-calc__row-note">
                    pracující ({fmtMld(macro.healthcare.activeAdultsMld)}) +
                    děti ({fmtMld(macro.healthcare.childrenDirectMld)});{" "}
                    {isSteadyState
                      ? `důchodci z vlastních úspor / sítě (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)})`
                      : `důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)})`}{" "}
                    + stát z rozpočtu (
                    {fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})
                  </span>
                </td>
                <td className="num">{fmtMld(macro.todayRow2Mld)}</td>
                <td className="num">
                  <strong>
                    {fmtMld(macro.healthcare.directHouseholdRow2Mld)}
                  </strong>
                </td>
                <td className="num">
                  celkem {fmtMld(macro.healthcare.totalSystemFundingMld)} vs.
                  548 mld.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Starobní důchody</strong>
                  <span className="ds-calc__row-note">
                    {isSteadyState
                      ? "cílový stav: důchodová daň 0 %, záchranná síť 50 mld. v rozpočtu"
                      : `důchodová daň ${Math.round(config.pensionTaxRate * 100)} % nad X → 2,396 mil. důchodců × ${fmtKc(macro.pensionMonthlyGross)}/m`}
                  </span>
                </td>
                <td className="num">{fmtMld(macro.todayRow3Mld)}</td>
                <td className="num">
                  <strong>{fmtMld(macro.oldAgePensionsTotalMld)}</strong>
                </td>
                <td className="num">
                  základna {fmtMld(macro.pensionTaxBaseMld)}
                </td>
              </tr>
              <tr className="ds-calc__row-total">
                <td>Celkem (bez dvojího započtení)</td>
                <td className="num">{fmtMld(macro.todayConsolidatedMld)}</td>
                <td className="num">
                  {fmtInt(macro.totalConsolidatedConsMld)}–
                  {fmtInt(macro.totalConsolidatedHrMld)}
                  {NBSP}mld.
                </td>
                <td className="num">
                  střed{" "}
                  {fmtSignedMld(
                    macro.totalConsolidatedMidMld - macro.todayConsolidatedMld,
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Detailní rozpad příjmů a výdajů */}
        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>
              Detailní rozpad miliard (základna Y, DPH, výdaje obecného
              rozpočtu)
            </span>
            <Chevron />
          </summary>
          <div className="ds-calc__details-body">
            <div className="ds-calc__breakdown-grid">
              <div>
                <p className="ds-eyebrow ds-eyebrow--muted">
                  Příjmy obecného rozpočtu
                </p>
                <div className="ds-calc__kv-list">
                  <div className="ds-calc__kv">
                    <span>Daň Y (konzervativní základna)</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.yRevenueConsMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Daň Y (přesná základna Hall–Rabushka +470 mld.)</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.yRevenueHrMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Odpočet X (pracující + plné X na děti)</span>
                    <span className="ds-calc__kv-val">
                      −{fmtMld(macro.xDeductedMacroMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Výnos DPH</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.vatRevenueMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Spotřební daně + ostatní poplatky</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.exciseMld + macro.otherFeesMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>
                      Rezerva z nevyčerpaného X na děti (mimo součet ·
                      konzervativní rezerva)
                    </span>
                    <span className="ds-calc__kv-val ds-calc__muted">
                      +{fmtMld(macro.nonRefundableChildXBufferMld, 1)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p className="ds-eyebrow ds-eyebrow--muted">
                  Výdajová potřeba obecného rozpočtu
                </p>
                <div className="ds-calc__kv-list">
                  <div className="ds-calc__kv">
                    <span>Jádro státu (obrana, školy, obce, dluh, dávky)</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.row1CoreStateMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Nemocenská, mateřská a politika zaměstnanosti</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.row1SicknessSpzMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Invalidní a pozůstalostní důchody</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.row1DisabilitySurvivorMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>
                      Stát za zdravotnictví (studenti, rodičovská, nezaměstnaní,
                      invalidní důchodci, OBZP)
                    </span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.row1StateZpNonOldAgeMld, 1)}
                    </span>
                  </div>
                  <div className="ds-calc__kv">
                    <span>Navýšení invalidních důchodů a dávek kvůli DPH</span>
                    <span className="ds-calc__kv-val">
                      {fmtMld(macro.row1VatDisabilitySocialValorizationMld, 1)}
                    </span>
                  </div>
                  {macro.row1SteadySeniorSafetyNetMld > 0 && (
                    <div className="ds-calc__kv">
                      <span>Záchranná síť pro seniory (cílový stav)</span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1SteadySeniorSafetyNetMld, 1)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </details>
      </div>

      {/* Úplná průhlednost: živé vzorce + reálný TypeScript kód */}
      <div id="overeni-vypoctu" className="ds-calc__block ds-section-anchor">
        <div className="ds-calc__block-head">
          <div>
            <p className="ds-eyebrow">Průhlednost · žádná černá skříňka</p>
            <h3 className="ds-h3">Nevěřím ti, chci si to po tobě přepočítat</h3>
          </div>
          <button
            type="button"
            className="ds-btn-sm ds-btn-sm--elevated"
            onClick={() => {
              void handleCopyAuditMarkdown();
            }}
          >
            {copiedAuditText
              ? "Zadání zkopírováno"
              : "Zkopírovat výpočet pro kontrolu"}
          </button>
        </div>
        <p className="ds-body ds-calc__intro">
          Každé číslo v kalkulačce běží přímo ve vašem prohlížeči z veřejných
          dat ČSÚ, MF ČR, ČSSZ a VZP – žádný skrytý backend. Rozklikněte živé
          vzorce, přesný zdrojový kód níže nebo libovolný řádek v tabulce
          domácností, případně zkopírujte zadání jedním klikem a ověřte si ho v
          Excelu či vlastní AI (prameny dat jsou ve{" "}
          <Link
            href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
            className="ds-link"
          >
            studii 03
          </Link>
          ).
        </p>

        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>Živé vzorce s právě dosazenými čísly</span>
            <Chevron />
          </summary>
          <div className="ds-calc__details-body">
            <div className="ds-calc__formula-list">
              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  1. Daň Y na obou pohlednicích
                </span>
                <span className="ds-calc__formula-expr">
                  Základna konzervativní ={" "}
                  {fmtInt(MACRO_2026.conservativeBasePreIndirectMld)} − DPH (
                  {fmtMld(macro.vatRevenueMld, 1)}) − spotřební (
                  {fmtMld(macro.exciseMld)}) ={" "}
                  {fmtMld(macro.hrBaseBeforeXConsMld, 1)}. Po odečtu X (
                  {fmtMld(macro.xDeductedMacroMld, 1)}) ×{" "}
                  {Math.round(config.yRate * 100)} % ={" "}
                  <strong>{fmtMld(macro.yRevenueConsMld, 1)}</strong> (na přesné
                  základně Hall–Rabushka +
                  {fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld. pak{" "}
                  <strong>{fmtMld(macro.yRevenueHrMld, 1)}</strong>).
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">2. Výnos DPH</span>
                <span className="ds-calc__formula-expr">
                  {`${fmtInt(MACRO_2026.vatTaxableBaseNetMld)} mld. × ${Math.round(config.vatRate * 100)} % = ${fmtMld(macro.vatRevenueMld, 1)}.`}
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  3. Zdravotnictví (10,804 mil. obyvatel v českém zdravotnictví,
                  nulový dvojí zápočet)
                </span>
                <span className="ds-calc__formula-expr">
                  Pracující (
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge)} ×{" "}
                  {fmtKc(config.healthAdultMonthly)} × 12 ={" "}
                  {fmtMld(macro.healthcare.activeAdultsMld, 1)}) + děti (
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.children0To17)} ×{" "}
                  {fmtKc(macro.healthcare.childMonthlyCzk)} × 12 ={" "}
                  {fmtMld(macro.healthcare.childrenDirectMld, 1)}) +{" "}
                  {isSteadyState
                    ? "starobní důchodci z vlastních úspor / sítě ("
                    : "starobní důchodci z důchodů ("}
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                  {fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)}) +
                  stát za zbylé nepracující dospělé z rozpočtu (
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge)} →{" "}
                  {fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)}) ={" "}
                  <strong>
                    {fmtMld(macro.healthcare.totalSystemFundingMld, 1)}
                  </strong>{" "}
                  (dnes 548,3 mld.).
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  4. Důchodová daň a vyrovnávací srážka na dividendy vlastních
                  firem
                </span>
                <span className="ds-calc__formula-expr">
                  {isSteadyState
                    ? "Cílový stav: důchodová daň = 0 %, srážka na dividendy = 0 %, v rozpočtu zůstává záchranná síť 50 mld."
                    : `Základna nad X pracujících = 4 484,6 − vyčerpané X pracujících (${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)}) = ${fmtMld(macro.pensionTaxBaseMld, 1)} × ${Math.round(config.pensionTaxRate * 100)} % = ${fmtMld(macro.oldAgePensionsTotalMld, 1)} ÷ (${fmtInt(DEMOGRAPHY_2026.oldAgePensionersTotal)} × 12) = ${fmtKc(macro.pensionMonthlyGross)}/m (${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} ZP). Vyrovnávací srážka na vyplácené zisky vlastních firem d* = t / (1 − Y) = ${fmtPct(macro.sroNeutralWithholdingRate * 100, 2)} → celkové zdanění výplaty nad X přesně Y + t = ${fmtPct(macro.combinedMarginalRateAboveXPct, 1)}.`}
                </span>
              </div>
            </div>
          </div>
        </details>

        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>
              Přesný zdrojový kód výpočtu · TypeScript (engine.ts ·{" "}
              {fmtInt(modelSources.engineLineCount)}
              {NBSP}řádků)
            </span>
            <Chevron />
          </summary>
          <div
            className="ds-calc__code-scroll"
            tabIndex={0}
            role="region"
            aria-label="Zdrojový kód výpočetního enginu kalkulačky (TypeScript)"
            dangerouslySetInnerHTML={{ __html: modelSources.engineHtml }}
          />
        </details>

        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>
              Ověřená vstupní data ČR 2026 · TypeScript (data.ts ·{" "}
              {modelSources.dataLineCount} řádků)
            </span>
            <Chevron />
          </summary>
          <div
            className="ds-calc__code-scroll"
            tabIndex={0}
            role="region"
            aria-label="Vstupní data České republiky 2026 pro kalkulačku (TypeScript)"
            dangerouslySetInnerHTML={{ __html: modelSources.dataHtml }}
          />
        </details>
      </div>
    </section>
  );
};
