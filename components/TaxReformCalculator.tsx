"use client";

import Link from "next/link";
import {
  type FC,
  Fragment,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  InteractivePostcards,
  MAX_CHILDREN,
  fmtCleanDec,
  fmtInt,
  fmtKc,
  fmtPct,
} from "@/components/InteractivePostcards";
import { NBSP, czechNbsp } from "@/lib/czech-typography";
import { replaceUrlHash } from "@/lib/history";
import {
  DEFAULT_PETADVACITKY_CONFIG,
  DEMOGRAPHY_2026,
  HEALTH_DISJOINT_GROUPS_2026,
  HealthAdultMonthly,
  HealthChildWeight,
  LAW_2026,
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
  type OsvcLumpSumRate,
  type SevenNumberConfig,
} from "@/lib/tax-reform-model";
import type { HighlightedModelSource } from "@/lib/tax-reform-model/source-code";
import "./TaxReformCalculator.css";

export interface TaxReformCalculatorProps {
  modelSources: HighlightedModelSource;
  postcardsBridge: ReactNode;
  politicalRealityHeading?: string;
  politicalRealityNote?: ReactNode;
}

const CHILDREN_OPTIONS = Array.from({ length: MAX_CHILDREN + 1 }, (_, n) => n);

function fmtSignedKc(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) return `0${NBSP}Kč`;
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${fmtInt(Math.abs(rounded))}${NBSP}Kč`;
}

function fmtNumDec(n: number, decimals = 1): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < 0 ? "−" : ""}${body}`;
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
  postcardsBridge,
  politicalRealityHeading,
  politicalRealityNote,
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
  const engineCodeRef = useRef<HTMLDivElement>(null);
  const dataCodeRef = useRef<HTMLDivElement>(null);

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
  const [pausalActivityRate, setPausalActivityRate] =
    useState<OsvcLumpSumRate>(0.6);

  const result = useMemo(() => runTaxReformCalculator(config), [config]);
  const { macro, households } = result;

  const customResult = useMemo(
    () =>
      evaluateCustomProfile(
        {
          ...custom,
          statutoryExpenseRate:
            custom.kind === "osvc_pausal"
              ? pausalActivityRate
              : custom.statutoryExpenseRate,
        },
        config,
        macro,
      ),
    [custom, pausalActivityRate, config, macro],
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
  const hasPensionHealthShortfall =
    !isSteadyState && macro.pensionerHealthShortfallMonthly > 0;
  const hasPartialSeniorZpTopUp = hasPensionHealthShortfall;
  const hasSeniorDirectZpUpperBound =
    isSteadyState || hasPensionHealthShortfall;
  const isEuMin = config.exciseMode === "eu_min";
  const yPct = Math.round(config.yRate * 100);
  const penPct = Math.round(config.pensionTaxRate * 100);
  const vatPct = Math.round(config.vatRate * 100);
  const sroWithholdingPctText = fmtCleanDec(
    macro.sroNeutralWithholdingRate * 100,
  );
  const naiveTaxSumPct = yPct + (isSteadyState ? 0 : penPct) + vatPct;
  const directMarginalRate = Math.min(
    1,
    config.yRate + (isSteadyState ? 0 : config.pensionTaxRate),
  );
  const totalMarginalWithVatPct =
    (1 - (1 - directMarginalRate) / (1 + config.vatRate)) * 100;
  const marginalWithVatLabel =
    Math.abs(totalMarginalWithVatPct - Math.round(totalMarginalWithVatPct)) <
    0.05
      ? `${Math.round(totalMarginalWithVatPct)}${NBSP}%`
      : fmtPct(totalMarginalWithVatPct, 1);
  const family4HealthMonthly = Math.round(
    2 * config.healthAdultMonthly + 2 * macro.healthcare.childMonthlyCzk,
  );
  const vatDeltaAbs = Math.abs(macro.healthcare.vatPurchasesDeltaMld)
    .toFixed(1)
    .replace(".", ",");
  const vatDeltaSign = macro.healthcare.vatPurchasesDeltaMld >= 0 ? "+" : "−";
  const todayHealthRounded = Math.round(macro.healthcare.todaySystemFundingMld);
  const b2cExciseSharePct = Math.round(
    MACRO_2026.exciseNonDeductibleShare * 100,
  );
  const euMinExciseDropMld =
    MACRO_2026.exciseEuMinMld - MACRO_2026.exciseCurrentMld;
  const euMinVatBaseDropMld =
    Math.abs(euMinExciseDropMld) * MACRO_2026.exciseNonDeductibleShare;

  const handleCopyAuditMarkdown = async () => {
    const extractCode = (el: HTMLDivElement | null): string =>
      (
        el?.querySelector("code")?.textContent ??
        el?.textContent ??
        ""
      ).trimEnd();
    const engineSource = extractCode(engineCodeRef.current);
    const dataSource = extractCode(dataCodeRef.current);
    const codeSections: string[] = [];
    if (engineSource) {
      codeSections.push(
        "",
        "## Zdrojový kód: lib/tax-reform-model/engine.ts",
        "```ts",
        engineSource,
        "```",
      );
    }
    if (dataSource) {
      codeSections.push(
        "",
        "## Vstupní data: lib/tax-reform-model/data.ts",
        "```ts",
        dataSource,
        "```",
      );
    }

    const lines = [
      "# Zadání pro kontrolu výpočtu – Kalkulačka daní na dvě pohlednice (ČR 2026)",
      `Stav výpočtu: ${modelSources.modelDate}`,
      "",
      "## Rozsah kontroly",
      "- Výpočet je záměrně čistě statické makro a mikro účetnictví: neodhaduje druhořadé změny chování (kolik lidé utratí, kolik nakoupí v zahraničí, kolik firmy investují ani kolik se přesune do šedé ekonomiky).",
      "- Prosím ověř: (1) matematiku vzorců a interní účetní konzistenci mezi Řádkem 1, 2 a 3, (2) soulad s českým daňovým právem 2026 (zák. č. 586/1992 Sb., 589/1992 Sb., 592/1992 Sb., § 36 odst. 1 a odst. 3 písm. a) ZDPH, § 2a odst. 5 ZDP, NV č. 365/2025 Sb.), (3) primární data ČSÚ, MF ČR, Eurostatu (naio_10_cp16, gov_10a_exp, hlth_sha11_hchf) a ČSSZ.",
      isSteadyState
        ? "- Řádek 1 porovnává náhradu dnešního výběru daní při zachování dnešního schodku (~2,8 % HDP dle listopadové predikce MF ČR; srpnová 2,7 %), nikoli vyrovnaný rozpočet. Při 0 % důchodové dani je srážka z dividend vlastních s. r. o. 0 %; konzervativně nezapočítanou rezervou zůstává čistý export (NX ≈ +436 mld. Kč)."
        : `- Řádek 1 porovnává náhradu dnešního výběru daní při zachování dnešního schodku (~2,8 % HDP dle listopadové predikce MF ČR; srpnová 2,7 %), nikoli vyrovnaný rozpočet. Konzervativně nezapočítané rezervy: přechodová ${sroWithholdingPctText}% srážka z dividend vlastních s. r. o. a čistý export (NX ≈ +436 mld. Kč).`,
      `- Kalibrace vychází z hotovostní predikce MF ČR VIII/2026 (${fmtMld(MACRO_2026.totalCashGfsMld, 1)} Kč, bez převodu na akruální metodiku ESA 2010). Uváděný „střed“ (${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 1)} při aktuálním nastavení) je výslovně aritmetický střed mezi konzervativní základnou (${fmtMld(macro.hrBaseBeforeXConsMld, 0)}) a rozšířenou domácí základnou Hall–Rabushka (${fmtMld(macro.hrBaseBeforeXHrMld, 0)}).`,
      `- Dnešní efektivní sazba DPH ${fmtPct(MACRO_2026.effectiveVatRateToday * 100, 2)} je empirický modelový předpoklad (poblíž agregátních odhadů MF ČR ~18,8 %; veřejný sešit FS neuvádí rozpad základů podle sazeb; citlivost ±0,25 p. b. ≈ ∓12 mld. Kč; bod zvratu středu 18,99 % při výchozích pětadvacítkách).`,
      "- Vlastní profil „Jak to vyjde mně?“ zjednodušeně počítá děti do 18 let (zletilé studenty 18–26 let hradí v makru stát) a standardního zaměstnance bez výjimky z minimálního ZP (výjimky pro studenty/důchodce na částečný úvazek neřeší).",
      `- Výše uvedené metodické předpoklady a kalibrace zdokumentované v data.ts (statický výpočet, hotovostní základ MF ČR VIII/2026, empirická efektivní DPH ${fmtPct(MACRO_2026.effectiveVatRateToday * 100, 2)}, kalibrace nákupů ${MACRO_2026.row1PublicPurchases12Mld}/${MACRO_2026.row1PublicPurchases21Mld}/${MACRO_2026.healthcarePurchases12Mld}/${MACRO_2026.healthcarePurchases21Mld}, odhad zisků OSVČ a aritmetický střed mezi dolní a horní základnou H&R) jsou vědomé a přiznané volby tohoto modelu – jako nálezy k opravě prosím vykazuj výhradně chyby ve výpočtu, interní rozpory v kódu, nesoulad se zákonem ČR 2026 nebo faktické chyby v citovaných primárních datech.`,
      "- Celý zdrojový kód (engine.ts i data.ts) je přiložen doslovně níže – není třeba nic stahovat z internetu.",
      "",
      "## Aktivních 7 parametrů",
      `- 1. Jednotná daň Y: ${yPct} %`,
      `- 2. Jednotná DPH: ${vatPct} % (celková mezní zátěž nad oběma minimy X při plně zdaněné spotřebě: ${fmtCleanDec(totalMarginalWithVatPct)} %, nikoli ${naiveTaxSumPct} %)`,
      `- 3. Důchodová daň nad X pracujícího: ${penPct} %`,
      `- 4. Nezdanitelné X (pracující): ${fmtInt(config.xWorkerYearly)} Kč/rok`,
      `- 5. Nezdanitelné X (dítě): ${fmtInt(config.xChildYearly)} Kč/rok`,
      `- 6. Zdravotnictví dospělý: ${fmtInt(config.healthAdultMonthly)} Kč/měs.`,
      `- 7. Dětská sazba zdravotnictví: ${Math.round(config.healthChildWeight * 100)} % (${fmtInt(macro.healthcare.childMonthlyCzk)} Kč/měs.)`,
      `- Spotřební daně: ${isEuMin ? `Minimum EU (${fmtMld(MACRO_2026.exciseEuMinMld, 0)} Kč)` : `Dnešní úroveň 2026 (${fmtMld(MACRO_2026.exciseCurrentMld, 1)} Kč)`}`,
      "",
      "## Vstupy a makro-výpočet (v mld. Kč)",
      `- Invariantní předdaňová základna Y (${fmtInt(MACRO_2026.conservativeBasePreIndirectMld)} − ${fmtNumDec(MACRO_2026.revenuesCash.vatMld, 1)} − ${fmtNumDec(MACRO_2026.revenuesCash.exciseMld, 1)}): ${fmtMld(macro.preIndirectFactorBaseConsMld, 1)} (+${fmtMld(MACRO_2026.exactHrBaseAddonMld, 0)} rozšířená domácí základna Hall–Rabushka, horní odhad bez čistého exportu NX ≈ +436 mld.)`,
      `- Efektivní základna DPH bez daně: ${fmtMld(macro.vatBaseEffectiveMld, 1)} (základna dnes ${fmtMld(MACRO_2026.vatTaxableBaseNetMld, 1)}; vliv spotřebních daní dle § 36 odst. 1 a odst. 3 písm. a) ZDPH při empirickém B2C podílu ${b2cExciseSharePct} %: ${fmtSignedMld(macro.vatExciseDeltaMld, 1)}) → DPH = ${fmtMld(macro.vatRevenueMld, 1)}`,
      `- Odpočet X (vyčerpané X pracujících ${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)} + plné X na děti ${fmtMld(macro.xExhaustion.naiveChildXMld, 1)}): ${fmtMld(macro.xDeductedMacroMld, 1)}`,
      `- Rezerva z nevyčerpaného X na děti (mimo součet · konzervativní rezerva): ${fmtSignedMld(macro.nonRefundableChildXBufferMld, 1)}`,
      `- Daň Y: ${fmtMld(macro.yRevenueConsMld, 1)} až ${fmtMld(macro.yRevenueHrMld, 1)}`,
      `- Řádek 1 (Obecný rozpočet): příjmy ${fmtMld(macro.row1RevenueConsMld, 1)} až ${fmtMld(macro.row1RevenueHrMld, 1)} vs. potřeba ${fmtMld(macro.row1NeedTotalMld, 1)} (vč. neodečitatelné DPH nákupů S.13 ${fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}) → saldo ${fmtSignedMld(macro.row1BalanceConsMld, 1)} konz. / ${fmtSignedMld(macro.row1BalanceMidMld, 1)} střed`,
      `- Řádek 2 (Zdravotnictví): přímo pracující + děti ${fmtMld(macro.healthcare.activeAdultsMld + macro.healthcare.childrenDirectMld, 1)}${
        isSteadyState
          ? ` + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)} důchodci z úspor (horní odhad v Řádku 2 celkem ${fmtMld(macro.healthcare.directHouseholdRow2Mld, 1)}; část za nemajetné kryje záchranná síť 50 mld. v Řádku 1)`
          : hasPartialSeniorZpTopUp
            ? `, důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)} doplatek z úspor (horní odhad v Řádku 2 celkem ${fmtMld(macro.healthcare.directHouseholdRow2Mld, 1)})`
            : `, důchodci z Řádku 3 ${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)}`
      }, stát za ${fmtInt(HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge)} nepracujících ${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)} → celkem ${fmtMld(macro.healthcare.totalSystemFundingMld, 1)} vs. DPH-upravená potřeba ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} (dnešní výběr ${fmtMld(MACRO_2026.zpPublicFundedTodayMld, 1)} ${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)} DPH; saldo ${fmtSignedMld(macro.healthcare.systemBalanceVsTodayVatAdjustedMld, 1)})`,
      `- Společná reálná bilance prvních dvou řádků (ruší kruhový tok DPH 7 zdravotních pojišťoven → stát): ${fmtSignedMld(macro.combinedRow1Row2RealBalanceConsMld, 1)} konzervativně / ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 1)} střed / ${fmtSignedMld(macro.combinedRow1Row2RealBalanceHrMld, 1)} při rozšířené domácí základně Hall–Rabushka (horní odhad)`,
      `- Řádek 3 (Důchody): základna nad X = ${fmtNumDec(MACRO_2026.pensionTaxBaseBroadMld, 1)} − ${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)} = ${fmtMld(macro.pensionTaxBaseMld, 1)} × ${penPct} % = ${fmtMld(macro.oldAgePensionsTotalMld, 1)} ÷ (2,396 mil. × 12) = ${fmtKc(macro.pensionMonthlyGross)}/měs. (${
        hasPensionHealthShortfall
          ? `0 Kč na život, doplatek na zdravotnictví z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}/měs.`
          : `${fmtKc(macro.pensionerNetLivingMonthly)} na život`
      }); vyrovnávací srážka s. r. o. d* = t / (1 − Y) = ${fmtPct(macro.sroNeutralWithholdingRate * 100, 2)}`,
      `- Konsolidovaný výběr celkem${hasSeniorDirectZpUpperBound ? " (horní odhad)" : ""}: ${fmtInt(macro.totalConsolidatedConsMld)}–${fmtInt(macro.totalConsolidatedHrMld)} mld. (střed ${fmtMld(macro.totalConsolidatedMidMld, 0)} vs. dnes ${fmtMld(MACRO_2026.totalCashGfsMld, 0)})`,
      "",
      `## ${households.length} typových domácností (měsíčně, reálně po DPH${isEuMin ? " a spotřebních daních" : ""})`,
      ...households.map((h) =>
        h.isNonComparableSteadyStatePensioner ||
        h.newNetNominalMonthly === null ||
        h.diffNominalMonthly === null ||
        h.diffRealMonthly === null
          ? `- ${h.label}: dnes ${fmtKc(h.todayNetMonthly)} → nelze vyčíslit bez znalosti úspor (${
              isSteadyState
                ? "cílový stav při 0 % důchodové dani"
                : `státní důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje zdravotnictví ${fmtKc(config.healthAdultMonthly)}`
            })`
          : `- ${h.label} (${h.shortNote}): dnes ${fmtKc(h.todayNetMonthly)} → nově ${fmtKc(h.newNetNominalMonthly)} (na účet ${fmtSignedKc(h.diffNominalMonthly)}, reálně po DPH${isEuMin ? ` a spotř. [úspora spotř. +${fmtKc(h.exciseSavingMonthly ?? 0)}]` : ""} ${fmtSignedKc(h.diffRealMonthly)})`,
      ),
      "",
      "Prosím přepočítej vzorce v přiloženém kódu a zkontroluj, zda makro účetnictví i dopady na domácnosti sedí se zákonem a daty 2026.",
      ...codeSections,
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

  const getDisplayDiff = (h: HouseholdImpactResult): number | null => {
    if (h.isNonComparableSteadyStatePensioner) return null;
    if (!showRealAfterVat) {
      if (h.diffNominalMonthly === null) return null;
      return includePrivateSaving && isSteadyState
        ? h.diffNominalMonthly - h.privateSavingMonthly
        : h.diffNominalMonthly;
    }
    return includePrivateSaving && isSteadyState
      ? h.diffRealAfterSavingMonthly
      : h.diffRealMonthly;
  };

  const combinedRow1Row2Status =
    macro.combinedRow1Row2RealBalanceMidMld > 15
      ? "pos"
      : macro.combinedRow1Row2RealBalanceMidMld >= -15
        ? "blue"
        : "neg";

  const zpStatus =
    macro.healthcare.systemBalanceVsTodayVatAdjustedMld > 15
      ? "pos"
      : macro.healthcare.systemBalanceVsTodayVatAdjustedMld >= -15
        ? "blue"
        : "neg";

  const totalDeltaMid =
    macro.totalConsolidatedMidMld - macro.todayConsolidatedMld;
  const vatSelfMld =
    macro.row1VatPublicPurchasesMld + macro.healthcare.vatPurchasesDeltaMld;
  const benefitsVatMld = macro.row1VatDisabilitySocialValorizationMld;
  const pensionsNetChangeMld =
    macro.oldAgePensionsTotalMld -
    macro.healthcare.oldAgePensionersFromRow3Mld -
    macro.todayRow3Mld;

  const effectiveVatDisplay = `${Math.round(config.vatRate * 100)}${NBSP}%`;

  const handleRoleChange = (kind: HouseholdGroup) => {
    setCustom((prev) => {
      let nextAmount = prev.monthlyAmount;
      if (kind === "pensioner" && prev.kind !== "pensioner") {
        nextAmount = LAW_2026.pensionAvgOldAgeMonthly;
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
      return {
        ...prev,
        kind,
        monthlyAmount: nextAmount,
      };
    });
  };

  return (
    <>
      <InteractivePostcards
        config={config}
        macro={macro}
        childrenCount={custom.children}
        onChildrenChange={(children) =>
          setCustom((prev) => ({
            ...prev,
            children: Math.min(MAX_CHILDREN, Math.max(0, Math.round(children))),
          }))
        }
        bridgeContent={postcardsBridge}
      />

      <section
        id="kalkulacka"
        aria-labelledby="kalkulacka-nadpis"
        className="ds-calc"
      >
        <span id="okruh-07" className="ds-section-anchor" aria-hidden="true" />
        <div className="ds-impl-section-head">
          <h2 id="kalkulacka-nadpis" className="ds-h2">
            Kalkulačka daňové reformy
          </h2>
          <span className="ds-meta">
            {czechNbsp(`ČR${NBSP}2026 · stav k ${modelSources.modelDate}`)}
          </span>
        </div>
        <div className="ds-calc__guide">
          <p className="ds-body ds-calc__guide-p">
            {czechNbsp(
              `A nyní si můžete zahrát na politiky a nastavit všech sedm čísel; výchozí pětadvacítky ve středním odhadu pokrývají dnešní stát. Karta „Stát${NBSP}+${NBSP}zdravotnictví“ pod táhly ukazuje rozdíl proti dnešku – v minusu musí stát ušetřit (nebo se ještě víc zadlužit), v plusu může utrácet víc. Důchody se počítají zvlášť: kolik vybere důchodová daň, tolik se rozdělí důchodcům. Co které táhlo udělá, uvidíte hned v tabulce domácností:`,
            )}
          </p>
          <ul className="ds-body ds-calc__guide-list">
            <li>
              <strong>
                {czechNbsp(`01${NBSP}Daň${NBSP}Y a 02${NBSP}Jednotná DPH:`)}
              </strong>{" "}
              {czechNbsp(
                "nižší sazby výběr sníží, vyšší ho zvýší – každý procentní bod je zhruba 28 miliard ročně. Nižší Y uleví pracujícím, nižší DPH všem včetně důchodců.",
              )}
            </li>
            <li>
              <strong>{czechNbsp(`03${NBSP}Důchodová daň:`)}</strong>{" "}
              {czechNbsp(
                "nižší nechá pracujícím víc peněz, ale klesne starobní důchod – a naopak.",
              )}
            </li>
            <li>
              <strong>{czechNbsp(`04${NBSP}Pracující / rok:`)}</strong>{" "}
              {czechNbsp(
                `vyšší X pomůže nižším příjmům a rodinám. Aby bilance vyšla, musí jít nahoru daň${NBSP}Y, kterou zaplatí vyšší příjmy, a klesne i důchod, protože X platí i pro důchodovou daň.`,
              )}
            </li>
            <li>
              <strong>{czechNbsp(`05${NBSP}Každé dítě / rok:`)}</strong>{" "}
              {czechNbsp(
                `vyšší X pomůže rodinám, které platí daň${NBSP}Y – samoživitelce s nízkou mzdou ne, X na dítě se nevyplácí. Aby bilance vyšla, zaplatí to hlavně bezdětní vyšší daní${NBSP}Y.`,
              )}
            </li>
            <li>
              <strong>{czechNbsp(`06${NBSP}Dospělý / měs.:`)}</strong>{" "}
              {czechNbsp(
                `nižší platba za zdravotnictví pomůže lidem pod mediánem a důchodcům. Aby bilance vyšla, zaplatí to střední a vyšší příjmy vyšší daní${NBSP}Y.`,
              )}
            </li>
            <li>
              <strong>{czechNbsp(`07${NBSP}Poměr pro dítě:`)}</strong>{" "}
              {czechNbsp(
                `nižší platba za zdravotnictví dětí pomůže rodinám. Aby bilance vyšla, zaplatí to hlavně bezdětní vyšší daní${NBSP}Y.`,
              )}
            </li>
          </ul>
        </div>

        {/* Ovládací panel: 7 čísel + přepínače */}
        <div className="ds-calc__deck">
          <div className="ds-calc__groups">
            {/* Skupina 1: Tři procentní daně (3 sloupce) */}
            <div className="ds-calc__group">
              <div className="ds-calc__group-head">
                <span className="ds-calc__group-title">Daně</span>
                <span className="ds-calc__group-meta">
                  {isSteadyState
                    ? czechNbsp(
                        `nad${NBSP}X: ${yPct} % z příjmu a ${vatPct} % při výdaji =${NBSP}`,
                      )
                    : czechNbsp(
                        `nad${NBSP}X: ${yPct}${NBSP}+${NBSP}${penPct} % z příjmu a ${vatPct} % při výdaji =${NBSP}`,
                      )}
                  <strong>{marginalWithVatLabel}</strong>
                  {czechNbsp(`, ne ${naiveTaxSumPct} %`)}
                </span>
              </div>

              <div className="ds-calc__sliders ds-calc__sliders--3">
                {/* 1. Y */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-y" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">01</span>
                      <span>Daň Y</span>
                    </label>
                    <span className="ds-calc__slider-val">
                      {yPct}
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
                    value={yPct}
                    onChange={(e) => {
                      const parsed = YRate.fromUnknown(
                        Number(e.target.value) / 100,
                      );
                      if (parsed.ok) updateConfig({ yRate: parsed.value });
                    }}
                  />
                  <div className="ds-calc__slider-sub">
                    <span>lidi (nad X), OSVČ i{NBSP}firmy</span>
                  </div>
                </div>

                {/* 2. DPH */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-vat" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">02</span>
                      <span>Jednotná DPH</span>
                    </label>
                    <span className="ds-calc__slider-val">
                      {effectiveVatDisplay}
                    </span>
                  </div>
                  <input
                    id="calc-vat"
                    type="range"
                    className="ds-range"
                    min={15}
                    max={30}
                    step={1}
                    autoComplete="off"
                    value={vatPct}
                    onChange={(e) => {
                      const parsed = VatRate.fromUnknown(
                        Number(e.target.value) / 100,
                      );
                      if (parsed.ok) updateConfig({ vatRate: parsed.value });
                    }}
                  />
                  <div className="ds-calc__slider-sub">
                    <span>
                      EU min. 15{NBSP}% · výnos {fmtMld(macro.vatRevenueMld)}
                    </span>
                  </div>
                </div>

                {/* 3. Důchodová daň nad X pracujícího */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-pen" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">03</span>
                      <span>Důchodová daň</span>
                    </label>
                    <span className="ds-calc__slider-val">
                      {penPct}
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
                    value={penPct}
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
                        ? `0${NBSP}% = cílový stav · důchody z${NBSP}úspor`
                        : `nad X · důchod ${fmtKc(macro.pensionMonthlyGross)}/měs.`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skupina 2: Nezdanitelné minimum X (2 sloupce) */}
            <div className="ds-calc__group">
              <div className="ds-calc__group-head">
                <span className="ds-calc__group-title">
                  Nezdanitelné minimum X
                </span>
                <span className="ds-calc__group-meta">
                  4členná rodina: až{NBSP}
                  <strong>
                    {fmtKc(2 * config.xWorkerYearly + 2 * config.xChildYearly)}
                    /rok
                  </strong>{" "}
                  bez daně Y
                </span>
              </div>

              <div className="ds-calc__sliders">
                {/* 4. X dospělý */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-xw" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">04</span>
                      <span>Pracující / rok</span>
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
                      if (parsed.ok)
                        updateConfig({ xWorkerYearly: parsed.value });
                    }}
                  />
                  <div className="ds-calc__slider-sub">
                    <span>
                      {fmtKc(config.xWorkerYearly / 12)}/měs. bez daně Y
                      {!isSteadyState ? ` i${NBSP}důchodové` : ""}
                    </span>
                  </div>
                </div>

                {/* 5. X dítě */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-xc" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">05</span>
                      <span>Každé dítě / rok</span>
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
                      const parsed = XChildYearly.fromUnknown(
                        Number(e.target.value),
                      );
                      if (parsed.ok)
                        updateConfig({ xChildYearly: parsed.value });
                    }}
                  />
                  <div className="ds-calc__slider-sub">
                    <span>
                      jen pro daň Y · 2 děti = +
                      {fmtInt((2 * config.xChildYearly) / 1000)}
                      {NBSP}tis./rok
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skupina 3: Zdravotnictví (2 sloupce) */}
            <div className="ds-calc__group">
              <div className="ds-calc__group-head">
                <span className="ds-calc__group-title">
                  Zdravotnictví (mimo mzdu)
                </span>
                <span className="ds-calc__group-meta">
                  {czechNbsp("4členná rodina: ")}
                  <strong>{fmtKc(family4HealthMonthly)}/měs.</strong>
                  {czechNbsp(" bez ohledu na příjem")}
                </span>
              </div>

              <div className="ds-calc__sliders">
                {/* 6. ZP dospělý */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-zp" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">06</span>
                      <span>Dospělý / měs.</span>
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
                    <span>pevná platba nezávislá na příjmu</span>
                  </div>
                </div>

                {/* 7. ZP dítě poměr */}
                <div className="ds-calc__slider">
                  <div className="ds-calc__slider-head">
                    <label htmlFor="calc-zpc" className="ds-calc__slider-title">
                      <span className="ds-calc__slider-num">07</span>
                      <span>Poměr pro dítě</span>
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
                      dítě platí {fmtKc(macro.healthcare.childMonthlyCzk)}/měs.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="ds-calc__deck-footer">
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
              {isSteadyState
                ? czechNbsp(
                    `horní odhad (vč. až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} zdravotnictví důchodců) · dnes ${fmtMld(MACRO_2026.totalCashGfsMld, 0)}`,
                  )
                : hasPensionHealthShortfall
                  ? czechNbsp(
                      `horní odhad (vč. až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} doplatku zdravotnictví z úspor) · dnes ${fmtMld(MACRO_2026.totalCashGfsMld, 0)}`,
                    )
                  : `dnes ${fmtMld(MACRO_2026.totalCashGfsMld, 0)} (${fmtSignedMld(
                      macro.totalConsolidatedMidMld -
                        macro.todayConsolidatedMld,
                    )} střed)`}
            </span>
          </div>

          <div
            className={`ds-calc__kpi ds-calc__kpi--${combinedRow1Row2Status}`}
          >
            <span className="ds-calc__kpi-label">
              Stát{NBSP}+ zdravotnictví
            </span>
            <span
              className={`ds-calc__kpi-val ${combinedRow1Row2Status === "pos" ? "ds-calc__pos" : combinedRow1Row2Status === "blue" ? "ds-calc__blue" : "ds-calc__neg"}`}
            >
              {fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}
            </span>
            <span className="ds-calc__kpi-sub">
              {czechNbsp(
                `bilance střed · konz. ${fmtSignedMld(macro.combinedRow1Row2RealBalanceConsMld, 1)} · horní ${fmtSignedMld(macro.combinedRow1Row2RealBalanceHrMld, 0)}`,
              )}
            </span>
          </div>

          <div className={`ds-calc__kpi ds-calc__kpi--${zpStatus}`}>
            <span className="ds-calc__kpi-label">Zdravotnictví celkem</span>
            <span
              className={`ds-calc__kpi-val ${zpStatus === "pos" ? "ds-calc__pos" : zpStatus === "blue" ? "ds-calc__blue" : "ds-calc__neg"}`}
            >
              {fmtMld(macro.healthcare.totalSystemFundingMld)}
            </span>
            <span className="ds-calc__kpi-sub">
              {czechNbsp(
                `potřeba ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 0)} (dnes ${fmtInt(todayHealthRounded)}${NBSP}${vatDeltaSign}${NBSP}${vatDeltaAbs} za DPH)${hasSeniorDirectZpUpperBound ? " · horní odhad" : ""}`,
              )}
            </span>
          </div>

          <div className="ds-calc__kpi ds-calc__kpi--blue">
            <span className="ds-calc__kpi-label">Starobní důchod</span>
            <span className="ds-calc__kpi-val">
              {isSteadyState ? `0${NBSP}Kč` : fmtKc(macro.pensionMonthlyGross)}
            </span>
            <span className="ds-calc__kpi-sub">
              {isSteadyState
                ? "cílový stav po doběhu průběžných důchodů · vlastní úspory"
                : hasPensionHealthShortfall
                  ? czechNbsp(
                      `0 Kč na život · zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)} · srážka s. r. o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`,
                    )
                  : `${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} zdravotnictví · srážka s.${NBSP}r.${NBSP}o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`}
            </span>
          </div>
        </div>

        {/* Tabulka 15 typických případů – hned pod táhly a KPI */}
        <div className="ds-calc__block">
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">
              Dopad na konkrétní domácnosti (klikněte pro rozpis)
            </h3>
          </div>

          <p className="ds-body ds-calc__intro">
            {czechNbsp("Pětadvacítky nejsou návrhem ")}
            <em>{czechNbsp("Dekonstrukce státu")}</em>
            {czechNbsp(
              " – jsou to jen výchozí čísla, která ve středním odhadu pokrývají dnešní stát. Vlastní čísla si nastavíte táhly výše a tabulka se hned přepočítá. Ukazuje měsíční rozdíl proti dnešku v korunách – nominálně (na účet), nebo reálně (po DPH).",
            )}
          </p>

          <ul className="ds-body ds-calc__guide-list ds-calc__guide-list--table">
            <li>
              <strong>DPH:</strong>{" "}
              {czechNbsp(
                "u běžných mezd dělá rozdíl hlavně ona – výchozích 25 % místo dnešních 21 %, a to i na zboží, které má dnes 12 %.",
              )}
            </li>
            <li>
              <strong>{czechNbsp("Tabulka nepočítá")}</strong>{" "}
              {czechNbsp(
                "zrušenou daň z nemovitostí (asi 24 miliard ročně) ani z úroků a akcií (včetně dividend drobných akcionářů) – vlastníci bytů a střadatelé ušetří navíc. Nepočítá ani dávky: superdávka s testem příjmu i majetku zůstává a stát ji zvedne o dopad DPH.",
              )}
            </li>
            <li>
              <strong>{czechNbsp("OSVČ i majitel s. r. o.")}</strong>{" "}
              {czechNbsp(
                "zaplatí při jakémkoli nastavení přesně tolik jako zaměstnanec se stejným příjmem. To není chyba, ale záměr.",
              )}
            </li>
          </ul>

          <div
            className="ds-calc__seg ds-calc__table-seg"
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
              {isEuMin ? czechNbsp("Reálně po DPH a spotř.") : "Reálně po DPH"}
            </button>
            {isSteadyState && (
              <button
                type="button"
                className={`ds-calc__seg-btn ds-calc__seg-btn--blue${includePrivateSaving ? " ds-calc__seg-btn--active" : ""}`}
                aria-pressed={includePrivateSaving}
                onClick={() => setIncludePrivateSaving((v) => !v)}
              >
                −10{NBSP}% vlastní spoření
              </button>
            )}
          </div>

          <div className="ds-calc__table-wrap">
            <table className="ds-calc__table">
              <thead>
                <tr>
                  <th>Domácnost / profese</th>
                  <th className="num">Dnes čistě</th>
                  <th className="num">Nově čistě</th>
                  <th className="num">
                    {showRealAfterVat
                      ? isEuMin
                        ? czechNbsp("Rozdíl po DPH a spotř.")
                        : "Rozdíl po DPH"
                      : "Rozdíl na účet"}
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
                  const isNonComparable = h.isNonComparableSteadyStatePensioner;
                  const diff = getDisplayDiff(h);
                  const isPos = diff !== null && Math.round(diff) >= 0;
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
                              {czechNbsp(h.label)}
                              <span className="ds-calc__row-note">
                                {czechNbsp(h.shortNote)}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="num">{fmtKc(h.todayNetMonthly)}</td>
                        <td className="num">
                          {isNonComparable || h.newNetNominalMonthly === null
                            ? `z${NBSP}úspor`
                            : fmtKc(h.newNetNominalMonthly)}
                        </td>
                        <td className="num">
                          {isNonComparable || diff === null ? (
                            <>
                              <span className="ds-calc__diff-pill ds-calc__diff-pill--neutral">
                                nelze vyčíslit
                              </span>{" "}
                              <span className="ds-calc__row-note">
                                bez znalosti úspor
                              </span>
                            </>
                          ) : (
                            <span
                              className={`ds-calc__diff-pill ${isPos ? "ds-calc__diff-pill--pos" : "ds-calc__diff-pill--neg"}`}
                            >
                              {fmtSignedKc(diff)}
                            </span>
                          )}
                        </td>
                        <td className="num">
                          {isNonComparable ||
                          h.newEffectiveDirectPct === null ? (
                            "—"
                          ) : (
                            <>
                              {fmtPct(h.todayEffectivePct)} →{" "}
                              <strong>{fmtPct(h.newEffectiveDirectPct)}</strong>
                            </>
                          )}
                        </td>
                        <td className="num">
                          {fmtPct(h.localMarginalRatePct)}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="ds-calc__row-detail">
                          <td colSpan={6}>
                            <div className="ds-calc__steps">
                              {h.formulaSteps.map((step, i) => (
                                <div key={i}>{czechNbsp(step)}</div>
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

        {/* Osobní kalkulačka: Jak to vyjde mně – hned pod 15 případy */}
        <div className="ds-calc__me" aria-labelledby="calc-me-heading">
          <div className="ds-calc__block-head">
            <h3 id="calc-me-heading" className="ds-h3">
              Jak to vyjde mně?
            </h3>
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
                      : "Dnešní hrubý měsíční důchod (Kč)"}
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
                  Mzda partnera (0 = sám)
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
                  Skutečné náklady (% z{NBSP}tržeb)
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

            {(custom.kind === "osvc_expenses" ||
              custom.kind === "osvc_pausal") && (
              <div className="ds-calc__field">
                <label htmlFor="me-stat-exp" className="ds-calc__field-label">
                  {custom.kind === "osvc_pausal"
                    ? czechNbsp("Druh činnosti (min. 75 % příjmů, § 2a ZDP)")
                    : "Dnešní výdajový paušál"}
                </label>
                <select
                  id="me-stat-exp"
                  className="ds-calc__input"
                  value={
                    custom.kind === "osvc_pausal"
                      ? String(pausalActivityRate)
                      : custom.statutoryExpenseRate === null
                        ? "actual"
                        : String(custom.statutoryExpenseRate)
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (custom.kind === "osvc_pausal") {
                      const nextActivity: OsvcLumpSumRate =
                        val === "0.4" ? 0.4 : val === "0.8" ? 0.8 : 0.6;
                      setPausalActivityRate(nextActivity);
                      return;
                    }
                    const nextRate: OsvcLumpSumRate | null =
                      val === "0.4"
                        ? 0.4
                        : val === "0.6"
                          ? 0.6
                          : val === "0.8"
                            ? 0.8
                            : null;
                    setCustom((p) => ({
                      ...p,
                      statutoryExpenseRate: nextRate,
                    }));
                  }}
                >
                  {custom.kind === "osvc_pausal" ? (
                    <>
                      <option value="0.4">
                        {czechNbsp("40 % svobodné povolání")}
                      </option>
                      <option value="0.6">{czechNbsp("60 % živnost")}</option>
                      <option value="0.8">{czechNbsp("80 % řemeslo")}</option>
                    </>
                  ) : (
                    <>
                      <option value="actual">Skutečné výdaje (evidence)</option>
                      <option value="0.4">
                        {czechNbsp("40 % výdajový paušál")}
                      </option>
                      <option value="0.6">
                        {czechNbsp("60 % výdajový paušál")}
                      </option>
                      <option value="0.8">
                        {czechNbsp("80 % výdajový paušál")}
                      </option>
                    </>
                  )}
                </select>
              </div>
            )}

            {custom.kind === "sro_owner" && (
              <div className="ds-calc__field">
                <span className="ds-calc__field-label">
                  Co děláte se ziskem?
                </span>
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
                  <span className="ds-calc__field-label">
                    {czechNbsp("Vyživované děti (do 18 let)")}
                  </span>
                  <div
                    className="ds-calc__seg"
                    role="group"
                    aria-label="Počet vyživovaných dětí do 18 let"
                  >
                    {CHILDREN_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`ds-calc__seg-btn${custom.children === n ? " ds-calc__seg-btn--active" : ""}`}
                        aria-pressed={custom.children === n}
                        onClick={() =>
                          setCustom((p) => ({ ...p, children: n }))
                        }
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {custom.kind === "sro_owner" && custom.sroRetainInFirm && (
            <p className="ds-calc__me-note">
              {czechNbsp(
                `Srovnává čistě firemní zdanění nerozděleného zisku (21 % DPPO vs. ${yPct} % na Pohlednici 02, bez osobního zdravotnictví majitele; 100% odpis nastává až při skutečné investici).`,
              )}
            </p>
          )}

          {custom.kind === "osvc_pausal" &&
            custom.monthlyAmount * 12 > 2_000_000 && (
              <p className="ds-calc__me-note">
                Roční tržby ({fmtKc(custom.monthlyAmount * 12)}) přesahují limit
                2{NBSP}mil.{NBSP}Kč pro paušální daň{NBSP}– dnešní základna je
                proto spočítána s{NBSP}
                {Math.round(pausalActivityRate * 100)}% výdajovým paušálem.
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
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.newNetNominalMonthly === null
                  ? `z${NBSP}úspor`
                  : fmtKc(customResult.newNetNominalMonthly)}
              </span>
              <span className="ds-calc__kpi-sub">
                {customResult.isNonComparableSteadyStatePensioner
                  ? isSteadyState
                    ? `průběžný důchod 0${NBSP}Kč · vlastní úspory`
                    : czechNbsp(
                        `důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje zdravotnictví ${fmtKc(config.healthAdultMonthly)}`,
                      )
                  : `Y ${fmtInt(customResult.newTaxYMonthly)} · důch. ${fmtInt(customResult.newPensionTaxMonthly)} · zdrav. ${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`}
              </span>
            </div>

            <div
              className={`ds-calc__me-card ${customResult.isNonComparableSteadyStatePensioner || customResult.diffNominalMonthly === null ? "" : customResult.diffNominalMonthly >= 0 ? "ds-calc__me-card--highlight-pos" : "ds-calc__me-card--highlight-neg"}`}
            >
              <span className="ds-calc__kpi-label">Rozdíl na účet / měs.</span>
              <span
                className={`ds-calc__kpi-val ${customResult.isNonComparableSteadyStatePensioner || customResult.diffNominalMonthly === null ? "ds-calc__blue" : customResult.diffNominalMonthly >= 0 ? "ds-calc__pos" : "ds-calc__neg"}`}
              >
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.diffNominalMonthly === null
                  ? "nelze vyčíslit"
                  : fmtSignedKc(customResult.diffNominalMonthly)}
              </span>{" "}
              <span className="ds-calc__kpi-sub">
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.diffNominalMonthly === null
                  ? isSteadyState
                    ? czechNbsp("bez znalosti úspor · záchranná síť 50 mld.")
                    : czechNbsp(
                        `bez znalosti úspor · doplatek zdravotnictví ${fmtKc(macro.pensionerHealthShortfallMonthly)}`,
                      )
                  : `ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}${
                      isSteadyState &&
                      !(custom.kind === "sro_owner" && custom.sroRetainInFirm)
                        ? " (před vlastním spořením na stáří)"
                        : ""
                    }`}
              </span>
            </div>

            <div
              className={`ds-calc__me-card ${customResult.isNonComparableSteadyStatePensioner || customResult.diffRealMonthly === null ? "" : customResult.diffRealMonthly >= 0 ? "ds-calc__me-card--highlight-pos" : "ds-calc__me-card--highlight-neg"}`}
            >
              <span className="ds-calc__kpi-label">
                {isEuMin
                  ? czechNbsp("Reálně po DPH a spotř.")
                  : "Reálně po koši DPH"}
              </span>
              <span
                className={`ds-calc__kpi-val ${customResult.isNonComparableSteadyStatePensioner || customResult.diffRealMonthly === null ? "ds-calc__blue" : customResult.diffRealMonthly >= 0 ? "ds-calc__pos" : "ds-calc__neg"}`}
              >
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.diffRealMonthly === null
                  ? "nelze vyčíslit"
                  : fmtSignedKc(customResult.diffRealMonthly)}
              </span>{" "}
              <span className="ds-calc__kpi-sub">
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.vatHitMonthly === null ? (
                  czechNbsp(
                    isSteadyState
                      ? "bez znalosti úspor · důchodová daň 0 %"
                      : `bez znalosti úspor · důchodová daň ${penPct} %`,
                  )
                ) : (
                  <>
                    {isEuMin &&
                    customResult.exciseSavingMonthly !== null &&
                    customResult.exciseSavingMonthly > 0.5
                      ? `DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)}) · spotř. +${fmtKc(customResult.exciseSavingMonthly)}`
                      : `koš DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)})`}
                    {isSteadyState &&
                    custom.kind !== "pensioner" &&
                    !(custom.kind === "sro_owner" && custom.sroRetainInFirm)
                      ? " · před vlastním spořením"
                      : ""}
                  </>
                )}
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
                  <div key={i}>{czechNbsp(step)}</div>
                ))}
              </div>
            </div>
          </details>
        </div>

        {/* Makro-tabulka (1:1 s tabulkou v článku) */}
        <div className="ds-calc__block">
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">Tři řádky veřejných financí</h3>
          </div>

          <p className="ds-body ds-calc__intro">
            {czechNbsp(
              `Kalkulačka nemodeluje jen státní rozpočet (~2,1 bil. Kč), ale celý výběr daní veřejných financí (${fmtMld(MACRO_2026.totalCashGfsMld, 0)} Kč pro stát, obce, kraje i zdravotní pojišťovny; bez dotací z EU a bez schodku).`,
            )}
          </p>

          <div
            className="ds-calc__seg ds-calc__table-seg"
            role="group"
            aria-label="Spotřební daně"
          >
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "current" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "current"}
              onClick={() => updateConfig({ exciseMode: "current" })}
            >
              {czechNbsp(
                `Dnešní spotřební (${fmtMld(MACRO_2026.exciseCurrentMld, 1)})`,
              )}
            </button>
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "eu_min" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "eu_min"}
              onClick={() => updateConfig({ exciseMode: "eu_min" })}
            >
              {czechNbsp(
                `Minimum EU (${fmtMld(MACRO_2026.exciseEuMinMld, 0)})`,
              )}
            </button>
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
                      {czechNbsp(
                        `stát, obce a kraje: Y ${yPct} %, DPH ${effectiveVatDisplay}, spotřební ${fmtCleanDec(macro.exciseMld)} a poplatky ${fmtInt(macro.otherFeesMld)} mld.`,
                      )}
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
                    <span className="ds-calc__row-note">
                      konz. {fmtSignedMld(macro.row1BalanceConsMld, 1)} (vč. DPH
                      státu {fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)})
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Zdravotnictví (přímo)</strong>
                    <span className="ds-calc__row-note">
                      {czechNbsp(
                        isSteadyState
                          ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} důchodci z úspor (část za nemajetné kryje záchranná síť 50 mld. v řádku 1); stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                          : hasPartialSeniorZpTopUp
                            ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} doplatek z úspor + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                            : `pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`,
                      )}
                    </span>
                  </td>
                  <td className="num">{fmtMld(macro.todayRow2Mld)}</td>
                  <td className="num">
                    <strong>
                      {fmtMld(macro.healthcare.directHouseholdRow2Mld)}
                    </strong>
                    {hasSeniorDirectZpUpperBound && (
                      <span className="ds-calc__row-note">horní odhad</span>
                    )}
                  </td>
                  <td className="num">
                    celkem {fmtMld(macro.healthcare.totalSystemFundingMld)} vs.{" "}
                    {fmtMld(
                      macro.healthcare.todaySystemFundingVatAdjustedMld,
                      1,
                    )}
                    <span className="ds-calc__row-note">
                      {fmtNumDec(MACRO_2026.zpPublicFundedTodayMld, 1)}{" "}
                      {fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}{" "}
                      DPH ·{" "}
                      <span
                        className={
                          zpStatus === "pos"
                            ? "ds-calc__pos"
                            : zpStatus === "blue"
                              ? "ds-calc__blue"
                              : "ds-calc__neg"
                        }
                      >
                        {fmtSignedMld(
                          macro.healthcare.systemBalanceVsTodayVatAdjustedMld,
                          1,
                        )}
                      </span>
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Starobní důchody</strong>
                    <span className="ds-calc__row-note">
                      {isSteadyState
                        ? `cílový stav: důchodová daň 0${NBSP}%, záchranná síť 50${NBSP}mld. v${NBSP}rozpočtu`
                        : `důchodová daň ${Math.round(config.pensionTaxRate * 100)}${NBSP}% nad X → 2,396${NBSP}mil. důchodců × ${fmtKc(macro.pensionMonthlyGross)}/měs.`}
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
                  <td>
                    {hasSeniorDirectZpUpperBound
                      ? "Celkem (horní odhad, bez dvojího započtení)"
                      : "Celkem (bez dvojího započtení)"}
                  </td>
                  <td className="num">{fmtMld(macro.todayConsolidatedMld)}</td>
                  <td className="num">
                    {fmtInt(macro.totalConsolidatedConsMld)}–
                    {fmtInt(macro.totalConsolidatedHrMld)}
                    {NBSP}mld.
                  </td>
                  <td className="num">
                    střed{" "}
                    {fmtSignedMld(
                      macro.totalConsolidatedMidMld -
                        macro.todayConsolidatedMld,
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="ds-body ds-calc__intro">
            {czechNbsp(
              `Bilance prvních dvou řádků (stát + zdravotnictví po započtení DPH veřejných nákupů): ${fmtSignedMld(macro.combinedRow1Row2RealBalanceConsMld, 1)} konzervativně / ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 1)} střed / ${fmtSignedMld(macro.combinedRow1Row2RealBalanceHrMld, 1)} při rozšířené domácí základně Hall–Rabushka (horní odhad) – jde o náhradu dnešního výběru daní při dnešním schodku (MF ČR: 2,8 % HDP), nikoli vyrovnaný rozpočet.`,
            )}
          </p>

          <p className="ds-body ds-calc__intro">
            {czechNbsp(
              !isSteadyState &&
                totalDeltaMid >= 1 &&
                vatSelfMld >= 0 &&
                benefitsVatMld >= 0 &&
                pensionsNetChangeMld >= 0 &&
                macro.combinedRow1Row2RealBalanceMidMld >= 0
                ? `Proč výběr roste o ${fmtMld(totalDeltaMid, 0)} (střed), když jen nahrazujeme dnešní stát? ${fmtMld(vatSelfMld, 0)} zaplatí stát a pojišťovny samy sobě jako vyšší DPH na vlastních nákupech, ${fmtMld(benefitsVatMld, 0)} jde na navýšení dávek a invalidních důchodů o DPH, ${fmtMld(pensionsNetChangeMld, 0)} na vyšší starobní důchody a zbylých ${fmtMld(macro.combinedRow1Row2RealBalanceMidMld, 0)} je rezerva středního odhadu – ${
                    macro.combinedRow1Row2RealBalanceConsMld < 0
                      ? `konzervativně naopak ${fmtMld(Math.abs(macro.combinedRow1Row2RealBalanceConsMld), 0)} chybí`
                      : `konzervativně je přebytek ${fmtMld(macro.combinedRow1Row2RealBalanceConsMld, 0)}`
                  }.`
                : `Rozklad změny výběru ve středu (${fmtSignedMld(totalDeltaMid, 0)}): DPH veřejných nákupů ${fmtSignedMld(vatSelfMld, 0)}, valorizace dávek ${fmtSignedMld(benefitsVatMld, 0)}, čisté starobní důchody ${fmtSignedMld(pensionsNetChangeMld, 0)}${isSteadyState ? `, záchranná síť ${fmtSignedMld(macro.row1SteadySeniorSafetyNetMld, 0)}` : ""}, bilance prvních dvou řádků ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}.`,
            )}
          </p>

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
                      <span>
                        {czechNbsp(
                          `Daň Y (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld.)`,
                        )}
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.yRevenueHrMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        {czechNbsp(
                          "Odpočet X ze základny Y (už odečten v řádcích daně Y výše · mimo součet)",
                        )}
                      </span>
                      <span className="ds-calc__kv-val ds-calc__muted">
                        {fmtMld(macro.xDeductedMacroMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Výnos DPH (základ {fmtMld(macro.vatBaseEffectiveMld, 1)}
                        )
                      </span>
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
                        Rezerva z{NBSP}nevyčerpaného X na děti (mimo součet ·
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
                      <span>
                        Jádro státu (obrana, školy, obce, dluh, dávky)
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1CoreStateMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Nemocenská, mateřská a{NBSP}politika zaměstnanosti
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1SicknessSpzMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Invalidní a{NBSP}pozůstalostní důchody</span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1DisabilitySurvivorMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Stát za zdravotnictví (studenti, rodičovská,
                        nezaměstnaní, invalidní důchodci, OBZP)
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1StateZpNonOldAgeMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Navýšení invalidních důchodů a{NBSP}dávek kvůli DPH
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(
                          macro.row1VatDisabilitySocialValorizationMld,
                          1,
                        )}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        {czechNbsp(
                          "Neodečitatelná DPH nákupů státu a obcí (S.13)",
                        )}
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}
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
                    <div className="ds-calc__kv">
                      <span>
                        {czechNbsp(
                          "Mimo obecný rozpočet: neodečitatelná DPH nákupů zdravotnictví (7 zdravotních pojišťoven)",
                        )}
                      </span>
                      <span className="ds-calc__kv-val ds-calc__muted">
                        {fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>

        {politicalRealityNote && (
          <div
            id="politicka-realita"
            className="ds-calc__block ds-section-anchor"
          >
            <span
              id="okruh-06"
              className="ds-section-anchor"
              aria-hidden="true"
            />
            <div className="ds-calc__block-head">
              <h3 className="ds-h3">
                {politicalRealityHeading ?? "Problém politické reality"}
              </h3>
            </div>
            <div className="ds-calc__reality">{politicalRealityNote}</div>
          </div>
        )}

        {/* Úplná průhlednost: živé vzorce + reálný TypeScript kód */}
        <div id="overeni-vypoctu" className="ds-calc__block ds-section-anchor">
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">Nevěřte mi, přepočítejte si to</h3>
          </div>
          <p className="ds-body ds-calc__intro">
            Každé číslo v{NBSP}kalkulačce běží přímo ve vašem prohlížeči z{NBSP}
            veřejných dat ČSÚ, MF ČR, Eurostatu, ČSSZ a{NBSP}VZP{NBSP}– žádný
            skrytý backend. Rozklikněte živé vzorce, přesný zdrojový kód níže
            nebo libovolný řádek v{NBSP}tabulce domácností (prameny dat jsou ve{" "}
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
              <span>Živé vzorce s{NBSP}právě dosazenými čísly</span>
              <Chevron />
            </summary>
            <div className="ds-calc__details-body">
              <div className="ds-calc__formula-list">
                <div className="ds-calc__formula-item">
                  <span className="ds-calc__formula-title">
                    1. Daň Y na obou pohlednicích
                  </span>
                  <span className="ds-calc__formula-expr">
                    {czechNbsp(
                      `Předdaňová základna konzervativní = ${fmtInt(MACRO_2026.conservativeBasePreIndirectMld)} − dnešní DPH (${fmtNumDec(MACRO_2026.revenuesCash.vatMld, 1)}) − dnešní spotřební (${fmtNumDec(MACRO_2026.revenuesCash.exciseMld, 1)}) = ${fmtMld(macro.preIndirectFactorBaseConsMld, 1)} (invariantní vůči sazbě DPH i spotřebním daním). Po odečtu X (${fmtMld(macro.xDeductedMacroMld, 1)}) × ${yPct} % = `,
                    )}
                    <strong>{fmtMld(macro.yRevenueConsMld, 1)}</strong>
                    {czechNbsp(
                      ` (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld., pak `,
                    )}
                    <strong>{fmtMld(macro.yRevenueHrMld, 1)}</strong>
                    {")."}
                  </span>
                </div>

                <div className="ds-calc__formula-item">
                  <span className="ds-calc__formula-title">
                    {czechNbsp(
                      "2. Výnos DPH a neodečitatelná DPH veřejného sektoru",
                    )}
                  </span>
                  <span className="ds-calc__formula-expr">
                    {czechNbsp(
                      isEuMin
                        ? `Základ DPH = ${fmtNumDec(MACRO_2026.vatTaxableBaseNetMld, 1)} − ${fmtNumDec(Math.abs(macro.vatExciseDeltaMld), 1)} mld. (§ 36 odst. 1 a odst. 3 písm. a) ZDPH, empirický B2C podíl ${b2cExciseSharePct} % z poklesu spotřebních daní ${fmtSignedMld(euMinExciseDropMld, 1)}) = ${fmtMld(macro.vatBaseEffectiveMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)}. `
                        : `Základ DPH = ${fmtMld(MACRO_2026.vatTaxableBaseNetMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)} (při snížení spotřebních daní na minimum EU klesne základ dle § 36 odst. 1 a odst. 3 písm. a) ZDPH o ${fmtMld(euMinVatBaseDropMld, 1)} při empirickém B2C podílu ${b2cExciseSharePct} %). `,
                    )}
                    {czechNbsp(
                      `Na výdajové straně se přičítá změna neodečitatelné DPH nákupů státu a obcí S.13 (${fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}) a 7 zdravotních pojišťoven (${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}; primární data Eurostat naio_10_cp16 / gov_10a_exp / hlth_sha11_hchf).`,
                    )}
                  </span>
                </div>

                <div className="ds-calc__formula-item">
                  <span className="ds-calc__formula-title">
                    {czechNbsp(
                      "3. Zdravotnictví (rozpad 10,804 mil. pojištěnců s dopočtem aktivních dospělých do celku)",
                    )}
                  </span>
                  <span className="ds-calc__formula-expr">
                    Pracující (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge)}{" "}
                    × {fmtKc(config.healthAdultMonthly)} × 12 ={" "}
                    {fmtMld(macro.healthcare.activeAdultsMld, 1)}) + děti (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.children0To17)} ×{" "}
                    {fmtKc(macro.healthcare.childMonthlyCzk)} × 12 ={" "}
                    {fmtMld(macro.healthcare.childrenDirectMld, 1)}) +{" "}
                    {isSteadyState ? (
                      <>
                        starobní důchodci z{NBSP}vlastních úspor – horní odhad (
                        {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                        {fmtMld(
                          macro.healthcare.oldAgePensionersDirectRow2Mld,
                          1,
                        )}
                        )
                      </>
                    ) : hasPartialSeniorZpTopUp ? (
                      <>
                        starobní důchodci (
                        {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                        {fmtMld(
                          macro.healthcare.oldAgePensionersFromRow3Mld,
                          1,
                        )}{" "}
                        z{NBSP}důchodů + doplatek z{NBSP}úspor{" "}
                        {fmtMld(
                          macro.healthcare.oldAgePensionersDirectRow2Mld,
                          1,
                        )}
                        )
                      </>
                    ) : (
                      <>
                        starobní důchodci z{NBSP}důchodů (
                        {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                        {fmtMld(
                          macro.healthcare.oldAgePensionersFromRow3Mld,
                          1,
                        )}
                        )
                      </>
                    )}{" "}
                    + stát za zbylé nepracující dospělé z{NBSP}rozpočtu (
                    {fmtInt(HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge)} →{" "}
                    {fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)}) ={" "}
                    <strong>
                      {fmtMld(macro.healthcare.totalSystemFundingMld, 1)}
                    </strong>{" "}
                    {czechNbsp(
                      `(potřeba po DPH ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} = dnešní výběr ${fmtMld(MACRO_2026.zpPublicFundedTodayMld, 1)} ${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)} DPH; plánované výdaje zdravotních pojišťoven 2026 ~563–571 mld. se schodkem z rezerv).`,
                    )}
                  </span>
                </div>

                <div className="ds-calc__formula-item">
                  <span className="ds-calc__formula-title">
                    4. Důchodová daň a{NBSP}vyrovnávací srážka na dividendy
                    vlastních firem
                  </span>
                  <span className="ds-calc__formula-expr">
                    {czechNbsp(
                      isSteadyState
                        ? "Cílový stav: důchodová daň = 0 %, srážka na dividendy = 0 %, v rozpočtu zůstává záchranná síť 50 mld."
                        : `Základna nad X pracujících = ${fmtNumDec(MACRO_2026.pensionTaxBaseBroadMld, 1)} − vyčerpané X pracujících (${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)}) = ${fmtMld(macro.pensionTaxBaseMld, 1)} × ${Math.round(config.pensionTaxRate * 100)} % = ${fmtMld(macro.oldAgePensionsTotalMld, 1)} ÷ (${fmtInt(DEMOGRAPHY_2026.oldAgePensionersTotal)} × 12) = ${fmtKc(macro.pensionMonthlyGross)}/měs. (${
                            hasPensionHealthShortfall
                              ? `0 Kč na život · zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}/měs.`
                              : `${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} zdravotnictví`
                          }). Vyrovnávací srážka na vyplácené zisky vlastních firem d* = t / (1 − Y) = ${fmtPct(macro.sroNeutralWithholdingRate * 100, 2)} → celkové zdanění výplaty nad X přesně Y + t = ${fmtPct(macro.combinedMarginalRateAboveXPct, 1)}.`,
                    )}
                  </span>
                </div>

                <div className="ds-calc__formula-item">
                  <span className="ds-calc__formula-title">
                    {czechNbsp("5. Metodické poznámky a datové kotvy")}
                  </span>
                  <span className="ds-calc__formula-expr">
                    {czechNbsp(
                      `Zákonná průměrná mzda 2026 je 48 967 Kč (NV č. 365/2025 Sb., určuje prahy 23 % DPFO a strop SP; skutečná mzda ČSÚ Q1–Q3 2026 byla 50 383 Kč). Průměrný sólo starobní důchod je 21 803 Kč (ČSSZ VI/2026; k IX/2026 21 814 Kč). Výpočet mezd používá plynulý roční model (§ 16 ZDP bez měsíčního zaokrouhlování záloh § 38h). ${
                        isSteadyState
                          ? "Při 0 % důchodové dani je srážka z dividend vlastních s. r. o. 0 %; případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva."
                          : `Výnos přechodové ${sroWithholdingPctText}% srážky z dividend vlastních s. r. o. ani případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva.`
                      }`,
                    )}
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
              ref={engineCodeRef}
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
                Vstupní data a{NBSP}modelové předpoklady ČR{NBSP}2026 ·
                TypeScript (data.ts · {modelSources.dataLineCount}
                {NBSP}řádků)
              </span>
              <Chevron />
            </summary>
            <div
              ref={dataCodeRef}
              className="ds-calc__code-scroll"
              tabIndex={0}
              role="region"
              aria-label="Vstupní data a modelové předpoklady České republiky 2026 pro kalkulačku (TypeScript)"
              dangerouslySetInnerHTML={{ __html: modelSources.dataHtml }}
            />
          </details>

          <div className="ds-calc__audit-copy no-print">
            <p className="ds-body ds-calc__audit-copy-text">
              {czechNbsp(
                "Výpočet je statický: nepočítá, jak lidé a firmy změní chování – kolik utratí, kolik nakoupí v zahraničí, kolik investují nebo kolik se přesune do šedé ekonomiky. Některé změny by výběr zvýšily, jiné snížily.",
              )}
            </p>
            <p className="ds-body ds-calc__audit-copy-text">
              {czechNbsp(
                `Nechce se vám počítat ručně? Tlačítko zkopíruje do schránky aktuální nastavení sedmi čísel, makro výpočty, ${households.length} domácností i celý zdrojový kód (engine.ts a data.ts) – stačí to vložit (Ctrl+V / Cmd+V) do své AI (ChatGPT, Claude, Gemini) a nechat si čísla nezávisle zkontrolovat.`,
              )}
            </p>
            <button
              type="button"
              className="ds-btn-sm ds-btn-sm--elevated"
              onClick={() => {
                void handleCopyAuditMarkdown();
              }}
            >
              {copiedAuditText
                ? czechNbsp("Zkopírováno – vložte do své AI")
                : czechNbsp("Zkopírovat zadání pro AI")}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {copiedAuditText ? "Zadání pro AI zkopírováno do schránky." : ""}
            </span>
          </div>
        </div>
      </section>
    </>
  );
};
