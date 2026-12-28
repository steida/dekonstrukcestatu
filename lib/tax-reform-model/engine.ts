// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Výpočetní jádro kalkulačky daní na dvě pohlednice (ČR 2026).
 *
 * Přesně tenhle TypeScript kód běží v prohlížeči při každém posunutí posuvníků
 * a zároveň se beze změny zobrazuje v rozbalovací sekci „Přesný zdrojový kód výpočtu“.
 */

import {
  CANONICAL_HOUSEHOLDS,
  DEMOGRAPHY_2026,
  HEALTH_DISJOINT_GROUPS_2026,
  LAW_2026,
  MACRO_2026,
  OSVC_PROFIT_QUANTILES_2026,
  VAT_BASKET_PROFILES,
  WAGE_QUANTILES_2025,
} from "./data.ts";
import type {
  BasketProfileKey,
  CurrentTaxBreakdown,
  CustomProfileInput,
  ExciseMode,
  FullCalculatorOutput,
  HealthcareSystemResult,
  HouseholdImpactResult,
  HouseholdProfile,
  MacroBudgetResult,
  OsvcLumpSumRate,
  OsvcTaxExpenseRegime,
  SevenNumberConfig,
  VatRate,
  XChildYearly,
  XExhaustionResult,
  XWorkerYearly,
} from "./types.ts";

