/**
 * Výpočetní jádro kalkulačky daní na dvě pohlednice (ČR 2026).
 *
 * Přesně tenhle TypeScript kód běží v prohlížeči při každém posunutí posuvníků
 * a zároveň se beze změny zobrazuje v rozbalovací sekci „Jak se to počítá“.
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
} from "./data";
import type {
  BasketProfileKey,
  CurrentTaxBreakdown,
  CustomProfileInput,
  FullCalculatorOutput,
  HealthcareSystemResult,
  HouseholdImpactResult,
  HouseholdProfile,
  MacroBudgetResult,
  SevenNumberConfig,
  VatRate,
  XChildYearly,
  XExhaustionResult,
  XWorkerYearly,
} from "./types";

const fmtKc = (n: number): string =>
  `${Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")} Kč`;

const fmtPct1 = (v: number): string => `${v.toFixed(1).replace(".", ",")} %`;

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

/** Přesný výpočet zdanění zaměstnance v ČR 2026 z hrubé měsíční mzdy. */
export function calcTodayEmployeeMonthly(
  grossMonthly: number,
  children = 0,
  exemptFromMinZpBase = false,
): CurrentTaxBreakdown {
  const safeGross = Math.max(0, grossMonthly);
  const spBase = Math.min(safeGross, LAW_2026.spCapMonthly);
  const erSp = spBase * LAW_2026.erSpRate;
  const erZp = safeGross * LAW_2026.erZpRate;
  const laborCostMonthly = safeGross + erSp + erZp;

  const empSp = spBase * LAW_2026.empSpRate;
  const minZpTopUp =
    !exemptFromMinZpBase && safeGross > 0 && safeGross < LAW_2026.minWageMonthly
      ? (LAW_2026.minWageMonthly - safeGross) *
        (LAW_2026.empZpRate + LAW_2026.erZpRate)
      : 0;
  const empZp = safeGross * LAW_2026.empZpRate + minZpTopUp;

  const pitGross =
    Math.min(safeGross, LAW_2026.pit23ThresholdMonthly) * LAW_2026.pitLowRate +
    Math.max(0, safeGross - LAW_2026.pit23ThresholdMonthly) *
      LAW_2026.pitHighRate;

  const pitAfterTaxpayer = Math.max(0, pitGross - LAW_2026.taxpayerCreditMonthly);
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

/** Přesný výpočet OSVČ v paušální dani 2026 (1.–3. pásmo). */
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

/** Přesný výpočet OSVČ mimo paušální daň (výdajový paušál s limitem 2 mil. nebo skutečné výdaje). */
export function calcTodayOsvcStandardMonthly(
  annualRevenue: number,
  realExpenseRatio: number,
  statutoryExpenseRate: number,
  children = 0,
): CurrentTaxBreakdown {
  const safeRev = Math.max(0, annualRevenue);
  const realProfitMonthly = (safeRev * (1 - realExpenseRatio)) / 12;
  // Zákonný strop výdajových paušálů dle § 7 odst. 7 ZDP platí nad 2 mil. Kč tržeb
  // (při skutečných výdajích, kdy statutoryExpenseRate === realExpenseRatio, strop neplatí).
  const isLumpSum = Math.abs(statutoryExpenseRate - realExpenseRatio) > 1e-6;
  const statutoryExpensesYearly = isLumpSum
    ? Math.min(safeRev, 2_000_000) * statutoryExpenseRate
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
 * Přesný výpočet majitele s. r. o. v roce 2026:
 * - při výplatě dividendou: 21 % DPPO + 15 % srážková daň (= 32,85 %) + min. zdravotní odvod OBZP 3 024 Kč/m (§ 3b zák. č. 592/1992 Sb.),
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
  const obzpZp = profitMonthly > 0 ? LAW_2026.minZpMonthly : 0;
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

/** Cenový šok spotřebního koše při přechodu z dnešních sazeb DPH (12 % / 21 % / 0 %) na novou jednotnou sazbu. */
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

function getEmpiricalWorkerGrid(): readonly WorkerGridBin[] {
  if (cachedWorkerGrid !== null) return cachedWorkerGrid;

  const bins: WorkerGridBin[] = [];
  const gross2026Knots = WAGE_QUANTILES_2025.grossMonthlyCzk.map(
    (g) => g * LAW_2026.wageGrowth2025To2026,
  );
  const empWeight = DEMOGRAPHY_2026.employeesVsps / 200;

  for (let k = 0; k < 200; k++) {
    const p = (k + 0.5) / 200;
    const grossMonthly = interpLogLinear(p, WAGE_QUANTILES_2025.p, gross2026Knots);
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

    const pausalToday =
      annualRevenue <= 1_000_000
        ? calcTodayOsvcPausalMonthly(annualRevenue, assumedRealExpenseRatio, 1)
        : annualRevenue <= 1_500_000
          ? calcTodayOsvcPausalMonthly(annualRevenue, assumedRealExpenseRatio, 2)
          : annualRevenue <= 2_000_000
            ? calcTodayOsvcPausalMonthly(annualRevenue, assumedRealExpenseRatio, 3)
            : calcTodayOsvcStandardMonthly(
                annualRevenue,
                assumedRealExpenseRatio,
                0.6,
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
      0.6,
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
      assumedRealExpenseRatio,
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
        acc + Math.min(Math.max(0, b.annualIncomeP1), xWorkerYearly) * b.weightPersons,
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
  const sortedHr = [...headroom].sort((a, b) => a.hr - b.hr);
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
    (headroom.reduce((acc, x) => acc + Math.min(x.hr * 1.95, teNeed) * x.prob, 0) *
      teHouseholds) /
    1e9;

  const usedChildXMld = usedSpChildMld + usedOeChildMld + usedTeChildMld;

  return {
    naiveWorkerXMld,
    usedWorkerXMld,
    naiveChildXMld,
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
    : pensionMonthlyGross - config.healthAdultMonthly;

  // Neutrální vyrovnávací srážka na vyplácené zisky vlastních firem: d* = t / (1 − Y)
  const sroNeutralWithholdingRate =
    !isSteadyState && config.yRate < 0.99
      ? pensionTaxRate / (1 - config.yRate)
      : 0;

  // C) Řádek 2: Zdravotnictví (disjunktních 10,804 mil. obyvatel v českém zdravotnictví, 0 dvojích zápočtů)
  const childMonthlyCzk = config.healthAdultMonthly * config.healthChildWeight;
  const activeAdultsMld =
    (HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge *
      config.healthAdultMonthly *
      12) /
    1e9;
  const childrenDirectMld =
    (HEALTH_DISJOINT_GROUPS_2026.children0To17 * childMonthlyCzk * 12) / 1e9;
  const directHouseholdRow2Mld = activeAdultsMld + childrenDirectMld;
  const oldAgePensionersFromRow3Mld =
    (HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners *
      config.healthAdultMonthly *
      12) /
    1e9;
  const stateNonOldAgeFromRow1Mld =
    (HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge *
      config.healthAdultMonthly *
      12) /
    1e9;
  const totalSystemFundingMld =
    directHouseholdRow2Mld +
    oldAgePensionersFromRow3Mld +
    stateNonOldAgeFromRow1Mld;

  const healthcare: HealthcareSystemResult = {
    adultMonthlyCzk: config.healthAdultMonthly,
    childMonthlyCzk,
    activeAdultsMld,
    childrenDirectMld,
    directHouseholdRow2Mld,
    oldAgePensionersFromRow3Mld,
    stateNonOldAgeFromRow1Mld,
    totalSystemFundingMld,
    todaySystemFundingMld: MACRO_2026.zpPublicFundedTodayMld,
    systemBalanceVsTodayMld:
      totalSystemFundingMld - MACRO_2026.zpPublicFundedTodayMld,
  };

  // D) Řádek 1: Daně do obecného rozpočtu (Y, DPH, spotřební daně, ostatní poplatky)
  const vatRevenueMld = MACRO_2026.vatTaxableBaseNetMld * config.vatRate;
  const exciseMld =
    config.exciseMode === "eu_min"
      ? MACRO_2026.exciseEuMinMld
      : MACRO_2026.exciseCurrentMld;
  const otherFeesMld = MACRO_2026.otherFeesKeptMld;

  const hrBaseBeforeXConsMld = Math.max(
    0,
    MACRO_2026.conservativeBasePreIndirectMld - vatRevenueMld - exciseMld,
  );
  const hrBaseBeforeXHrMld =
    hrBaseBeforeXConsMld + MACRO_2026.exactHrBaseAddonMld;

  const xDeductedMacroMld = xExhaustion.conservativeTotalXMld;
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

  // E) Výdajová strana Řádku 1 (vč. valorizace invalidních/sociálních dávek na DPH)
  const pensionerVatShock = calcVatBasketShockPct("pensioner", config.vatRate);
  const row1VatDisabilitySocialValorizationMld =
    pensionerVatShock > 0
      ? (MACRO_2026.disabilityAndSurvivorPensionsMld +
          MACRO_2026.otherIndexedSocialBenefitsMld) *
        pensionerVatShock
      : 0;
  const row1SteadySeniorSafetyNetMld = isSteadyState
    ? MACRO_2026.steadyStateSeniorSafetyNetMld
    : 0;

  const row1NeedTotalMld =
    MACRO_2026.coreStateSpendingMld +
    MACRO_2026.sicknessAndSpzMld +
    MACRO_2026.disabilityAndSurvivorPensionsMld +
    stateNonOldAgeFromRow1Mld +
    row1VatDisabilitySocialValorizationMld +
    row1SteadySeniorSafetyNetMld;

  // F) Konsolidovaný součet (Řádek 1 + 2 + 3)
  const totalConsolidatedConsMld =
    row1RevenueConsMld + directHouseholdRow2Mld + oldAgePensionsTotalMld;
  const totalConsolidatedHrMld =
    row1RevenueHrMld + directHouseholdRow2Mld + oldAgePensionsTotalMld;
  const totalConsolidatedMidMld =
    (totalConsolidatedConsMld + totalConsolidatedHrMld) / 2;

  const combinedMarginalRateAboveXPct =
    (config.yRate + pensionTaxRate) * 100;

  return {
    hrBaseBeforeXConsMld,
    hrBaseBeforeXHrMld,
    xDeductedMacroMld,
    nonRefundableChildXBufferMld,
    yRevenueConsMld,
    yRevenueHrMld,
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
    row1SteadySeniorSafetyNetMld,
    row1NeedTotalMld,
    row1BalanceConsMld: row1RevenueConsMld - row1NeedTotalMld,
    row1BalanceHrMld: row1RevenueHrMld - row1NeedTotalMld,
    row1BalanceMidMld: row1RevenueMidMld - row1NeedTotalMld,

    healthcare,

    oldAgePensionsTotalMld,
    pensionTaxBaseMld,
    pensionTaxRate,
    sroNeutralWithholdingRate,
    pensionMonthlyGross,
    pensionerNetLivingMonthly,

    totalConsolidatedConsMld,
    totalConsolidatedHrMld,
    totalConsolidatedMidMld,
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

export function evaluateHousehold(
  hh: HouseholdProfile,
  config: SevenNumberConfig,
  macro: MacroBudgetResult,
): HouseholdImpactResult {
  const xWorkerMonthly = config.xWorkerYearly / 12;
  const xChildMonthly = config.xChildYearly / 12;
  const childHealthEach = config.healthAdultMonthly * config.healthChildWeight;
  const basket = VAT_BASKET_PROFILES[hh.basketProfile];
  const vatShock = calcVatBasketShockPct(hh.basketProfile, config.vatRate);

  // 1) Starobní důchodce
  if (hh.group === "pensioner") {
    const todayPension = hh.monthlyPension ?? LAW_2026.pensionAvgOldAgeMonthly;
    const isSteadyState = config.pensionTaxRate <= 0;
    const grossNew = isSteadyState ? 0 : macro.pensionMonthlyGross;
    const healthAdult = config.healthAdultMonthly;
    const newNetNominal = isSteadyState ? 0 : grossNew - healthAdult;
    const vatHit = todayPension * basket.consumeRatio * vatShock;
    const diffNominal = isSteadyState ? 0 : newNetNominal - todayPension;
    const diffReal = isSteadyState ? 0 : diffNominal - vatHit;

    const steps: string[] = [
      `Dnes (2026): čistý důchod ${fmtKc(todayPension)}/m (stát za důchodce posílá zdravotnickému systému jen 2 188 Kč bokem).`,
      isSteadyState
        ? `Cílový stav (důchodová daň 0 %): stát průběžný starobní důchod nevyplácí – senioři žijí z vlastních úspor při 0 % dani z výnosů, pro nouzi zůstává v rozpočtu záchranná síť 50 mld. Kč.`
        : `Dvě pohlednice (důchodová daň ${fmtPct1(config.pensionTaxRate * 100)} vybere ${fmtKc(grossNew)}/m na důchodce, důchody neplatí daň Y): ${fmtKc(grossNew)} − pevná cena zdravotnictví ${fmtKc(healthAdult)} = ${fmtKc(newNetNominal)}/m na život.`,
      isSteadyState
        ? `Pevnou cenu zdravotnictví (${fmtKc(healthAdult)}/m) si senioři v cílovém stavu hradí ze svých úspor, případně ji kryje záchranná síť.`
        : `Dopad DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/m → reálně ${diffReal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal))}/m.`,
    ];

    return {
      id: hh.id,
      label: hh.label,
      shortNote: hh.shortNote,
      group: hh.group,
      children: 0,
      laborCostMonthly: grossNew,
      todayNetMonthly: todayPension,
      todayTotalTaxMonthly: 0,
      todayEffectivePct: 0,
      newTaxYMonthly: 0,
      newPensionTaxMonthly: 0,
      newHealthAdultMonthly: healthAdult,
      newHealthChildMonthly: 0,
      newHealthTotalMonthly: healthAdult,
      newNetNominalMonthly: newNetNominal,
      vatShockPct: vatShock * 100,
      vatHitMonthly: vatHit,
      diffNominalMonthly: diffNominal,
      diffRealMonthly: diffReal,
      privateSavingMonthly: 0,
      diffRealAfterSavingMonthly: diffReal,
      newEffectiveDirectPct: grossNew > 0 ? (100 * healthAdult) / grossNew : 0,
      localMarginalRatePct: 0,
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
      // Ponechaný zisk ve firmě (reinvestice): platí čistě Y % na Pohlednici 2 (100% odpis investic)
      const taxY = profitMonthly * config.yRate;
      const newNetNominal = profitMonthly - taxY;
      const diffNominal = newNetNominal - today.netMonthly;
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
        newPensionTaxMonthly: 0,
        newHealthAdultMonthly: 0,
        newHealthChildMonthly: 0,
        newHealthTotalMonthly: 0,
        newNetNominalMonthly: newNetNominal,
        vatShockPct: 0,
        vatHitMonthly: 0,
        diffNominalMonthly: diffNominal,
        diffRealMonthly: diffNominal,
        privateSavingMonthly: 0,
        diffRealAfterSavingMonthly: diffNominal,
        newEffectiveDirectPct: config.yRate * 100,
        localMarginalRatePct: config.yRate * 100,
        formulaSteps: [
          `Dnes (2026): ponechaný zisk ve firmě ${fmtKc(profitMonthly)}/m − 21 % DPPO (${fmtKc(today.totalTaxAndLeviesMonthly)}) = ${fmtKc(today.netMonthly)}/m.`,
          `Dvě pohlednice (Pohlednice 2): ponechaný zisk − ${fmtPct1(config.yRate * 100)} daň Y (${fmtKc(taxY)}) = ${fmtKc(newNetNominal)}/m (investice odepisujete na 100 % hned).`,
          `Zisk ponechaný ve firmě neplatí důchodovou daň ani dividendovou srážku.`,
        ],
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
    const vatHit = today.netMonthly * basket.consumeRatio * vatShock;
    const diffNominal = newNetNominal - today.netMonthly;
    const diffReal = diffNominal - vatHit;
    const totalDirect = taxY + totalPensionTax + healthTotal;

    const steps: string[] = [
      `Dnes (2026): zisk ${fmtKc(profitMonthly)}/m → 21 % DPPO + 15 % dividenda (${fmtKc(today.corporateAndDividendTaxMonthly)}) + minimální zdravotní odvod (${fmtKc(today.zpTotalMonthly)}) → čistě ${fmtKc(today.netMonthly)}/m.`,
      `Dvě pohlednice: odměna do X (${fmtKc(ownerWageX)}/m, daň Y = 0 Kč) + zbytek zisku ${fmtKc(remainingProfit)}/m × ${fmtPct1(config.yRate * 100)} = daň Y ${fmtKc(taxY)}/m.`,
      config.pensionTaxRate <= 0
        ? `Důchodová daň: 0 Kč (cílový stav bez důchodové daně a bez dividendové srážky).`
        : `Důchodová daň a vyrovnávací srážka (${fmtPct1(macro.sroNeutralWithholdingRate * 100)} na vyplacenou dividendu): ${fmtKc(totalPensionTax)}/m → shodná mezní sazba jako u mzdy (${fmtPct1(macro.combinedMarginalRateAboveXPct)}).`,
      `Zdravotnictví: ${fmtKc(healthAdult)} dospělý${hh.children > 0 ? ` + ${hh.children}× ${fmtKc(childHealthEach)} děti` : ""} = ${fmtKc(healthTotal)}/m.`,
      `Dopad koše DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/m.`,
    ];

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
      diffNominalMonthly: diffNominal,
      diffRealMonthly: diffReal,
      privateSavingMonthly: 0,
      diffRealAfterSavingMonthly: diffReal,
      newEffectiveDirectPct:
        profitMonthly > 0 ? (100 * totalDirect) / profitMonthly : 0,
      localMarginalRatePct:
        profitMonthly > totalXMonthly
          ? macro.combinedMarginalRateAboveXPct
          : profitMonthly > xWorkerMonthly && config.pensionTaxRate > 0
            ? macro.pensionTaxRate * 100
            : 0,
      formulaSteps: steps,
    };
  }

  // 3) Zaměstnanci (1 nebo 2 živitelé) a OSVČ
  let lcMonthly = 0;
  let todayNetMonthly = 0;
  let todayTotalTaxMonthly = 0;
  let comparablePensionBaseGross = 0;
  let earnerLcs: number[] = [];
  let todayDesc = "";

  if (hh.group === "employee") {
    const list = hh.grossMonthlyList ?? [LAW_2026.avgWageMonthly];
    const calcs = list.map((g, i) =>
      calcTodayEmployeeMonthly(g, i === 0 ? hh.children : 0, false),
    );
    lcMonthly = calcs.reduce((acc, c) => acc + c.laborCostMonthly, 0);
    todayNetMonthly = calcs.reduce((acc, c) => acc + c.netMonthly, 0);
    todayTotalTaxMonthly = calcs.reduce(
      (acc, c) => acc + c.totalTaxAndLeviesMonthly,
      0,
    );
    comparablePensionBaseGross = list.reduce(
      (acc, g) => acc + Math.min(g, LAW_2026.spCapMonthly),
      0,
    );
    earnerLcs = calcs.map((c) => c.laborCostMonthly);
    const grossDesc = list.map((g) => fmtKc(g)).join(" + ");
    todayDesc = `Dnes (2026): hrubá ${grossDesc} → cena práce ${fmtKc(lcMonthly)}/m, státu celkem ${fmtKc(todayTotalTaxMonthly)} (${fmtPct1(lcMonthly > 0 ? (100 * todayTotalTaxMonthly) / lcMonthly : 0)}), čistě ${fmtKc(todayNetMonthly)}/m.`;
  } else if (hh.group === "osvc_pausal") {
    const rev = hh.annualRevenueOrProfit ?? 900_000;
    const realExp = hh.realExpenseRatio ?? 0.2;
    const band = hh.pausalBand ?? 1;
    const o = calcTodayOsvcPausalMonthly(rev, realExp, band);
    lcMonthly = o.laborCostMonthly;
    todayNetMonthly = o.netMonthly;
    todayTotalTaxMonthly = o.totalTaxAndLeviesMonthly;
    comparablePensionBaseGross = Math.min(o.grossMonthly, LAW_2026.spCapMonthly);
    earnerLcs = [lcMonthly];
    todayDesc = `Dnes (2026): paušální daň ${band}. pásmo (tržby ${fmtKc(rev)}/rok, reálný zisk ${fmtKc(lcMonthly)}/m) → státu ${fmtKc(todayTotalTaxMonthly)}, čistě ${fmtKc(todayNetMonthly)}/m.`;
  } else {
    const rev = hh.annualRevenueOrProfit ?? 1_200_000;
    const realExp = hh.realExpenseRatio ?? 0.25;
    const statExp = hh.statutoryExpenseRate ?? 0.6;
    const o = calcTodayOsvcStandardMonthly(rev, realExp, statExp, hh.children);
    lcMonthly = o.laborCostMonthly;
    todayNetMonthly = o.netMonthly;
    todayTotalTaxMonthly = o.totalTaxAndLeviesMonthly;
    comparablePensionBaseGross = Math.min(o.grossMonthly, LAW_2026.spCapMonthly);
    earnerLcs = [lcMonthly];
    const modeLabel =
      Math.abs(statExp - realExp) < 1e-6
        ? "skutečné výdaje"
        : `${Math.round(statExp * 100)}% výdajový paušál`;
    todayDesc = `Dnes (2026): OSVČ (${modeLabel}, reálný zisk ${fmtKc(lcMonthly)}/m) → DPFO + SP + ZP celkem ${fmtKc(todayTotalTaxMonthly)}, čistě ${fmtKc(todayNetMonthly)}/m.`;
  }

  const nEarners = earnerLcs.length;
  const healthAdultTotal = nEarners * config.healthAdultMonthly;
  const healthChildTotal = hh.children * childHealthEach;
  const healthTotal = healthAdultTotal + healthChildTotal;
  const vatHit = todayNetMonthly * basket.consumeRatio * vatShock;

  const evalForLcs = (
    testLcs: readonly number[],
  ): {
    taxY: number;
    taxPen: number;
    netNominal: number;
  } => {
    const sumLc = testLcs.reduce((a, b) => a + b, 0);
    // Společné minimum X domácnosti (ne-vratné: snižuje daň Y nejvýše k 0 Kč, bez negativní daně)
    const householdX = nEarners * xWorkerMonthly + hh.children * xChildMonthly;
    const taxY = Math.max(0, sumLc - householdX) * config.yRate;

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
  const diffReal = diffNominal - vatHit;
  const privateSaving =
    config.pensionTaxRate <= 0
      ? comparablePensionBaseGross * LAW_2026.privatePensionSavingRate
      : 0;
  const diffRealAfterSaving = diffReal - privateSaving;

  const totalDirectNet = cur.taxY + cur.taxPen + healthTotal;
  const newEffectiveDirectPct =
    lcMonthly > 0 ? (100 * totalDirectNet) / lcMonthly : 0;

  // Lokální mezní sazba (+1 000 Kč ceny práce prvního živitele)
  const delta = 1_000;
  const bumped = evalForLcs(
    earnerLcs.map((v, i) => (i === 0 ? v + delta : v)),
  );
  const localMarginalRatePct =
    (1 - (bumped.netNominal - cur.netNominal) / delta) * 100;

  const householdX = nEarners * xWorkerMonthly + hh.children * xChildMonthly;
  const pensionModeLabel =
    config.pensionTaxRate <= 0
      ? "0 % (bez důchodové daně)"
      : `${fmtPct1(macro.pensionTaxRate * 100)} nad X pracujícího`;

  const steps: string[] = [
    todayDesc,
    `Daň Y (${fmtPct1(config.yRate * 100)} nad společné X = ${fmtKc(householdX)}/m): max(0; ${fmtKc(lcMonthly)} − ${fmtKc(householdX)}) × ${fmtPct1(config.yRate * 100)} = ${fmtKc(cur.taxY)}/m.`,
    `Důchodová daň (${pensionModeLabel}): ${fmtKc(cur.taxPen)}/m.`,
    `Zdravotnictví: ${nEarners}× ${fmtKc(config.healthAdultMonthly)} dospělí${hh.children > 0 ? ` + ${hh.children}× ${fmtKc(childHealthEach)} děti` : ""} = ${fmtKc(healthTotal)}/m.`,
    `Čistě na účet: ${fmtKc(cur.netNominal)}/m (${diffNominal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffNominal))}/m oproti dnešku); dopad koše DPH (${fmtPct1(vatShock * 100)} z dnešní čisté spotřeby): ${vatHit >= 0 ? "−" : "+"}${fmtKc(Math.abs(vatHit))}/m → reálně ${diffReal >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffReal))}/m.`,
  ];
  if (privateSaving > 0) {
    steps.push(
      `Orientační vlastní spoření na stáří (10 % hrubé do stropu SP): −${fmtKc(privateSaving)}/m → reálně po spoření ${diffRealAfterSaving >= 0 ? "+" : "−"}${fmtKc(Math.abs(diffRealAfterSaving))}/m.`,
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
    diffNominalMonthly: diffNominal,
    diffRealMonthly: diffReal,
    privateSavingMonthly: privateSaving,
    diffRealAfterSavingMonthly: diffRealAfterSaving,
    newEffectiveDirectPct,
    localMarginalRatePct,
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

  const inferBasket = (
    totalMonthlyApprox: number,
    adults: number,
  ): BasketProfileKey => {
    if (input.kind === "pensioner") return "pensioner";
    // Modifikovaná škála OECD (1 + 0,5 × další dospělý + 0,3 × dítě),
    // aby ruční profil seděl na korunu s předvolenými domácnostmi.
    const eqUnits = 1 + 0.5 * Math.max(0, adults - 1) + 0.3 * children;
    const eqMonthly = totalMonthlyApprox / eqUnits;
    if (eqMonthly < 32_000) return "low_income";
    if (eqMonthly < 58_000) return "middle";
    if (eqMonthly < 250_000) return "upper_middle";
    return "top_earner";
  };

  let profile: HouseholdProfile;
  if (input.kind === "employee") {
    const list = safeSecond > 0 ? [safeAmount, safeSecond] : [safeAmount];
    profile = {
      id: "custom",
      label: "Váš vlastní profil · zaměstnanec",
      shortNote:
        safeSecond > 0
          ? `${fmtKc(safeAmount)} + ${fmtKc(safeSecond)} hrubého, ${children} dětí`
          : `${fmtKc(safeAmount)} hrubého, ${children} dětí`,
      group: "employee",
      grossMonthlyList: list,
      children,
      basketProfile: inferBasket(safeAmount + safeSecond, list.length),
    };
  } else if (input.kind === "osvc_pausal") {
    const annualRev = safeAmount * 12;
    if (annualRev > 2_000_000) {
      profile = {
        id: "custom",
        label: "Váš vlastní profil · OSVČ nad 2 mil. tržeb",
        shortNote: `tržby ${fmtKc(annualRev)}/rok (nad limitem paušální daně → 60% paušál)`,
        group: "osvc_expenses",
        annualRevenueOrProfit: annualRev,
        realExpenseRatio: realExp,
        statutoryExpenseRate: 0.6,
        children,
        basketProfile: inferBasket(safeAmount * (1 - realExp), 1),
      };
    } else {
      const band: 1 | 2 | 3 =
        annualRev <= 1_000_000 ? 1 : annualRev <= 1_500_000 ? 2 : 3;
      profile = {
        id: "custom",
        label: `Váš vlastní profil · OSVČ paušální daň (${band}. pásmo)`,
        shortNote: `tržby ${fmtKc(annualRev)}/rok, reálné náklady ${Math.round(realExp * 100)} %`,
        group: "osvc_pausal",
        annualRevenueOrProfit: annualRev,
        realExpenseRatio: realExp,
        pausalBand: band,
        children,
        basketProfile: inferBasket(safeAmount * (1 - realExp), 1),
      };
    }
  } else if (input.kind === "osvc_expenses") {
    const annualRev = safeAmount * 12;
    const statRate =
      input.statutoryExpenseRate === null ? realExp : input.statutoryExpenseRate;
    profile = {
      id: "custom",
      label: "Váš vlastní profil · OSVČ",
      shortNote: `tržby ${fmtKc(annualRev)}/rok, reálné náklady ${Math.round(realExp * 100)} %`,
      group: "osvc_expenses",
      annualRevenueOrProfit: annualRev,
      realExpenseRatio: realExp,
      statutoryExpenseRate: statRate,
      children,
      basketProfile: inferBasket(safeAmount * (1 - realExp), 1),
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
      children,
      basketProfile: inferBasket(safeAmount, 1),
    };
  } else {
    profile = {
      id: "custom",
      label: "Váš vlastní profil · starobní důchodce",
      shortNote: `dnešní důchod ${fmtKc(safeAmount)}/m`,
      group: "pensioner",
      monthlyPension: safeAmount,
      children: 0,
      basketProfile: "pensioner",
    };
  }

  return evaluateHousehold(profile, config, macro);
}

/** Kompletní jednorázový výpočet makrobilance i všech 14 typických domácností. */
export function runTaxReformCalculator(
  config: SevenNumberConfig,
): FullCalculatorOutput {
  const macro = evaluateMacroBudget(config);
  const households = CANONICAL_HOUSEHOLDS.map((hh) =>
    evaluateHousehold(hh, config, macro),
  );
  return { config, macro, households };
}
