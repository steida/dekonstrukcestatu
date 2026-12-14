/**
 * Doménové typy a Evolu Type schémata pro interaktivní kalkulačku daní na dvě pohlednice (ČR 2026).
 *
 * Každý ze sedmi parametrů i ekonomických jednotek má vlastní Brand, takže TypeScript
 * už při překladu odmítne záměnu sazeb (např. DPH za Y), ročního X pracujícího za X dítěte
 * nebo měsíčních částek za miliardy Kč.
 */

import {
  FiniteNumber,
  NonNegativeFiniteNumber,
  NonNegativeInt,
  PositiveFiniteNumber,
  Ratio,
  between,
  brand,
  object,
  union,
} from "@evolu/common";

// ============================================================================
// 1. DOMÉNOVÉ JEDNOTKY (PRO KONSTANTY V data.ts A HRANICE FUNKCÍ V engine.ts)
// ============================================================================

/** Počet obyvatel / osob (nezáporné celé číslo). */
export const PersonsCount = brand("PersonsCount", NonNegativeInt);
export type PersonsCount = typeof PersonsCount.Output;

/** Makroekonomická částka v miliardách Kč. */
export const MldCzk = brand("MldCzk", FiniteNumber);
export type MldCzk = typeof MldCzk.Output;

/** Měsíční částka v Kč (nezáporná). */
export const CzkMonthly = brand("CzkMonthly", NonNegativeFiniteNumber);
export type CzkMonthly = typeof CzkMonthly.Output;

/** Roční částka v Kč (nezáporná). */
export type CzkYearly = typeof CzkYearly.Output;
export const CzkYearly = brand("CzkYearly", NonNegativeFiniteNumber);

/** Zákonná nebo makroekonomická sazba v rozmezí 0..1 (např. 0,15 = 15 %). */
export const StatutoryRate = brand("StatutoryRate", Ratio);
export type StatutoryRate = typeof StatutoryRate.Output;

/** Podíl složky spotřebního koše nebo režimu (0..1). */
export const ShareRatio = brand("ShareRatio", Ratio);
export type ShareRatio = typeof ShareRatio.Output;

/** Růstový koeficient (kladné konečné číslo, např. 1,052). */
export const GrowthMultiplier = brand("GrowthMultiplier", PositiveFiniteNumber);
export type GrowthMultiplier = typeof GrowthMultiplier.Output;

// ============================================================================
// 2. SEDM ČÍSEL DAŇOVÉHO SYSTÉMU A PŘEPÍNAČE (EVOLU BRANDED TYPES)
// ============================================================================

/** 1. Jednotná sazba daně Y pro práci, OSVČ i firmy (0..0,60). */
export const YRate = brand("YRate", between(0, 0.6)(Ratio));
export type YRate = typeof YRate.Output;

/** 2. Jednotná sazba DPH (v EU min. 0,15, max. 0,30). */
export const VatRate = brand("VatRate", between(0.15, 0.3)(Ratio));
export type VatRate = typeof VatRate.Output;

/** 3. Roční nezdanitelné minimum X na pracujícího (0..400 000 Kč/rok). */
export const XWorkerYearly = brand(
  "XWorkerYearly",
  between(0, 400_000)(NonNegativeInt),
);
export type XWorkerYearly = typeof XWorkerYearly.Output;

/** 4. Roční nezdanitelné minimum X na každé vyživované dítě (0..400 000 Kč/rok). */
export const XChildYearly = brand(
  "XChildYearly",
  between(0, 400_000)(NonNegativeInt),
);
export type XChildYearly = typeof XChildYearly.Output;

/** 5. Měsíční pevná cena zdravotnictví za dospělého (0..8 000 Kč/měs.). */
export const HealthAdultMonthly = brand(
  "HealthAdultMonthly",
  between(0, 8_000)(NonNegativeInt),
);
export type HealthAdultMonthly = typeof HealthAdultMonthly.Output;

/** 6. Poměr dětské sazby zdravotnictví vůči dospělému (0..1, např. 0,25). */
export const HealthChildWeight = brand("HealthChildWeight", Ratio);
export type HealthChildWeight = typeof HealthChildWeight.Output;

/** 7. Důchodová daň nad X pracujícího (0..0,35; při 0 % cílový stav bez průběžných důchodů). */
export const PensionTaxRate = brand("PensionTaxRate", between(0, 0.35)(Ratio));
export type PensionTaxRate = typeof PensionTaxRate.Output;

/** Spotřební daně ponechané na úrovni 2026 (180 mld.) vs. stažené na minimum EU (130 mld.). */
export const ExciseMode = union("current", "eu_min");
export type ExciseMode = typeof ExciseMode.Output;

export const BasketProfileKey = union(
  "pensioner",
  "low_income",
  "middle",
  "upper_middle",
  "top_earner",
);
export type BasketProfileKey = typeof BasketProfileKey.Output;

export const HouseholdGroup = union(
  "employee",
  "osvc_pausal",
  "osvc_expenses",
  "sro_owner",
  "pensioner",
);
export type HouseholdGroup = typeof HouseholdGroup.Output;

/** Sedm čísel daňového systému + klíčové přepínače metodiky a přechodu. */
export const SevenNumberConfig = object({
  yRate: YRate,
  vatRate: VatRate,
  xWorkerYearly: XWorkerYearly,
  xChildYearly: XChildYearly,
  healthAdultMonthly: HealthAdultMonthly,
  healthChildWeight: HealthChildWeight,
  pensionTaxRate: PensionTaxRate,
  exciseMode: ExciseMode,
});
export type SevenNumberConfig = typeof SevenNumberConfig.Output;