const fmtKc = (n: number): string => {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "−" : "";
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${sign}${digits}\u00A0Kč`;
};

const fmtPct1 = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return `${r < 0 ? "−" : ""}${Math.abs(r).toFixed(1).replace(".", ",")} %`;
};

const fmtAdults = (n: number): string =>
  n === 1 ? "dospělý" : n >= 2 && n <= 4 ? "dospělí" : "dospělých";

const fmtChildren = (n: number): string =>
  n === 1 ? "dítě" : n >= 2 && n <= 4 ? "děti" : "dětí";

// ============================================================================
// 1. DNEŠNÍ ČESKÝ SYSTÉM 2026 (SROVNÁVACÍ ZÁKLADNA)
// ============================================================================

/** Měsíční daňové zvýhodnění na vyživované děti dle zákona č. 586/1992 Sb. (2026). */
export function calcMonthlyChildCredit2026(children: number): number {
  let yearly = 0;
  for (let i = 0; i < children; i++) {
    const idx = Math.min(i, 2) as 0 | 1 | 2;
    yearly += LAW_2026.childCreditsYearly[idx];
  }
  return yearly / 12;
}

/**
 * Spojitá roční aproximace zdanění zaměstnance v ČR 2026 z hrubé měsíční mzdy
 * (včetně prahu zaměstnání malého rozsahu < 4 500 Kč bez účasti na SP dle § 6 a § 7 zák. č. 187/2006 Sb.
 * a § 3 odst. 1 písm. b) zák. č. 589/1992 Sb.; bez zaokrouhlování měsíčních záloh dle § 38h ZDP,
 * zaokrouhlování základu na 100 Kč dle § 16 odst. 2, spodního limitu 100 Kč u bonusu dle § 35c odst. 3,
 * prahu 200 Kč dle § 38b a celočíselného zaokrouhlování SP/ZP nahoru).
 */
export function calcTodayEmployeeMonthly(
  grossMonthly: number,
  children = 0,
  exemptFromMinZpBase = false,
): CurrentTaxBreakdown {
  const safeGross = Math.max(0, grossMonthly);
  const isSmallScope = safeGross < LAW_2026.smallScopeThresholdMonthly;
  const spBase = isSmallScope ? 0 : Math.min(safeGross, LAW_2026.spCapMonthly);
  const erSp = spBase * LAW_2026.erSpRate;
  const erZp = safeGross * LAW_2026.erZpRate;
  const laborCostMonthly = safeGross + erSp + erZp;

  const empSp = spBase * LAW_2026.empSpRate;
  // Minimální vyměřovací základ zdravotního odvodu dle § 3 odst. 10 zák. č. 592/1992 Sb.
  // (bez výjimky platí doplatek do 3 024 Kč/měs. i při nulové mzdě za celoměsíční neplacené volno;
  // nepřítomný 2. živitel se do `grossMonthlyList` vůbec nepřidává).
  const minZpTopUp =
    !exemptFromMinZpBase && safeGross < LAW_2026.minWageMonthly
      ? (LAW_2026.minWageMonthly - safeGross) *
        (LAW_2026.empZpRate + LAW_2026.erZpRate)
      : 0;
  const empZp = safeGross * LAW_2026.empZpRate + minZpTopUp;

  const pitGross =
    Math.min(safeGross, LAW_2026.pit23ThresholdMonthly) * LAW_2026.pitLowRate +
    Math.max(0, safeGross - LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitHighRate;

  const pitAfterTaxpayer = Math.max(
    0,
    pitGross - LAW_2026.taxpayerCreditMonthly,
  );
  const childCredit = calcMonthlyChildCredit2026(children);
  const canClaimBonus = safeGross >= LAW_2026.minWageMonthly * 0.5;
  const dpfoMonthly = canClaimBonus
    ? pitAfterTaxpayer - childCredit
    : Math.max(0, pitAfterTaxpayer - childCredit);

  const netMonthly = safeGross - empSp - empZp - dpfoMonthly;
  const totalTaxAndLeviesMonthly = laborCostMonthly - netMonthly;

  return {
    grossMonthly: safeGross,
    laborCostMonthly,
    dpfoMonthly,
    spTotalMonthly: erSp + empSp,
    zpTotalMonthly: erZp + empZp,
    corporateAndDividendTaxMonthly: 0,
    netMonthly,
    totalTaxAndLeviesMonthly,
    effectiveWedgePct:
      laborCostMonthly > 0
        ? (100 * totalTaxAndLeviesMonthly) / laborCostMonthly
        : 0,
  };
}

/** Převede vstupní hodnotu paušálu (`0.4 | 0.6 | 0.8 | null`) na explicitní daňový režim výdajů OSVČ. */
export function toOsvcTaxExpenseRegime(
  statutoryExpenseRate: OsvcLumpSumRate | null,
): OsvcTaxExpenseRegime {
  return statutoryExpenseRate === null
    ? { kind: "actual" }
    : { kind: "lump_sum", rate: statutoryExpenseRate };
}

/**
 * Zařazení OSVČ do 1.–3. pásma paušální daně 2026 dle § 2a odst. 5 ZDP (při jednodruhové činnosti):
 * - do 1 000 000 Kč ročních tržeb platí 1. pásmo bez ohledu na druh činnosti,
 * - 1–1,5 mil. Kč: 1. pásmo při ≥ 75 % příjmů z 60%/80% činností (sčítají se), jinak 2. pásmo bez ohledu na druh činnosti (vč. 40% činnosti bez testu 75 %),
 * - 1,5–2 mil. Kč: 1. pásmo při ≥ 75 % z 80% činnosti, 2. pásmo při ≥ 75 % z 60%/80% činností, jinak 3. pásmo bez ohledu na druh činnosti,
 * - nad 2 000 000 Kč ročních tržeb vrací `null` (paušální daň nelze použít).
 */
export function getOsvcPausalBand2026(
  annualRevenue: number,
  activityRate: OsvcLumpSumRate = 0.6,
): 1 | 2 | 3 | null {
  const safeRev = Math.max(0, annualRevenue);
  if (safeRev > 2_000_000) return null;
  if (activityRate >= 0.8) return 1;
  if (activityRate >= 0.6) return safeRev <= 1_500_000 ? 1 : 2;
  return safeRev <= 1_000_000 ? 1 : safeRev <= 1_500_000 ? 2 : 3;
}

/** Roční ekvivalent zdanění OSVČ v paušální dani 2026 (1.–3. pásmo dle § 2a ZDP). */
export function calcTodayOsvcPausalMonthly(
  annualRevenue: number,
  realExpenseRatio: number,
  band: 1 | 2 | 3,
): CurrentTaxBreakdown {
  const safeRev = Math.max(0, annualRevenue);
  const realProfitMonthly = (safeRev * (1 - realExpenseRatio)) / 12;
  const b = LAW_2026.osvcPausalBands[band];
  const totalTax = b.total;
  const netMonthly = realProfitMonthly - totalTax;

  return {
    grossMonthly: realProfitMonthly,
    laborCostMonthly: realProfitMonthly,
    dpfoMonthly: b.dpfo,
    spTotalMonthly: b.sp,
    zpTotalMonthly: b.zp,
    corporateAndDividendTaxMonthly: 0,
    netMonthly,
    totalTaxAndLeviesMonthly: totalTax,
    effectiveWedgePct:
      realProfitMonthly > 0 ? (100 * totalTax) / realProfitMonthly : 0,
  };
}

/**
 * Spojitá roční aproximace zdanění OSVČ mimo paušální daň 2026
 * (výdajový paušál s 2mil. stropem dle § 7 odst. 7 ZDP nebo skutečné výdaje; bez zaokrouhlování základu na 100 Kč
 * dle § 16 odst. 2, spodního limitu 100 Kč u bonusu dle § 35c odst. 3, prahu 200 Kč dle § 38b a ročního přepočtu minim SP/ZP).
 */
export function calcTodayOsvcStandardMonthly(
  annualRevenue: number,
  realExpenseRatio: number,
  expenseRegime: OsvcTaxExpenseRegime,
  children = 0,
): CurrentTaxBreakdown {
  const safeRev = Math.max(0, annualRevenue);
  const realProfitMonthly = (safeRev * (1 - realExpenseRatio)) / 12;
  // Zákonný strop výdajových paušálů dle § 7 odst. 7 ZDP platí nad 2 mil. Kč tržeb
  // vždy v režimu výdajového paušálu – i když se paušální sazba shoduje s realExpenseRatio.
  const statutoryExpensesYearly =
    expenseRegime.kind === "lump_sum"
      ? Math.min(safeRev, 2_000_000) * expenseRegime.rate
      : safeRev * realExpenseRatio;
  const taxBaseMonthly = Math.max(0, (safeRev - statutoryExpensesYearly) / 12);

  const spAssessmentBase = Math.min(
    taxBaseMonthly * LAW_2026.osvcSpBaseShare,
    LAW_2026.spCapMonthly,
  );
  const spMonthly = Math.max(
    LAW_2026.osvcMinSpMonthly,
    spAssessmentBase * LAW_2026.osvcSpRate,
  );

  const zpAssessmentBase = taxBaseMonthly * LAW_2026.osvcZpBaseShare;
  const zpMonthly = Math.max(
    LAW_2026.osvcMinZpMonthly,
    zpAssessmentBase * LAW_2026.osvcZpRate,
  );

  const pitGross =
    Math.min(taxBaseMonthly, LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitLowRate +
    Math.max(0, taxBaseMonthly - LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitHighRate;
  const pitAfterBasic = Math.max(0, pitGross - LAW_2026.taxpayerCreditMonthly);
  const childCredit = calcMonthlyChildCredit2026(children);
  const canClaimBonus = safeRev >= LAW_2026.minWageMonthly * 6;
  const dpfoMonthly = canClaimBonus
    ? pitAfterBasic - childCredit
    : Math.max(0, pitAfterBasic - childCredit);

  const totalTax = dpfoMonthly + spMonthly + zpMonthly;
  const netMonthly = realProfitMonthly - totalTax;

  return {
    grossMonthly: realProfitMonthly,
    laborCostMonthly: realProfitMonthly,
    dpfoMonthly,
    spTotalMonthly: spMonthly,
    zpTotalMonthly: zpMonthly,
    corporateAndDividendTaxMonthly: 0,
    netMonthly,
    totalTaxAndLeviesMonthly: totalTax,
    effectiveWedgePct:
      realProfitMonthly > 0 ? (100 * totalTax) / realProfitMonthly : 0,
  };
}

/**
 * Spojitá roční aproximace zdanění majitele s. r. o. v roce 2026 (bez měsíčního zaokrouhlování záloh):
 * - při výplatě dividendou: 21 % DPPO + 15 % srážková daň (= 32,85 %) + min. zdravotní odvod OBZP 3 024 Kč/měs. (§ 3b zák. č. 592/1992 Sb.;
 *   za předpokladu, že majitel nemá v daném měsíci souběžné zaměstnání, OSVČ ani status státního pojištěnce – platí i při nulovém zisku, aby srovnání odpovídalo pevnému zdravotnímu tarifu v novém systému),
 * - při ponechání zisku ve firmě (reinvestice): 21 % DPPO.
 */
export function calcTodaySroOwnerMonthly(
  annualProfitBeforeTax: number,
  retainInFirm = false,
): CurrentTaxBreakdown {
  const profitMonthly = Math.max(0, annualProfitBeforeTax) / 12;
  const cit = profitMonthly * LAW_2026.citRate;
  if (retainInFirm) {
    const netMonthly = profitMonthly - cit;
    return {
      grossMonthly: profitMonthly,
      laborCostMonthly: profitMonthly,
      dpfoMonthly: 0,
      spTotalMonthly: 0,
      zpTotalMonthly: 0,
      corporateAndDividendTaxMonthly: cit,
      netMonthly,
      totalTaxAndLeviesMonthly: cit,
      effectiveWedgePct: profitMonthly > 0 ? (100 * cit) / profitMonthly : 0,
    };
  }
  const dividendWht = (profitMonthly - cit) * LAW_2026.dividendWhtRate;
  const obzpZp = LAW_2026.minZpMonthly;
  const totalTax = cit + dividendWht + obzpZp;
  const netMonthly = profitMonthly - totalTax;

  return {
    grossMonthly: profitMonthly,
    laborCostMonthly: profitMonthly,
    dpfoMonthly: 0,
    spTotalMonthly: 0,
    zpTotalMonthly: obzpZp,
    corporateAndDividendTaxMonthly: cit + dividendWht,
    netMonthly,
    totalTaxAndLeviesMonthly: totalTax,
    effectiveWedgePct: profitMonthly > 0 ? (100 * totalTax) / profitMonthly : 0,
  };
}

/**
 * Měsíční DPFO z pravidelně vypláceného starobního důchodu v ČR 2026 dle § 4 odst. 1 písm. g) ZDP:
 * osvobozeno do 36násobku minimální mzdy ročně (806 400 Kč/rok = 67 200 Kč/měs.), nad limit se zdaňuje
 * standardní sazbou 15 % / 23 % po uplatnění základní slevy na poplatníka (2 570 Kč/měs.; spojitá aproximace bez ročního prahu 200 Kč dle § 38b ZDP).
 */
export function calcTodayPensionPitMonthly(
  grossPensionMonthly: number,
): number {
  const safeGross = Math.max(0, grossPensionMonthly);
  const taxableExcess = Math.max(
    0,
    safeGross - LAW_2026.pensionExemptYearly / 12,
  );
  if (taxableExcess <= 0) return 0;
  const pitGross =
    Math.min(taxableExcess, LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitLowRate +
    Math.max(0, taxableExcess - LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitHighRate;
  return Math.max(0, pitGross - LAW_2026.taxpayerCreditMonthly);
}

/** Parametry spotřebního koše (kanonické kotvy i spojitě interpolované pro tabulku a vlastní profil). */
export interface CustomBasketWeights {
  readonly share12: number;
  readonly share21: number;
  readonly shareExempt: number;
  readonly consumeRatio: number;
  readonly exciseEuMinPreVatCutShare: number;
}

const CUSTOM_BASKET_ANCHORS: readonly (readonly [number, BasketProfileKey])[] =
  [
    [20_000, "low_income"],
    [50_000, "middle"],
    [120_000, "upper_middle"],
    [350_000, "top_earner"],
  ];

/**
 * Spojitá po částech lineární interpolace spotřebního koše mezi 4 kanonickými kotvami
 * (20 / 50 / 120 / 350 tis. Kč ekvivalentního hrubého příjmu/měs. dle modifikované škály OECD).
 * Stejnou interpolaci používá jak tabulka 15 domácností, tak vlastní profil („Jak to vyjde mně?“),
 * takže totožný vstup vždy dá totožný výsledek.
 */
export function interpolateCustomBasket(
  monthlyEquivalentGross: number,
): CustomBasketWeights {
  const x = Math.max(0, monthlyEquivalentGross);
  const first = CUSTOM_BASKET_ANCHORS[0]!;
  const last = CUSTOM_BASKET_ANCHORS[CUSTOM_BASKET_ANCHORS.length - 1]!;
  if (x <= first[0]) return VAT_BASKET_PROFILES[first[1]];
  if (x >= last[0]) return VAT_BASKET_PROFILES[last[1]];

  for (let i = 0; i < CUSTOM_BASKET_ANCHORS.length - 1; i++) {
    const [x0, k0] = CUSTOM_BASKET_ANCHORS[i]!;
    const [x1, k1] = CUSTOM_BASKET_ANCHORS[i + 1]!;
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      const a = VAT_BASKET_PROFILES[k0];
      const b = VAT_BASKET_PROFILES[k1];
      return {
        share12: a.share12 + (b.share12 - a.share12) * t,
        share21: a.share21 + (b.share21 - a.share21) * t,
        shareExempt: a.shareExempt + (b.shareExempt - a.shareExempt) * t,
        consumeRatio: a.consumeRatio + (b.consumeRatio - a.consumeRatio) * t,
        exciseEuMinPreVatCutShare:
          a.exciseEuMinPreVatCutShare +
          (b.exciseEuMinPreVatCutShare - a.exciseEuMinPreVatCutShare) * t,
      };
    }
  }
  return VAT_BASKET_PROFILES[last[1]];
}

/** Cenový šok spotřebního koše při přechodu z dnešních sazeb DPH (12 % / 21 % / 0 %) na novou jednotnou sazbu (desetinný poměr, např. 0,0548 = +5,48 %). */
export function calcVatBasketShockPct(
  basketProfile: BasketProfileKey,
  newVatRate: VatRate,
): number {
  const b = VAT_BASKET_PROFILES[basketProfile];
  return (
    b.share12 * ((1 + newVatRate) / 1.12 - 1) +
    b.share21 * ((1 + newVatRate) / 1.21 - 1)
  );
}

/**
 * Společný cenový dopad DPH a spotřebních daní na spotřební koš domácnosti (desetinné poměry, např. 0,0548 = +5,48 %).
 * Při `exciseMode === "eu_min"` klesne konečná cena dle § 36 odst. 1 a odst. 3 písm. a) ZDPH o `exciseEuMinPreVatCutShare × (1 + newVatRate)`.
 */
export function calcIndirectTaxBasketShockPct(
  basketProfile: BasketProfileKey,
  newVatRate: VatRate,
  exciseMode: ExciseMode,
): {
  vatShockPct: number;
  exciseShockPct: number;
  indirectTaxShockPct: number;
} {
  const b = VAT_BASKET_PROFILES[basketProfile];
  const vatShockPct = calcVatBasketShockPct(basketProfile, newVatRate);
  const exciseShockPct =
    exciseMode === "eu_min"
      ? -b.exciseEuMinPreVatCutShare * (1 + newVatRate)
      : 0;
  return {
    vatShockPct,
    exciseShockPct,
    indirectTaxShockPct: vatShockPct + exciseShockPct,
  };
}

// ============================================================================
// 2. EMPIRICKÁ 350BINOVÁ MŘÍŽKA PRACUJÍCÍCH, ČERPÁNÍ X A MAKRO-MODUL DPH
// ============================================================================

interface WorkerGridBin {
  annualIncomeP1: number;
  monthlyGrossOrProfit: number;
  todayNetMonthly: number;
  weightPersons: number;
  isOsvc: boolean;
}

function interpLogLinear(
  p: number,
  xs: readonly number[],
  ys: readonly number[],
): number {
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i]!;
    const x1 = xs[i + 1]!;
    if (p >= x0 && p <= x1) {
      const t = (p - x0) / (x1 - x0);
      return Math.exp(Math.log(ys[i]!) * (1 - t) + Math.log(ys[i + 1]!) * t);
    }
  }
  return ys[ys.length - 1]!;
}

let cachedWorkerGrid: readonly WorkerGridBin[] | null = null;

/**
 * Sestaví 350binovou empirickou mřížku pracujících (200 binů zaměstnanců + 150 binů OSVČ) pro odhad nedočerpaného X.
 * Transparentní omezení dat: ČSÚ ISPV pokrývá úvazky ≥ 30 h/týden; dolní chvost pod P10 (5,1 mld. nevyčerpaného X
 * zaměstnanců) a distribuce OSVČ (5,5 mld.) jsou modelové interpolace s celkovým součtem 10,6 mld. Kč (0,8 % z X pracujících).
 */
function getEmpiricalWorkerGrid(): readonly WorkerGridBin[] {
  if (cachedWorkerGrid !== null) return cachedWorkerGrid;

  const bins: WorkerGridBin[] = [];
  const gross2026Knots = WAGE_QUANTILES_2025.grossMonthlyCzk.map(
    (g) => g * LAW_2026.wageGrowth2025To2026,
  );
  const empWeight = DEMOGRAPHY_2026.employeesVsps / 200;

  for (let k = 0; k < 200; k++) {
    const p = (k + 0.5) / 200;
    const grossMonthly = interpLogLinear(
      p,
      WAGE_QUANTILES_2025.p,
      gross2026Knots,
    );
    const today = calcTodayEmployeeMonthly(grossMonthly, 0);
    bins.push({
      annualIncomeP1: today.laborCostMonthly * 12,
      monthlyGrossOrProfit: grossMonthly,
      todayNetMonthly: today.netMonthly,
      weightPersons: empWeight,
      isOsvc: false,
    });
  }

  const baseOsvcWeight = DEMOGRAPHY_2026.osvcVsps / 50;
  const { pausalShare, expenseLumpSumShare, actualExpensesShare } =
    OSVC_PROFIT_QUANTILES_2026.regimeMix;

  for (let k = 0; k < 50; k++) {
    const p = (k + 0.5) / 50;
    const annualRealProfit = interpLogLinear(
      p,
      OSVC_PROFIT_QUANTILES_2026.p,
      OSVC_PROFIT_QUANTILES_2026.annualRealProfitCzk,
    );
    const monthlyProfit = annualRealProfit / 12;
    const assumedRealExpenseRatio = 0.22;
    const annualRevenue = annualRealProfit / (1 - assumedRealExpenseRatio);

    const pausalBand = getOsvcPausalBand2026(annualRevenue, 0.6);
    const pausalToday =
      pausalBand !== null
        ? calcTodayOsvcPausalMonthly(
            annualRevenue,
            assumedRealExpenseRatio,
            pausalBand,
          )
        : calcTodayOsvcStandardMonthly(
            annualRevenue,
            assumedRealExpenseRatio,
            { kind: "lump_sum", rate: 0.6 },
            0,
          );
    bins.push({
      annualIncomeP1: annualRealProfit,
      monthlyGrossOrProfit: monthlyProfit,
      todayNetMonthly: pausalToday.netMonthly,
      weightPersons: baseOsvcWeight * pausalShare,
      isOsvc: true,
    });

    const exp60Today = calcTodayOsvcStandardMonthly(
      annualRevenue,
      assumedRealExpenseRatio,
      { kind: "lump_sum", rate: 0.6 },
      0,
    );
    bins.push({
      annualIncomeP1: annualRealProfit,
      monthlyGrossOrProfit: monthlyProfit,
      todayNetMonthly: exp60Today.netMonthly,
      weightPersons: baseOsvcWeight * expenseLumpSumShare,
      isOsvc: true,
    });

    const actualToday = calcTodayOsvcStandardMonthly(
      annualRevenue,
      assumedRealExpenseRatio,
      { kind: "actual" },
      0,
    );
    bins.push({
      annualIncomeP1: annualRealProfit,
      monthlyGrossOrProfit: monthlyProfit,
      todayNetMonthly: actualToday.netMonthly,
      weightPersons: baseOsvcWeight * actualExpensesShare,
      isOsvc: true,
    });
  }

  cachedWorkerGrid = bins;
  return bins;
}

/** Výpočet reálně vyčerpaného minima X u pracujících a u rodin s dětmi. */
export function estimateXExhaustion(
  xWorkerYearly: XWorkerYearly,
  xChildYearly: XChildYearly,
): XExhaustionResult {
  const grid = getEmpiricalWorkerGrid();
  const totalWeight = grid.reduce((acc, b) => acc + b.weightPersons, 0);

  const naiveWorkerXMld = (DEMOGRAPHY_2026.workersVsps * xWorkerYearly) / 1e9;
  const usedWorkerXMld =
    grid.reduce(
      (acc, b) =>
        acc +
        Math.min(Math.max(0, b.annualIncomeP1), xWorkerYearly) *
          b.weightPersons,
      0,
    ) / 1e9;

  const naiveChildXMld =
    (DEMOGRAPHY_2026.dependentChildrenForTaxX * xChildYearly) / 1e9;

  const headroom = grid.map((b) => ({
    hr: Math.max(0, b.annualIncomeP1 - xWorkerYearly),
    prob: b.weightPersons / totalWeight,
  }));

  // 1,50 mil. domácností s 2,05 mil. vyživovaných dětí (samoživitelé, 1-příjmové a 2-příjmové rodiny)
  const spHouseholds = 270_000;
  const spNeed = (365_000 / spHouseholds) * xChildYearly;
  const sortedHr = headroom.toSorted((a, b) => a.hr - b.hr);
  let cumProb = 0;
  const spSlice: typeof sortedHr = [];
  for (const item of sortedHr) {
    if (cumProb < 0.7) {
      spSlice.push(item);
      cumProb += item.prob;
    }
  }
  const spProbSum = spSlice.reduce((acc, x) => acc + x.prob, 0);
  const usedSpChildMld =
    (spSlice.reduce(
      (acc, x) => acc + Math.min(x.hr, spNeed) * (x.prob / spProbSum),
      0,
    ) *
      spHouseholds) /
    1e9;

  const oeHouseholds = 330_000;
  const oeNeed = (545_000 / oeHouseholds) * xChildYearly;
  const usedOeChildMld =
    (headroom.reduce((acc, x) => acc + Math.min(x.hr, oeNeed) * x.prob, 0) *
      oeHouseholds) /
    1e9;

  const teHouseholds = 900_000;
  const teNeed = (1_140_000 / teHouseholds) * xChildYearly;
  const usedTeChildMld =
    (headroom.reduce(
      (acc, x) => acc + Math.min(x.hr * 1.95, teNeed) * x.prob,
      0,
    ) *
      teHouseholds) /
    1e9;

  const usedChildXMld = usedSpChildMld + usedOeChildMld + usedTeChildMld;

  return {
    naiveWorkerXMld,
    usedWorkerXMld,
    naiveChildXMld,
    // Rozdíl (naiveChildXMld − usedChildXMld) slouží jen pro ilustrativní mimorozpočtovou poznámku nonRefundableChildXBufferMld (0 mld. dopadu na Řádek 1).
    usedChildXMld,
    usedTotalXMld: usedWorkerXMld + usedChildXMld,
    // Konzervativní makro-odpočet použitý v tabulce článku (plný prostor pro děti bez přifukování příjmů)
    conservativeTotalXMld: usedWorkerXMld + naiveChildXMld,
  };
}

// ============================================================================
// 3. HLAVNÍ MAKROEKONOMICKÝ VÝPOČET (SEDM ČÍSEL)
// ============================================================================

/** Důchodová daň pracujícího (vždy ze shodného základu nad X pracujícího). */
function calcWorkerPensionTaxMonthly(
  laborCostMonthly: number,
  xWorkerMonthly: number,
  pensionTaxRate: number,
): number {
  if (pensionTaxRate <= 0) return 0;
  return Math.max(0, laborCostMonthly - xWorkerMonthly) * pensionTaxRate;
}

export function evaluateMacroBudget(
  config: SevenNumberConfig,
): MacroBudgetResult {
  // A) Čerpání nezdanitelného minima X
  const xExhaustion = estimateXExhaustion(
    config.xWorkerYearly,
    config.xChildYearly,
  );

  // B) Řádek 3: Důchodová daň nad X pracujícího a z ní vypadlý vyrovnaný starobní důchod
  // Přechodová srážková daň 33,3 % z vyplacených dividend s. r. o. v makro Řádku 3 záměrně není započtena (konzervativní rezerva).
  const isSteadyState = config.pensionTaxRate <= 0;
  const pensionTaxBaseMld = Math.max(
    100,
    MACRO_2026.pensionTaxBaseBroadMld - xExhaustion.usedWorkerXMld,
  );
  const pensionTaxRate = config.pensionTaxRate;
  const oldAgePensionsTotalMld = isSteadyState
    ? 0
    : pensionTaxBaseMld * pensionTaxRate;
  const pensionMonthlyGross = isSteadyState
    ? 0
    : (oldAgePensionsTotalMld * 1e9) /
      (DEMOGRAPHY_2026.oldAgePensionersTotal * 12);
  const pensionerNetLivingMonthly = isSteadyState
    ? 0
    : Math.max(0, pensionMonthlyGross - config.healthAdultMonthly);
  const rawPensionerHealthShortfallMonthly = Math.max(
    0,
    config.healthAdultMonthly - pensionMonthlyGross,
  );
  const pensionerHealthShortfallMonthly = isSteadyState
    ? config.healthAdultMonthly
    : rawPensionerHealthShortfallMonthly > 0.5
      ? rawPensionerHealthShortfallMonthly
      : 0;

  // Neutrální vyrovnávací srážka na vyplácené zisky vlastních firem: d* = t / (1 − Y)
  const sroNeutralWithholdingRate =
    !isSteadyState && config.yRate < 0.99
      ? pensionTaxRate / (1 - config.yRate)
      : 0;

  // C) Řádek 2: Zdravotnictví (rozpad 10,804 mil. pojištěnců s dopočtem aktivních dospělých do celku)
  const childMonthlyCzk = config.healthAdultMonthly * config.healthChildWeight;
  const activeAdultsMld =
    (HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge *
      config.healthAdultMonthly *
      12) /
    1e9;
  const childrenDirectMld =
    (HEALTH_DISJOINT_GROUPS_2026.children0To17 * childMonthlyCzk * 12) / 1e9;
  const oldAgeHealthMld =
    (HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners *
      config.healthAdultMonthly *
      12) /
    1e9;
  // V přechodu hradí důchodci zdravotnictví z důchodu (Řádek 3), nejvýše však do výše vybraného Řádku 3;
  // případný schodek při velmi nízké kladné důchodové dani (0 < t < ~4,5 %) i celý objem v cílovém stavu (0 %)
  // vykazuje model v Řádku 2 jako horní odhad doplatku z vlastních úspor. Záchranná síť (`steadyStateSeniorSafetyNetMld`)
  // vstupuje do Řádku 1 výhradně v cílovém stavu (`pensionTaxRate === 0`), nikoli při nízké kladné důchodové dani.
  const oldAgePensionersFromRow3Mld = isSteadyState
    ? 0
    : Math.min(oldAgePensionsTotalMld, oldAgeHealthMld);
  const oldAgePensionersDirectRow2Mld =
    oldAgeHealthMld - oldAgePensionersFromRow3Mld;
  const directHouseholdRow2Mld =
    activeAdultsMld + childrenDirectMld + oldAgePensionersDirectRow2Mld;
  const stateNonOldAgeFromRow1Mld =
    (HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge *
      config.healthAdultMonthly *
      12) /
    1e9;
  const totalSystemFundingMld =
    directHouseholdRow2Mld +
    oldAgePensionersFromRow3Mld +
    stateNonOldAgeFromRow1Mld;

  // Změna neodečitatelné DPH na nákupy zdravotnictví (7 ZP: léky/pomůcky z 12 % a ostatní vstupy/investice z 21 % → jednotná vatRate).
  const healthcareVatPurchasesDeltaMld =
    MACRO_2026.healthcarePurchases12Mld * ((1 + config.vatRate) / 1.12 - 1) +
    MACRO_2026.healthcarePurchases21Mld * ((1 + config.vatRate) / 1.21 - 1);
  const todaySystemFundingVatAdjustedMld =
    MACRO_2026.zpPublicFundedTodayMld + healthcareVatPurchasesDeltaMld;
  const systemBalanceVsTodayVatAdjustedMld =
    totalSystemFundingMld - todaySystemFundingVatAdjustedMld;

  const healthcare: HealthcareSystemResult = {
    adultMonthlyCzk: config.healthAdultMonthly,
    childMonthlyCzk,
    activeAdultsMld,
    childrenDirectMld,
    directHouseholdRow2Mld,
    oldAgePensionersFromRow3Mld,
    oldAgePensionersDirectRow2Mld,
    stateNonOldAgeFromRow1Mld,
    totalSystemFundingMld,
    todaySystemFundingMld: MACRO_2026.zpPublicFundedTodayMld,
    systemBalanceVsTodayMld:
      totalSystemFundingMld - MACRO_2026.zpPublicFundedTodayMld,
    vatPurchasesDeltaMld: healthcareVatPurchasesDeltaMld,
    todaySystemFundingVatAdjustedMld,
    systemBalanceVsTodayVatAdjustedMld,
  };

  // D) Řádek 1: Daně do obecného rozpočtu (Y, DPH, spotřební daně, ostatní poplatky)
  const exciseMld =
    config.exciseMode === "eu_min"
      ? MACRO_2026.exciseEuMinMld
      : MACRO_2026.exciseCurrentMld;
  // § 36 odst. 1 a odst. 3 písm. a) ZDPH: spotřební daň vstupuje do základu DPH. Při poklesu spotřebních daní
  // na minimum EU (−61,5 mld.) klesá základ DPH o neodečitatelnou část (empiricky 75 % → −46,1 mld.).
  const vatExciseDeltaMld =
    (exciseMld - MACRO_2026.exciseCurrentMld) *
    MACRO_2026.exciseNonDeductibleShare;
  const vatBaseEffectiveMld =
    MACRO_2026.vatTaxableBaseNetMld + vatExciseDeltaMld;
  const vatRevenueMld = vatBaseEffectiveMld * config.vatRate;
  const otherFeesMld = MACRO_2026.otherFeesKeptMld;

  // Konzistentní statická makro uzávěra (stav k 20. 12. 2026; fixní reálná spotřeba a předdaňové ceny faktorů):
  // Předdaňová základna P1 + P2 (4 502 mld. / 4 972 mld. rozšířená domácí H&R) zůstává invariantní vůči
  // sazbě DPH i spotřebních daní, protože změna nepřímých daní se promítá 1:1 do spotřebitelských cen
  // (shodně s výpočtem dopadu na domácnosti).
  const preIndirectFactorBaseConsMld =
    MACRO_2026.conservativeBasePreIndirectMld -
    MACRO_2026.revenuesCash.vatMld -
    MACRO_2026.revenuesCash.exciseMld;
  const hrBaseBeforeXConsMld = preIndirectFactorBaseConsMld;
  const hrBaseBeforeXHrMld =
    hrBaseBeforeXConsMld + MACRO_2026.exactHrBaseAddonMld;

  const xDeductedMacroMld = xExhaustion.conservativeTotalXMld;
  // Informativní mimorozpočtová poznámka (rezerva z nevyčerpaného dětského X; do bilance Řádku 1 nevstupuje = 0 mld. dopadu).
  const nonRefundableChildXBufferMld =
    (xExhaustion.naiveChildXMld - xExhaustion.usedChildXMld) * config.yRate;

  const yRevenueConsMld =
    Math.max(0, hrBaseBeforeXConsMld - xDeductedMacroMld) * config.yRate;
  const yRevenueHrMld =
    Math.max(0, hrBaseBeforeXHrMld - xDeductedMacroMld) * config.yRate;

  const row1RevenueConsMld =
    yRevenueConsMld + vatRevenueMld + exciseMld + otherFeesMld;
  const row1RevenueHrMld =
    yRevenueHrMld + vatRevenueMld + exciseMld + otherFeesMld;
  const row1RevenueMidMld = (row1RevenueConsMld + row1RevenueHrMld) / 2;

  // E) Výdajová strana Řádku 1 (vč. valorizace invalidních/sociálních dávek a neodečitatelné DPH nákupů S.13)
  const pensionerIndirect = calcIndirectTaxBasketShockPct(
    "pensioner",
    config.vatRate,
    config.exciseMode,
  );
  const row1VatDisabilitySocialValorizationMld =
    pensionerIndirect.indirectTaxShockPct > 0
      ? (MACRO_2026.disabilityAndSurvivorPensionsMld +
          MACRO_2026.otherIndexedSocialBenefitsMld) *
        pensionerIndirect.indirectTaxShockPct
      : 0;
  const row1VatPublicPurchasesMld =
    MACRO_2026.row1PublicPurchases12Mld * ((1 + config.vatRate) / 1.12 - 1) +
    MACRO_2026.row1PublicPurchases21Mld * ((1 + config.vatRate) / 1.21 - 1);
  const row1SteadySeniorSafetyNetMld = isSteadyState
    ? MACRO_2026.steadyStateSeniorSafetyNetMld
    : 0;

  const row1NeedTotalMld =
    MACRO_2026.coreStateSpendingMld +
    MACRO_2026.sicknessAndSpzMld +
    MACRO_2026.disabilityAndSurvivorPensionsMld +
    stateNonOldAgeFromRow1Mld +
    row1VatDisabilitySocialValorizationMld +
    row1VatPublicPurchasesMld +
    row1SteadySeniorSafetyNetMld;

  const row1BalanceConsMld = row1RevenueConsMld - row1NeedTotalMld;
  const row1BalanceHrMld = row1RevenueHrMld - row1NeedTotalMld;
  const row1BalanceMidMld = row1RevenueMidMld - row1NeedTotalMld;

  // Společná reálná bilance Řádku 1 + Řádku 2 (ruší kruhový tok DPH 7 ZP → stát)
  const combinedRow1Row2RealBalanceConsMld =
    row1BalanceConsMld + systemBalanceVsTodayVatAdjustedMld;
  const combinedRow1Row2RealBalanceMidMld =
    row1BalanceMidMld + systemBalanceVsTodayVatAdjustedMld;
  const combinedRow1Row2RealBalanceHrMld =
    row1BalanceHrMld + systemBalanceVsTodayVatAdjustedMld;

  // F) Konsolidovaný součet (Řádek 1 + 2 + 3) a přepočet daňové kvóty na metodiku Eurostat ESA 2010
  // Čitatel porovnává oba systémy v jednotné ESA 2010 definici (včetně plateb státu za státní pojištěnce
  // a plateb starobních důchodců za zdravotnictví z důchodu); jmenovatel upravuje nominální HDP v tržních
  // cenách o změnu nepřímých daní (DPH + spotřební daně) při fixních předdaňových cenách faktorů.
  const totalConsolidatedConsMld =
    row1RevenueConsMld + directHouseholdRow2Mld + oldAgePensionsTotalMld;
  const totalConsolidatedHrMld =
    row1RevenueHrMld + directHouseholdRow2Mld + oldAgePensionsTotalMld;
  const totalConsolidatedMidMld =
    (totalConsolidatedConsMld + totalConsolidatedHrMld) / 2;

  // Výběr od lidí a firem bez neodečitatelné DPH veřejných nákupů (v % pevného dnešního HDP 8 969 mld. Kč)
  const newPublicPurchasesVatMld =
    MACRO_2026.todayPublicPurchasesVatMld +
    row1VatPublicPurchasesMld +
    healthcareVatPurchasesDeltaMld;
  const privateTaxExtractionConsMld =
    totalConsolidatedConsMld - newPublicPurchasesVatMld;
  const privateTaxExtractionHrMld =
    totalConsolidatedHrMld - newPublicPurchasesVatMld;
  const privateTaxExtractionMidMld =
    totalConsolidatedMidMld - newPublicPurchasesVatMld;
  const privateTaxExtractionDeltaConsMld =
    privateTaxExtractionConsMld - MACRO_2026.todayPrivateTaxExtractionMld;
  const privateTaxExtractionDeltaHrMld =
    privateTaxExtractionHrMld - MACRO_2026.todayPrivateTaxExtractionMld;
  const privateTaxExtractionDeltaMidMld =
    privateTaxExtractionMidMld - MACRO_2026.todayPrivateTaxExtractionMld;
  const privateTaxToTodayGdpConsPct =
    (privateTaxExtractionConsMld / MACRO_2026.gdpNominalMld) * 100;
  const privateTaxToTodayGdpHrPct =
    (privateTaxExtractionHrMld / MACRO_2026.gdpNominalMld) * 100;
  const privateTaxToTodayGdpMidPct =
    (privateTaxExtractionMidMld / MACRO_2026.gdpNominalMld) * 100;
  const esaQuotaDeltaMld =
    totalConsolidatedMidMld +
    stateNonOldAgeFromRow1Mld +
    oldAgePensionersFromRow3Mld -
    (MACRO_2026.totalCashGfsMld + MACRO_2026.zpStateTransferTodayMld);
  const gdpMarketPriceAdjMld =
    MACRO_2026.gdpNominalMld +
    (vatRevenueMld +
      exciseMld -
      MACRO_2026.revenuesCash.vatMld -
      MACRO_2026.revenuesCash.exciseMld);
  const taxToGdpEsaMidPct =
    (((MACRO_2026.todayTaxToGdpEsaPct / 100) * MACRO_2026.gdpNominalMld +
      esaQuotaDeltaMld) /
      gdpMarketPriceAdjMld) *
    100;

  const combinedMarginalRateAboveXPct = (config.yRate + pensionTaxRate) * 100;

  return {
    preIndirectFactorBaseConsMld,
    hrBaseBeforeXConsMld,
    hrBaseBeforeXHrMld,
    xDeductedMacroMld,
    nonRefundableChildXBufferMld,
    yRevenueConsMld,
    yRevenueHrMld,
    vatExciseDeltaMld,
    vatBaseEffectiveMld,
    vatRevenueMld,
    exciseMld,
    otherFeesMld,
    row1RevenueConsMld,
    row1RevenueHrMld,
    row1RevenueMidMld,

    row1CoreStateMld: MACRO_2026.coreStateSpendingMld,
    row1SicknessSpzMld: MACRO_2026.sicknessAndSpzMld,
    row1DisabilitySurvivorMld: MACRO_2026.disabilityAndSurvivorPensionsMld,
    row1StateZpNonOldAgeMld: stateNonOldAgeFromRow1Mld,
    row1VatDisabilitySocialValorizationMld,
    row1VatPublicPurchasesMld,
    row1SteadySeniorSafetyNetMld,
    row1NeedTotalMld,
    row1BalanceConsMld,
    row1BalanceHrMld,
    row1BalanceMidMld,
    combinedRow1Row2RealBalanceConsMld,
    combinedRow1Row2RealBalanceMidMld,
    combinedRow1Row2RealBalanceHrMld,

    healthcare,

    oldAgePensionsTotalMld,
    pensionTaxBaseMld,
    pensionTaxRate,
    sroNeutralWithholdingRate,
    pensionMonthlyGross,
    pensionerNetLivingMonthly,
    pensionerHealthShortfallMonthly,

    totalConsolidatedConsMld,
    totalConsolidatedHrMld,
    totalConsolidatedMidMld,
    privateTaxExtractionConsMld,
    privateTaxExtractionHrMld,
    privateTaxExtractionMidMld,
    privateTaxExtractionDeltaConsMld,
    privateTaxExtractionDeltaHrMld,
    privateTaxExtractionDeltaMidMld,
    privateTaxToTodayGdpConsPct,
    privateTaxToTodayGdpHrPct,
    privateTaxToTodayGdpMidPct,
    taxToGdpEsaMidPct,
    todayRow1Mld: MACRO_2026.todayRow1BudgetMld,
    todayRow2Mld: MACRO_2026.todayRow2HealthDirectMld,
    todayRow3Mld: MACRO_2026.todayRow3OldAgePensionsMld,
    todayConsolidatedMld: MACRO_2026.totalCashGfsMld,

    xExhaustion,
    combinedMarginalRateAboveXPct,
  };
}

// ============================================================================
// 4. MIKRO-DOPAD NA JEDNOTLIVÉ DOMÁCNOSTI A VLASTNÍ PROFIL („KOLIK TO BUDE STÁT MĚ“)
// ============================================================================

/** Určí spotřební koš jednotně pro tabulku 15 domácností i pro vlastní profil („Jak to vyjde mně?“). */
function resolveHouseholdBasket(hh: HouseholdProfile): CustomBasketWeights {
  if (hh.group === "pensioner") {
    return VAT_BASKET_PROFILES.pensioner;
  }
  let totalMonthlyApprox: number;
  let adults = 1;
  if (hh.group === "employee") {
    const list = hh.grossMonthlyList ?? [LAW_2026.avgWageMonthly];
    totalMonthlyApprox = list.reduce((acc, g) => acc + g, 0);
    adults = list.length;
  } else if (hh.group === "osvc_pausal") {
    const rev = hh.annualRevenueOrProfit ?? 900_000;
    const realExp = hh.realExpenseRatio ?? 0.2;
    totalMonthlyApprox = (rev / 12) * (1 - realExp);
  } else if (hh.group === "osvc_expenses") {
    const rev = hh.annualRevenueOrProfit ?? 1_200_000;
    const realExp = hh.realExpenseRatio ?? 0.25;
    totalMonthlyApprox = (rev / 12) * (1 - realExp);
  } else {
    totalMonthlyApprox = (hh.annualRevenueOrProfit ?? 1_500_000) / 12;
  }
  // Modifikovaná škála OECD (1 + 0,5 × další dospělý + 0,3 × dítě)
  const eqUnits = 1 + 0.5 * Math.max(0, adults - 1) + 0.3 * hh.children;
  return interpolateCustomBasket(totalMonthlyApprox / eqUnits);
}

export function evaluateHousehold(
  hh: HouseholdProfile,
  config: SevenNumberConfig,
  macro: MacroBudgetResult,
  basketOverride?: CustomBasketWeights,
): HouseholdImpactResult {
  const xWorkerMonthly = config.xWorkerYearly / 12;
  const xChildMonthly = config.xChildYearly / 12;
  const childHealthEach = config.healthAdultMonthly * config.healthChildWeight;
  const basket: CustomBasketWeights =
    basketOverride ?? resolveHouseholdBasket(hh);
  const vatShock =
    basket.share12 * ((1 + config.vatRate) / 1.12 - 1) +
    basket.share21 * ((1 + config.vatRate) / 1.21 - 1);
  const exciseShock =
    config.exciseMode === "eu_min"
      ? -basket.exciseEuMinPreVatCutShare * (1 + config.vatRate)
      : 0;
  const indirectTaxShock = vatShock + exciseShock;

  // 1) Starobní důchodce
  if (hh.group === "pensioner") {
    const todayPensionGross = Math.max(
      0,
      hh.monthlyPension ?? LAW_2026.pensionAvgOldAgeMonthly,
    );
    const todayPensionPitMonthly =
      calcTodayPensionPitMonthly(todayPensionGross);
    const todayPensionNet = todayPensionGross - todayPensionPitMonthly;
    const todayPensionEffectivePct =
      todayPensionGross > 0
        ? (100 * todayPensionPitMonthly) / todayPensionGross
        : 0;
    const isSteadyState = config.pensionTaxRate <= 0;
    const grossNew = isSteadyState ? 0 : macro.pensionMonthlyGross;
    const healthAdult = config.healthAdultMonthly;
    const isBelowHealth = !isSteadyState && healthAdult - grossNew > 0.5;
    const isNonComparable = isSteadyState || isBelowHealth;
    const newNetNominal = isNonComparable
      ? null
      : Math.max(0, grossNew - healthAdult);
    const consumptionBase = Math.max(0, todayPensionNet) * basket.consumeRatio;
    const vatHit = isNonComparable ? null : consumptionBase * vatShock;
    const exciseSaving = isNonComparable
      ? null
      : exciseShock === 0
        ? 0
        : consumptionBase * -exciseShock;
    const indirectTaxHit =
      vatHit === null || exciseSaving === null ? null : vatHit - exciseSaving;
    const diffNominal =
      newNetNominal === null ? null : newNetNominal - todayPensionNet;
    const diffReal =
      diffNominal === null || indirectTaxHit === null
        ? null
        : diffNominal - indirectTaxHit;
    const newEffectiveDirectPct = isNonComparable
      ? null
      : grossNew > 0
        ? (100 * healthAdult) / grossNew
        : 0;

    const steps: string[] = [
      todayPensionPitMonthly > 0
        ? `Dnes (2026): hrubý důchod ${fmtKc(todayPensionGross)}/měs. − DPFO nad 36násobek min. mzdy ${fmtKc(todayPensionPitMonthly)} (§ 4 odst. 1 písm. g) ZDP) = čistý důchod ${fmtKc(todayPensionNet)}/měs. (stát za důchodce posílá zdravotnickému systému jen ${fmtKc(MACRO_2026.zpStatePaymentTodayMonthlyCzk)} bokem).`
        : `Dnes (2026): čistý důchod ${fmtKc(todayPensionNet)}/měs. (do ${fmtKc(LAW_2026.pensionExemptYearly / 12)}/měs. osvobozeno dle § 4 odst. 1 písm. g) ZDP; stát za důchodce posílá zdravotnickému systému jen ${fmtKc(MACRO_2026.zpStatePaymentTodayMonthlyCzk)} bokem).`,
      isSteadyState
        ? `Cílový stav (důchodová daň 0 %): stát průběžný starobní důchod nevyplácí – senioři žijí z vlastních úspor při 0 % dani z výnosů, pro nouzi zůstává v rozpočtu záchranná síť ${MACRO_2026.steadyStateSeniorSafetyNetMld} mld. Kč.`
        : isBelowHealth
          ? `Státní důchod (${fmtKc(grossNew)}/měs.) nepokryje pevnou platbu za zdravotnictví (${fmtKc(healthAdult)}/měs.) – na život zbývá 0 Kč, na zdravotnictví doplácí z úspor ${fmtKc(healthAdult - grossNew)}/měs. Srovnání s dneškem nelze vyčíslit bez znalosti úspor.`
          : `Dvě pohlednice (důchodová daň ${fmtPct1(config.pensionTaxRate * 100)} vybere ${fmtKc(grossNew)}/měs. na důchodce, důchody neplatí daň Y): ${fmtKc(grossNew)} − pevná cena zdravotnictví ${fmtKc(healthAdult)} = ${fmtKc(newNetNominal!)}/měs. na život.`,
      ...(isSteadyState
        ? [
            `Pevnou cenu zdravotnictví (${fmtKc(healthAdult)}/měs.) si senioři v cílovém stavu hradí ze svých úspor, případně ji kryje záchranná síť – srovnání s dneškem nelze vyčíslit bez znalosti úspor.`,
          ]
        : isBelowHealth
          ? []
          : [
              exciseSaving! > 0
                ? `Dopad nepřímých daní (koš DPH ${fmtPct1(vatShock * 100)}: ${vatHit! >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit!))}/měs., spotřební daně na min. EU: +${fmtKc(exciseSaving!)}/měs.) → reálně ${diffReal! >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal!))}/měs.`
                : `Dopad koše DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit! >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit!))}/měs. → reálně ${diffReal! >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal!))}/měs.`,
            ]),
    ];

    return {
      id: hh.id,
      label: hh.label,
      shortNote: hh.shortNote,
      group: hh.group,
      children: 0,
      laborCostMonthly: grossNew,
      todayNetMonthly: todayPensionNet,
      todayTotalTaxMonthly: todayPensionPitMonthly,
      todayEffectivePct: todayPensionEffectivePct,
      newTaxYMonthly: 0,
      newPensionTaxMonthly: 0,
      newHealthAdultMonthly: healthAdult,
      newHealthChildMonthly: 0,
      newHealthTotalMonthly: healthAdult,
      newNetNominalMonthly: newNetNominal,
      vatShockPct: vatShock * 100,
      vatHitMonthly: vatHit,
      exciseShockPct: exciseShock * 100,
      exciseSavingMonthly: exciseSaving,
      indirectTaxShockPct: indirectTaxShock * 100,
      indirectTaxHitMonthly: indirectTaxHit,
      diffNominalMonthly: diffNominal,
      diffRealMonthly: diffReal,
      privateSavingMonthly: 0,
      diffRealAfterSavingMonthly: diffReal,
      newEffectiveDirectPct,
      todayMarginalRatePct:
        ((calcTodayPensionPitMonthly(todayPensionGross + 1_000) -
          todayPensionPitMonthly) /
          1_000) *
        100,
      localMarginalRatePct: 0,
      isNonComparableSteadyStatePensioner: isNonComparable,
      formulaSteps: steps,
    };
  }

  // 2) Majitel s. r. o. (s opravou OBZP a čerpáním vlastního minima X podle Doplnění #2)
  if (hh.group === "sro_owner") {
    const annualProfit = hh.annualRevenueOrProfit ?? 1_500_000;
    const retain = hh.sroRetainInFirm === true;
    const today = calcTodaySroOwnerMonthly(annualProfit, retain);
    const profitMonthly = today.laborCostMonthly;

    if (retain) {
      // Korporátní srovnání ponechaného zisku ve firmě (bez osobního zdravotního tarifu majitele a bez odpočtu úroků):
      // Při pravidelné stejné roční investici odepisuje firma v ustáleném stavu i dnes 100 % (2. odpisová skupina: celý majetek odepsán za 5 let);
      // v 1. roce jednorázové investice si dnes odepíše 30 % (zrychleně podle § 32 ZDP: 20 % + 10 % pro prvního odpisovatele nového majetku) oproti 100% okamžitému odpisu na Pohlednici 02.
      const annualInvestment = Math.max(0, hh.sroAnnualInvestment ?? 0);
      const invMonthly = annualInvestment / 12;
      const taxableBaseSteady = Math.max(0, profitMonthly - invMonthly);
      const todayTaxSteady = taxableBaseSteady * LAW_2026.citRate;
      const todayNetSteady = profitMonthly - todayTaxSteady;
      const newTaxY = taxableBaseSteady * config.yRate;
      const newNetNominal = profitMonthly - newTaxY;
      const diffNominal = newNetNominal - todayNetSteady;

      const taxableBaseYear1Today = Math.max(
        0,
        profitMonthly - invMonthly * 0.3,
      );
      const todayTaxYear1 = taxableBaseYear1Today * LAW_2026.citRate;
      const sroYear1DiffMonthly = todayTaxYear1 - newTaxY;

      const retainedPensionStep =
        config.pensionTaxRate > 0
          ? `Zisk ponechaný ve firmě důchodovou daň zatím neplatí – majitel ji zaplatí až při výplatě zisku nebo likvidaci firmy (vyrovnávací srážka ${fmtPct1(macro.sroNeutralWithholdingRate * 100)} ze zisku po dani Y), anebo když prodá podíl. Pohlednice 02 neodečítá úroky z úvěrů.`
          : `Při nulové důchodové dani odpadá i vyrovnávací srážka. Pohlednice 02 neodečítá úroky z úvěrů.`;

      const steps: string[] =
        annualInvestment > 0
          ? [
              `Dnes (2026, stálá roční investice ${fmtKc(annualInvestment)}/rok): od 5.\u00A0roku firma každý rok odepíše celou roční investici (${fmtKc(invMonthly)}/měs.) → základ ${fmtKc(taxableBaseSteady)}/měs. × 21 % DPPO = ${fmtKc(todayTaxSteady)}/měs. → zbude ${fmtKc(todayNetSteady)}/měs.`,
              `Dvě pohlednice (Pohlednice 02, 100% odpis hned): základ ${fmtKc(taxableBaseSteady)}/měs. × ${fmtPct1(config.yRate * 100)} daň Y = ${fmtKc(newTaxY)}/měs. → zbude ${fmtKc(newNetNominal)}/měs. (${diffNominal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffNominal))}/měs. dlouhodobě).`,
              `V 1.\u00A0roce jednorázové investice: dnes zrychlený odpis nového stroje 30 % podle § 32 ZDP (${fmtKc(invMonthly * 0.3)}/měs. → DPPO ${fmtKc(todayTaxYear1)}/měs.) oproti 100% odpisu hned (${fmtKc(invMonthly)}/měs. → daň Y ${fmtKc(newTaxY)}/měs.) → rozdíl v roce nákupu ${sroYear1DiffMonthly >= 0 ? "+" : "−"}${fmtKc(Math.abs(sroYear1DiffMonthly))}/měs. (${sroYear1DiffMonthly >= 0 ? "+" : "−"}${fmtKc(Math.abs(sroYear1DiffMonthly * 12))}/rok).`,
              retainedPensionStep,
            ]
          : [
              `Dnes (2026): zdanění na úrovni firmy (bez osobního zdravotního odvodu majitele) – ponechaný zisk ${fmtKc(profitMonthly)}/měs. − 21 % DPPO (${fmtKc(todayTaxSteady)}) = ${fmtKc(todayNetSteady)}/měs.`,
              `Dvě pohlednice (Pohlednice 02, korporátní úroveň): ponechaný zisk − ${fmtPct1(config.yRate * 100)} daň Y (${fmtKc(newTaxY)}) = ${fmtKc(newNetNominal)}/měs. (100% okamžitý odpis se uplatní až při zadání skutečné investice).`,
              retainedPensionStep,
            ];

      return {
        id: hh.id,
        label: hh.label,
        shortNote: hh.shortNote,
        group: hh.group,
        children: hh.children,
        laborCostMonthly: profitMonthly,
        todayNetMonthly: todayNetSteady,
        todayTotalTaxMonthly: todayTaxSteady,
        todayEffectivePct:
          profitMonthly > 0 ? (100 * todayTaxSteady) / profitMonthly : 0,
        newTaxYMonthly: newTaxY,
        newPensionTaxMonthly: 0,
        newHealthAdultMonthly: 0,
        newHealthChildMonthly: 0,
        newHealthTotalMonthly: 0,
        newNetNominalMonthly: newNetNominal,
        vatShockPct: 0,
        vatHitMonthly: 0,
        exciseShockPct: 0,
        exciseSavingMonthly: 0,
        indirectTaxShockPct: 0,
        indirectTaxHitMonthly: 0,
        diffNominalMonthly: diffNominal,
        diffRealMonthly: diffNominal,
        privateSavingMonthly: 0,
        diffRealAfterSavingMonthly: diffNominal,
        newEffectiveDirectPct:
          profitMonthly > 0 ? (100 * newTaxY) / profitMonthly : 0,
        todayMarginalRatePct:
          profitMonthly + 1_000 > invMonthly
            ? (1 -
                (profitMonthly +
                  1_000 -
                  Math.max(0, profitMonthly + 1_000 - invMonthly) *
                    LAW_2026.citRate -
                  todayNetSteady) /
                  1_000) *
              100
            : 0,
        localMarginalRatePct:
          profitMonthly >= invMonthly ? config.yRate * 100 : 0,
        isNonComparableSteadyStatePensioner: false,
        sroYear1DiffMonthly,
        sroAnnualInvestment: annualInvestment,
        formulaSteps: steps,
      };
    }

    // Výplata majiteli: mzda do výše X (náklad firmy, 0 % na Y) + zbytek zisku jako dividenda
    const totalXMonthly = xWorkerMonthly + hh.children * xChildMonthly;
    const ownerWageX = Math.min(profitMonthly, totalXMonthly);
    const remainingProfit = Math.max(0, profitMonthly - ownerWageX);

    const taxY = remainingProfit * config.yRate;
    // Důchodová daň + neutrální vyrovnávací srážka na dividendy d* = t / (1 − Y)
    // Výsledek: pro zisk nad X platí majitel přesně (Y + t), bez arbitráže proti mzdě!
    const pensionTaxOnWage = calcWorkerPensionTaxMonthly(
      ownerWageX,
      xWorkerMonthly,
      macro.pensionTaxRate,
    );
    const dividendSroWithholding =
      config.pensionTaxRate <= 0
        ? 0
        : (remainingProfit - taxY) * macro.sroNeutralWithholdingRate;
    const totalPensionTax = pensionTaxOnWage + dividendSroWithholding;

    const healthAdult = config.healthAdultMonthly;
    const healthChild = hh.children * childHealthEach;
    const healthTotal = healthAdult + healthChild;
    const newNetNominal = profitMonthly - taxY - totalPensionTax - healthTotal;
    const consumptionBase = Math.max(0, today.netMonthly) * basket.consumeRatio;
    const vatHit = consumptionBase * vatShock;
    const exciseSaving = exciseShock === 0 ? 0 : consumptionBase * -exciseShock;
    const indirectTaxHit = vatHit - exciseSaving;
    const diffNominal = newNetNominal - today.netMonthly;
    const diffReal = diffNominal - indirectTaxHit;
    const totalDirect = taxY + totalPensionTax + healthTotal;

    const sroIndirectStepPart =
      exciseSaving > 0
        ? `dopad nepřímých daní (koš DPH ${fmtPct1(vatShock * 100)}: ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/měs., spotřební daně na min. EU: +${fmtKc(exciseSaving)}/měs.)`
        : `dopad koše DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/měs.`;

    const steps: string[] = [
      `Dnes (2026): zisk ${fmtKc(profitMonthly)}/měs. → 21 % DPPO + 15% srážková daň z dividendy (${fmtKc(today.corporateAndDividendTaxMonthly)}) + minimální zdravotní odvod (${fmtKc(today.zpTotalMonthly)}) → čistě ${fmtKc(today.netMonthly)}/měs.`,
      `Dvě pohlednice: odměna do X (${fmtKc(ownerWageX)}/měs., daň Y = 0 Kč) + zbytek zisku ${fmtKc(remainingProfit)}/měs. × ${fmtPct1(config.yRate * 100)} = daň Y ${fmtKc(taxY)}/měs.`,
      config.pensionTaxRate <= 0
        ? `Důchodová daň: 0 Kč (cílový stav bez důchodové daně a bez vyrovnávací srážky).`
        : `Důchodová daň a vyrovnávací srážka (${fmtPct1(macro.sroNeutralWithholdingRate * 100)} na vyplacenou dividendu): ${fmtKc(totalPensionTax)}/měs. → shodná mezní sazba jako u mzdy (${fmtPct1(macro.combinedMarginalRateAboveXPct)}).`,
      `Zdravotnictví: ${fmtKc(healthAdult)} dospělý${hh.children > 0 ? ` + ${hh.children}× ${fmtKc(childHealthEach)} ${fmtChildren(hh.children)}` : ""} = ${fmtKc(healthTotal)}/měs.`,
      `Čistě na účet: ${fmtKc(newNetNominal)}/měs. (${diffNominal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffNominal))}/měs. oproti dnešku); ${sroIndirectStepPart} → reálně ${diffReal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal))}/měs.`,
    ];

    const todaySroBumped = calcTodaySroOwnerMonthly(
      annualProfit + 12_000,
      false,
    );
    const todaySroDeltaLc =
      todaySroBumped.laborCostMonthly - today.laborCostMonthly;
    const todaySroMarginalRatePct =
      todaySroDeltaLc > 0
        ? (1 -
            (todaySroBumped.netMonthly - today.netMonthly) / todaySroDeltaLc) *
          100
        : 0;

    return {
      id: hh.id,
      label: hh.label,
      shortNote: hh.shortNote,
      group: hh.group,
      children: hh.children,
      laborCostMonthly: profitMonthly,
      todayNetMonthly: today.netMonthly,
      todayTotalTaxMonthly: today.totalTaxAndLeviesMonthly,
      todayEffectivePct: today.effectiveWedgePct,
      newTaxYMonthly: taxY,
      newPensionTaxMonthly: totalPensionTax,
      newHealthAdultMonthly: healthAdult,
      newHealthChildMonthly: healthChild,
      newHealthTotalMonthly: healthTotal,
      newNetNominalMonthly: newNetNominal,
      vatShockPct: vatShock * 100,
      vatHitMonthly: vatHit,
      exciseShockPct: exciseShock * 100,
      exciseSavingMonthly: exciseSaving,
      indirectTaxShockPct: indirectTaxShock * 100,
      indirectTaxHitMonthly: indirectTaxHit,
      diffNominalMonthly: diffNominal,
      diffRealMonthly: diffReal,
      privateSavingMonthly: 0,
      diffRealAfterSavingMonthly: diffReal,
      newEffectiveDirectPct:
        profitMonthly > 0 ? (100 * totalDirect) / profitMonthly : 0,
      todayMarginalRatePct: todaySroMarginalRatePct,
      // Pravostranná mezní sazba z další 1 Kč zisku (shodně se zaměstnancem a OSVČ)
      localMarginalRatePct:
        profitMonthly >= totalXMonthly
          ? macro.combinedMarginalRateAboveXPct
          : profitMonthly >= xWorkerMonthly && config.pensionTaxRate > 0
            ? macro.pensionTaxRate * 100
            : 0,
      isNonComparableSteadyStatePensioner: false,
      formulaSteps: steps,
    };
  }

  // 3) Zaměstnanci (1 nebo 2 živitelé) a OSVČ
  let lcMonthly = 0;
  let todayNetMonthly = 0;
  let todayTotalTaxMonthly = 0;
  let todayMarginalRatePct = 0;
  let comparablePensionBaseGross = 0;
  let earnerLcs: number[] = [];
  let todayDesc = "";

  if (hh.group === "employee") {
    const list = hh.grossMonthlyList ?? [LAW_2026.avgWageMonthly];
    // § 35c odst. 9 ZDP vylučuje souběžné uplatnění daňového zvýhodnění na totéž dítě více poplatníky
    // v témže měsíci; model volí toho z rodičů, u kterého vyjde vyšší společný čistý příjem
    // (např. když jeden rodič nedosáhne na limit bonusu 6× min. mzda = 11 200 Kč/měs. dle § 35c odst. 4 ZDP).
    const evalEmployeeHouseholdToday = (grossList: readonly number[]) => {
      let best = grossList.map((g, i) =>
        calcTodayEmployeeMonthly(g, i === 0 ? hh.children : 0, false),
      );
      if (grossList.length > 1 && hh.children > 0) {
        let bestNet = best.reduce((acc, c) => acc + c.netMonthly, 0);
        for (let claimIdx = 1; claimIdx < grossList.length; claimIdx++) {
          const candidate = grossList.map((g, i) =>
            calcTodayEmployeeMonthly(
              g,
              i === claimIdx ? hh.children : 0,
              false,
            ),
          );
          const candidateNet = candidate.reduce(
            (acc, c) => acc + c.netMonthly,
            0,
          );
          if (candidateNet > bestNet) {
            bestNet = candidateNet;
            best = candidate;
          }
        }
      }
      return best;
    };
    const calcs = evalEmployeeHouseholdToday(list);
    lcMonthly = calcs.reduce((acc, c) => acc + c.laborCostMonthly, 0);
    todayNetMonthly = calcs.reduce((acc, c) => acc + c.netMonthly, 0);
    todayTotalTaxMonthly = calcs.reduce(
      (acc, c) => acc + c.totalTaxAndLeviesMonthly,
      0,
    );
    const bumpedCalcs = evalEmployeeHouseholdToday(
      list.map((g, i) => (i === 0 ? g + 1_000 : g)),
    );
    const bumpedLc = bumpedCalcs.reduce(
      (acc, c) => acc + c.laborCostMonthly,
      0,
    );
    const bumpedNet = bumpedCalcs.reduce((acc, c) => acc + c.netMonthly, 0);
    const deltaLc = bumpedLc - lcMonthly;
    todayMarginalRatePct =
      deltaLc > 0 ? (1 - (bumpedNet - todayNetMonthly) / deltaLc) * 100 : 0;
    comparablePensionBaseGross = list.reduce(
      (acc, g) => acc + Math.min(g, LAW_2026.spCapMonthly),
      0,
    );
    earnerLcs = calcs.map((c) => c.laborCostMonthly);
    const grossDesc = list.map((g) => fmtKc(g)).join(" + ");
    todayDesc = `Dnes (2026): hrubá ${grossDesc} → cena práce ${fmtKc(lcMonthly)}/měs., státu celkem ${fmtKc(todayTotalTaxMonthly)} (${fmtPct1(lcMonthly > 0 ? (100 * todayTotalTaxMonthly) / lcMonthly : 0)}), čistě ${fmtKc(todayNetMonthly)}/měs.`;
  } else if (hh.group === "osvc_pausal") {
    const rev = hh.annualRevenueOrProfit ?? 900_000;
    const realExp = hh.realExpenseRatio ?? 0.2;
    const activityRate: OsvcLumpSumRate = hh.pausalActivityRate ?? 0.6;
    const minBand = getOsvcPausalBand2026(rev, activityRate);
    const resolvedBand =
      minBand === null
        ? null
        : hh.pausalBand != null
          ? (Math.max(hh.pausalBand, minBand) as 1 | 2 | 3)
          : minBand;
    if (resolvedBand === null) {
      // Nad zákonný strop 2 mil. Kč tržeb paušální daň nelze použít (§ 2a odst. 5 ZDP)
      // → delegace na odpovídající výdajový paušál se stropem 2 mil. Kč (shodně s evaluateCustomProfile).
      const o = calcTodayOsvcStandardMonthly(
        rev,
        realExp,
        { kind: "lump_sum", rate: activityRate },
        hh.children,
      );
      lcMonthly = o.laborCostMonthly;
      todayNetMonthly = o.netMonthly;
      todayTotalTaxMonthly = o.totalTaxAndLeviesMonthly;
      const revBumped = rev + 12_000 / Math.max(0.01, 1 - realExp);
      const oBumped = calcTodayOsvcStandardMonthly(
        revBumped,
        realExp,
        { kind: "lump_sum", rate: activityRate },
        hh.children,
      );
      const deltaLc = oBumped.laborCostMonthly - lcMonthly;
      todayMarginalRatePct =
        deltaLc > 0
          ? (1 - (oBumped.netMonthly - todayNetMonthly) / deltaLc) * 100
          : 0;
      comparablePensionBaseGross = Math.min(
        o.grossMonthly,
        LAW_2026.spCapMonthly,
      );
      earnerLcs = [lcMonthly];
      todayDesc = `Dnes (2026): OSVČ nad limitem paušální daně 2 mil. Kč (${Math.round(activityRate * 100)} % paušál (strop 2 mil.), reálný zisk ${fmtKc(lcMonthly)}/měs.) → DPFO + SP + ZP celkem ${fmtKc(todayTotalTaxMonthly)}, čistě ${fmtKc(todayNetMonthly)}/měs.`;
    } else {
      const o = calcTodayOsvcPausalMonthly(rev, realExp, resolvedBand);
      lcMonthly = o.laborCostMonthly;
      todayNetMonthly = o.netMonthly;
      todayTotalTaxMonthly = o.totalTaxAndLeviesMonthly;
      // Uvnitř pásma paušální daně se odvod nemění → lokální mezní sazba z další koruny je 0 %.
      todayMarginalRatePct = 0;
      comparablePensionBaseGross = Math.min(
        o.grossMonthly,
        LAW_2026.spCapMonthly,
      );
      earnerLcs = [lcMonthly];
      const activityNote =
        rev <= 1_000_000
          ? ", do 1 mil. Kč tržeb platí 1. pásmo bez omezení druhu činnosti (§ 2a odst. 5 ZDP)"
          : hh.pausalActivityRate === 0.8 && resolvedBand === 1
            ? ", 80% činnost dle § 2a odst. 5 ZDP (podmínka ≥ 75 % z 80% příjmů)"
            : hh.pausalActivityRate === 0.6 &&
                ((rev <= 1_500_000 && resolvedBand === 1) ||
                  (rev > 1_500_000 && resolvedBand === 2))
              ? ", 60% činnost dle § 2a odst. 5 ZDP (podmínka ≥ 75 % z 60%/80% příjmů)"
              : hh.pausalActivityRate !== undefined
                ? `, ${Math.round(hh.pausalActivityRate * 100)}% činnost dle § 2a odst. 5 ZDP`
                : "";
      todayDesc = `Dnes (2026): paušální daň ${resolvedBand}. pásmo (tržby ${fmtKc(rev)}/rok${activityNote}, reálný zisk ${fmtKc(lcMonthly)}/měs.) → státu ${fmtKc(todayTotalTaxMonthly)}, čistě ${fmtKc(todayNetMonthly)}/měs.`;
    }
  } else {
    const rev = hh.annualRevenueOrProfit ?? 1_200_000;
    const realExp = hh.realExpenseRatio ?? 0.25;
    const expenseRegime: OsvcTaxExpenseRegime = hh.expenseRegime ?? {
      kind: "lump_sum",
      rate: 0.6,
    };
    const o = calcTodayOsvcStandardMonthly(
      rev,
      realExp,
      expenseRegime,
      hh.children,
    );
    lcMonthly = o.laborCostMonthly;
    todayNetMonthly = o.netMonthly;
    todayTotalTaxMonthly = o.totalTaxAndLeviesMonthly;
    const revBumped = rev + 12_000 / Math.max(0.01, 1 - realExp);
    const oBumped = calcTodayOsvcStandardMonthly(
      revBumped,
      realExp,
      expenseRegime,
      hh.children,
    );
    const deltaLc = oBumped.laborCostMonthly - lcMonthly;
    todayMarginalRatePct =
      deltaLc > 0
        ? (1 - (oBumped.netMonthly - todayNetMonthly) / deltaLc) * 100
        : 0;
    comparablePensionBaseGross = Math.min(
      o.grossMonthly,
      LAW_2026.spCapMonthly,
    );
    earnerLcs = [lcMonthly];
    const modeLabel =
      expenseRegime.kind === "actual"
        ? "skutečné výdaje"
        : rev > 2_000_000
          ? `${Math.round(expenseRegime.rate * 100)} % paušál (strop 2 mil.)`
          : `${Math.round(expenseRegime.rate * 100)}% výdajový paušál`;
    todayDesc = `Dnes (2026): OSVČ (${modeLabel}, reálný zisk ${fmtKc(lcMonthly)}/měs.) → DPFO + SP + ZP celkem ${fmtKc(todayTotalTaxMonthly)}, čistě ${fmtKc(todayNetMonthly)}/měs.`;
  }

  const nEarners = earnerLcs.length;
  const healthAdultTotal = nEarners * config.healthAdultMonthly;
  const healthChildTotal = hh.children * childHealthEach;
  const healthTotal = healthAdultTotal + healthChildTotal;
  const consumptionBase = Math.max(0, todayNetMonthly) * basket.consumeRatio;
  const vatHit = consumptionBase * vatShock;
  const exciseSaving = exciseShock === 0 ? 0 : consumptionBase * -exciseShock;
  const indirectTaxHit = vatHit - exciseSaving;

  const evalForLcs = (
    testLcs: readonly number[],
  ): {
    taxY: number;
    taxPen: number;
    netNominal: number;
  } => {
    const sumLc = testLcs.reduce((a, b) => a + b, 0);
    // Individuální minimum X každého pracujícího + společný dětský odpočet X
    // ze součtu základů nad X pracujícího (ne-vratné: snižuje daň Y nejvýše k 0 Kč).
    const combinedHeadroom = testLcs.reduce(
      (sum, lc) => sum + Math.max(0, lc - xWorkerMonthly),
      0,
    );
    const taxY =
      Math.max(0, combinedHeadroom - hh.children * xChildMonthly) *
      config.yRate;

    let taxPen = 0;
    for (const elc of testLcs) {
      taxPen += calcWorkerPensionTaxMonthly(
        elc,
        xWorkerMonthly,
        macro.pensionTaxRate,
      );
    }

    const netNominal = sumLc - taxY - taxPen - healthTotal;
    return { taxY, taxPen, netNominal };
  };

  const cur = evalForLcs(earnerLcs);
  const diffNominal = cur.netNominal - todayNetMonthly;
  const diffReal = diffNominal - indirectTaxHit;
  const privateSaving =
    config.pensionTaxRate <= 0
      ? comparablePensionBaseGross * LAW_2026.privatePensionSavingRate
      : 0;
  const diffRealAfterSaving = diffReal - privateSaving;

  const totalDirectNet = cur.taxY + cur.taxPen + healthTotal;
  const newEffectiveDirectPct =
    lcMonthly > 0 ? (100 * totalDirectNet) / lcMonthly : 0;

  // Pravostranná lokální mezní sazba v bodě (+0,01 Kč ceny práce prvního živitele, analyticky shodná se s. r. o.)
  const delta = 0.01;
  const bumped = evalForLcs(earnerLcs.map((v, i) => (i === 0 ? v + delta : v)));
  const rawLocalMarginal =
    (1 - (bumped.netNominal - cur.netNominal) / delta) * 100;
  const localMarginalRatePct =
    Math.abs(rawLocalMarginal) < 1e-4 ? 0 : rawLocalMarginal;

  const singleEarnerX = xWorkerMonthly + hh.children * xChildMonthly;
  const combinedHeadroom = earnerLcs.reduce(
    (sum, lc) => sum + Math.max(0, lc - xWorkerMonthly),
    0,
  );
  const childrenXMonthly = hh.children * xChildMonthly;
  const taxYStep =
    nEarners === 1
      ? hh.children > 0
        ? `Daň Y (${fmtPct1(config.yRate * 100)}, X = ${fmtKc(xWorkerMonthly)} + ${hh.children}× ${fmtKc(xChildMonthly)} na ${fmtChildren(hh.children)} = ${fmtKc(singleEarnerX)}/měs.): max(0; ${fmtKc(lcMonthly)} − ${fmtKc(singleEarnerX)}) × ${fmtPct1(config.yRate * 100)} = ${fmtKc(cur.taxY)}/měs.`
        : `Daň Y (${fmtPct1(config.yRate * 100)} nad X = ${fmtKc(singleEarnerX)}/měs.): max(0; ${fmtKc(lcMonthly)} − ${fmtKc(singleEarnerX)}) × ${fmtPct1(config.yRate * 100)} = ${fmtKc(cur.taxY)}/měs.`
      : hh.children > 0
        ? `Daň Y (${fmtPct1(config.yRate * 100)}, individuální X ${fmtKc(xWorkerMonthly)}/měs. na pracujícího + rodinné X na děti ${fmtKc(childrenXMonthly)}/měs.): max(0; základ nad X ${fmtKc(combinedHeadroom)} − ${fmtKc(childrenXMonthly)}) × ${fmtPct1(config.yRate * 100)} = ${fmtKc(cur.taxY)}/měs.`
        : `Daň Y (${fmtPct1(config.yRate * 100)}, individuální X ${fmtKc(xWorkerMonthly)}/měs. na každého pracujícího): základ nad X ${fmtKc(combinedHeadroom)} × ${fmtPct1(config.yRate * 100)} = ${fmtKc(cur.taxY)}/měs.`;
  const pensionStep =
    config.pensionTaxRate <= 0
      ? `Důchodová daň (0 % – bez důchodové daně): 0 Kč/měs.`
      : nEarners === 1
        ? `Důchodová daň (${fmtPct1(macro.pensionTaxRate * 100)} nad X\u00A0pracujícího ${fmtKc(xWorkerMonthly)}/měs.): max(0; ${fmtKc(lcMonthly)} − ${fmtKc(xWorkerMonthly)}) × ${fmtPct1(macro.pensionTaxRate * 100)} = ${fmtKc(cur.taxPen)}/měs.`
        : `Důchodová daň (${fmtPct1(macro.pensionTaxRate * 100)} nad individuální X\u00A0pracujícího ${fmtKc(xWorkerMonthly)}/měs.): základ nad X ${fmtKc(combinedHeadroom)} × ${fmtPct1(macro.pensionTaxRate * 100)} = ${fmtKc(cur.taxPen)}/měs.`;

  const indirectStepPart =
    exciseSaving > 0
      ? `dopad nepřímých daní (koš DPH ${fmtPct1(vatShock * 100)}: ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/měs., spotřební daně na min. EU: +${fmtKc(exciseSaving)}/měs.)`
      : `dopad koše DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/měs.`;

  const steps: string[] = [
    todayDesc,
    taxYStep,
    pensionStep,
    `Zdravotnictví: ${nEarners}× ${fmtKc(config.healthAdultMonthly)} ${fmtAdults(nEarners)}${hh.children > 0 ? ` + ${hh.children}× ${fmtKc(childHealthEach)} ${fmtChildren(hh.children)}` : ""} = ${fmtKc(healthTotal)}/měs.`,
    `Čistě na účet: ${fmtKc(cur.netNominal)}/měs. (${diffNominal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffNominal))}/měs. oproti dnešku); ${indirectStepPart} → reálně ${diffReal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal))}/měs.`,
  ];
  if (privateSaving > 0) {
    steps.push(
      `Orientační vlastní spoření na stáří (10 % hrubé do stropu SP): −${fmtKc(privateSaving)}/měs. → reálně po spoření ${diffRealAfterSaving >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffRealAfterSaving))}/měs.`,
    );
  }

  return {
    id: hh.id,
    label: hh.label,
    shortNote: hh.shortNote,
    group: hh.group,
    children: hh.children,
    laborCostMonthly: lcMonthly,
    todayNetMonthly,
    todayTotalTaxMonthly,
    todayEffectivePct:
      lcMonthly > 0 ? (100 * todayTotalTaxMonthly) / lcMonthly : 0,
    newTaxYMonthly: cur.taxY,
    newPensionTaxMonthly: cur.taxPen,
    newHealthAdultMonthly: healthAdultTotal,
    newHealthChildMonthly: healthChildTotal,
    newHealthTotalMonthly: healthTotal,
    newNetNominalMonthly: cur.netNominal,
    vatShockPct: vatShock * 100,
    vatHitMonthly: vatHit,
    exciseShockPct: exciseShock * 100,
    exciseSavingMonthly: exciseSaving,
    indirectTaxShockPct: indirectTaxShock * 100,
    indirectTaxHitMonthly: indirectTaxHit,
    diffNominalMonthly: diffNominal,
    diffRealMonthly: diffReal,
    privateSavingMonthly: privateSaving,
    diffRealAfterSavingMonthly: diffRealAfterSaving,
    newEffectiveDirectPct,
    todayMarginalRatePct,
    localMarginalRatePct,
    isNonComparableSteadyStatePensioner: false,
    formulaSteps: steps,
  };
}

/** Převede vlastní zadání uživatele („Kolik to bude stát mě“) na profil a vyhodnotí ho. */
export function evaluateCustomProfile(
  input: CustomProfileInput,
  config: SevenNumberConfig,
  macro: MacroBudgetResult,
): HouseholdImpactResult {
  const safeAmount = Math.max(0, input.monthlyAmount);
  const safeSecond = Math.max(0, input.secondEarnerGrossMonthly);
  const children = Math.min(8, Math.max(0, Math.round(input.children)));
  const realExp = Math.min(0.85, Math.max(0, input.realExpenseRatio));

  let profile: HouseholdProfile;
  if (input.kind === "employee") {
    // 0 = 1 dospělý v domácnosti; > 0 = 2 pracující dospělí (včetně pevné platby zdravotnictví
    // za 2. dospělého a jeho individuálního nezdanitelného minima X).
    const list = safeSecond > 0 ? [safeAmount, safeSecond] : [safeAmount];
    profile = {
      id: "custom",
      label: "Váš vlastní profil · zaměstnanec",
      shortNote:
        safeSecond > 0
          ? `${fmtKc(safeAmount)} + ${fmtKc(safeSecond)} hrubého, ${children} ${fmtChildren(children)}`
          : `${fmtKc(safeAmount)} hrubého, ${children} ${fmtChildren(children)}`,
      group: "employee",
      grossMonthlyList: list,
      children,
    };
  } else if (input.kind === "osvc_pausal") {
    const annualRev = safeAmount * 12;
    const activityRate: OsvcLumpSumRate = input.statutoryExpenseRate ?? 0.6;
    const band = getOsvcPausalBand2026(annualRev, activityRate);
    if (band === null) {
      profile = {
        id: "custom",
        label: "Váš vlastní profil · OSVČ nad 2 mil. tržeb",
        shortNote: `tržby ${fmtKc(annualRev)}/rok (nad limitem paušální daně → ${Math.round(activityRate * 100)}% paušál)`,
        group: "osvc_expenses",
        annualRevenueOrProfit: annualRev,
        realExpenseRatio: realExp,
        expenseRegime: { kind: "lump_sum", rate: activityRate },
        children,
      };
    } else {
      profile = {
        id: "custom",
        label: `Váš vlastní profil · OSVČ paušální daň (${band}. pásmo)`,
        shortNote:
          annualRev <= 1_000_000
            ? `tržby ${fmtKc(annualRev)}/rok (1. pásmo bez omezení druhu činnosti · § 2a ZDP), reálné náklady ${Math.round(realExp * 100)} %`
            : `tržby ${fmtKc(annualRev)}/rok (${Math.round(activityRate * 100)}% činnost · § 2a ZDP), reálné náklady ${Math.round(realExp * 100)} %`,
        group: "osvc_pausal",
        annualRevenueOrProfit: annualRev,
        realExpenseRatio: realExp,
        pausalBand: band,
        pausalActivityRate: activityRate,
        children,
      };
    }
  } else if (input.kind === "osvc_expenses") {
    const annualRev = safeAmount * 12;
    const expenseRegime = toOsvcTaxExpenseRegime(input.statutoryExpenseRate);
    profile = {
      id: "custom",
      label: "Váš vlastní profil · OSVČ",
      shortNote: `tržby ${fmtKc(annualRev)}/rok, reálné náklady ${Math.round(realExp * 100)} %`,
      group: "osvc_expenses",
      annualRevenueOrProfit: annualRev,
      realExpenseRatio: realExp,
      expenseRegime,
      children,
    };
  } else if (input.kind === "sro_owner") {
    const annualProfit = safeAmount * 12;
    profile = {
      id: "custom",
      label: input.sroRetainInFirm
        ? "Váš vlastní profil · majitel s. r. o. (zisk ve firmě)"
        : "Váš vlastní profil · majitel s. r. o. (výplata)",
      shortNote: `zisk ${fmtKc(annualProfit)}/rok`,
      group: "sro_owner",
      annualRevenueOrProfit: annualProfit,
      sroRetainInFirm: input.sroRetainInFirm,
      sroAnnualInvestment: input.sroRetainInFirm
        ? Math.max(0, input.sroAnnualInvestment)
        : 0,
      children,
    };
  } else {
    profile = {
      id: "custom",
      label: "Váš vlastní profil · starobní důchodce",
      shortNote: `dnešní hrubý důchod ${fmtKc(safeAmount)}/měs.`,
      group: "pensioner",
      monthlyPension: safeAmount,
      children: 0,
    };
  }

  return evaluateHousehold(profile, config, macro);
}

/** Kompletní jednorázový výpočet makrobilance i všech 15 typických domácností. */
export function runTaxReformCalculator(
  config: SevenNumberConfig,
): FullCalculatorOutput {
  const macro = evaluateMacroBudget(config);
  const households = CANONICAL_HOUSEHOLDS.map((hh) =>
    evaluateHousehold(hh, config, macro),
  );
  return { config, macro, households };
}