// ============================================================================
// 3. VÝSTUPNÍ STRUKTURY VÝPOČTU A PROFILY DOMÁCNOSTÍ
// ============================================================================

export interface CurrentTaxBreakdown {
  grossMonthly: number;
  laborCostMonthly: number;
  dpfoMonthly: number;
  spTotalMonthly: number;
  zpTotalMonthly: number;
  corporateAndDividendTaxMonthly: number;
  netMonthly: number;
  totalTaxAndLeviesMonthly: number;
  effectiveWedgePct: number;
}

export interface XExhaustionResult {
  naiveWorkerXMld: number;
  usedWorkerXMld: number;
  naiveChildXMld: number;
  usedChildXMld: number;
  usedTotalXMld: number;
  conservativeTotalXMld: number;
}

export interface HealthcareSystemResult {
  adultMonthlyCzk: number;
  childMonthlyCzk: number;
  activeAdultsMld: number;
  childrenDirectMld: number;
  directHouseholdRow2Mld: number;
  oldAgePensionersFromRow3Mld: number;
  stateNonOldAgeFromRow1Mld: number;
  totalSystemFundingMld: number;
  todaySystemFundingMld: number;
  systemBalanceVsTodayMld: number;
}

export interface MacroBudgetResult {
  // Řádek 1: Daně do rozpočtu
  hrBaseBeforeXConsMld: number;
  hrBaseBeforeXHrMld: number;
  xDeductedMacroMld: number;
  nonRefundableChildXBufferMld: number;
  yRevenueConsMld: number;
  yRevenueHrMld: number;
  vatRevenueMld: number;
  exciseMld: number;
  otherFeesMld: number;
  row1RevenueConsMld: number;
  row1RevenueHrMld: number;
  row1RevenueMidMld: number;

  // Výdajová strana Řádku 1
  row1CoreStateMld: number;
  row1SicknessSpzMld: number;
  row1DisabilitySurvivorMld: number;
  row1StateZpNonOldAgeMld: number;
  row1VatDisabilitySocialValorizationMld: number;
  row1SteadySeniorSafetyNetMld: number;
  row1NeedTotalMld: number;
  row1BalanceConsMld: number;
  row1BalanceHrMld: number;
  row1BalanceMidMld: number;

  // Řádek 2: Zdravotnictví
  healthcare: HealthcareSystemResult;

  // Řádek 3: Starobní důchody
  oldAgePensionsTotalMld: number;
  pensionTaxBaseMld: number;
  pensionTaxRate: number;
  sroNeutralWithholdingRate: number;
  pensionMonthlyGross: number;
  pensionerNetLivingMonthly: number;

  // Celkem konsolidovaně (řádek 1 + 2 + 3)
  totalConsolidatedConsMld: number;
  totalConsolidatedHrMld: number;
  totalConsolidatedMidMld: number;
  todayRow1Mld: number;
  todayRow2Mld: number;
  todayRow3Mld: number;
  todayConsolidatedMld: number;

  // Další klíčové agregáty
  xExhaustion: XExhaustionResult;
  combinedMarginalRateAboveXPct: number;
}

export interface HouseholdProfile {
  id: string;
  label: string;
  shortNote: string;
  group: HouseholdGroup;
  grossMonthlyList?: readonly number[];
  annualRevenueOrProfit?: number;
  realExpenseRatio?: number;
  statutoryExpenseRate?: number;
  pausalBand?: 1 | 2 | 3;
  monthlyPension?: number;
  sroRetainInFirm?: boolean;
  children: number;
  basketProfile: BasketProfileKey;
}

export interface HouseholdImpactResult {
  id: string;
  label: string;
  shortNote: string;
  group: HouseholdGroup;
  children: number;
  laborCostMonthly: number;
  todayNetMonthly: number;
  todayTotalTaxMonthly: number;
  todayEffectivePct: number;
  newTaxYMonthly: number;
  newPensionTaxMonthly: number;
  newHealthAdultMonthly: number;
  newHealthChildMonthly: number;
  newHealthTotalMonthly: number;
  newNetNominalMonthly: number;
  vatShockPct: number;
  vatHitMonthly: number;
  diffNominalMonthly: number;
  diffRealMonthly: number;
  privateSavingMonthly: number;
  diffRealAfterSavingMonthly: number;
  newEffectiveDirectPct: number;
  localMarginalRatePct: number;
  formulaSteps: readonly string[];
}

export interface CustomProfileInput {
  kind: HouseholdGroup;
  /** Měsíční hrubá mzda (zaměstnanec), měsíční tržby (OSVČ), měsíční zisk (s. r. o.) nebo měsíční důchod. */
  monthlyAmount: number;
  /** Volitelná hrubá měsíční mzda 2. živitele (jen u zaměstnance; 0 = jeden příjem). */
  secondEarnerGrossMonthly: number;
  /** Reálné náklady OSVČ v % z tržeb (0..0,8). */
  realExpenseRatio: number;
  /** Zákonný výdajový paušál OSVČ (0,4 / 0,6 / 0,8) nebo null pro skutečné výdaje. */
  statutoryExpenseRate: number | null;
  /** U s. r. o.: true = zisk zůstává ve firmě (reinvestice), false = výplata (mzda X + dividenda). */
  sroRetainInFirm: boolean;
  children: number;
}

export interface FullCalculatorOutput {
  config: SevenNumberConfig;
  macro: MacroBudgetResult;
  households: readonly HouseholdImpactResult[];
}
