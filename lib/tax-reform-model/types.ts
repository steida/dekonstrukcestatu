// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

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

/** Spotřební daně ponechané na úrovni 2026 (176,5 mld.) vs. stažené na minimum EU (115 mld.). */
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

/** Zákonná sazba výdajového paušálu OSVČ dle § 7 odst. 7 / § 2a odst. 5 ZDP (40 % / 60 % / 80 %). */
export type OsvcLumpSumRate = 0.4 | 0.6 | 0.8;

/** Explicitní daňový režim výdajů OSVČ (nahrazuje porovnání desetinných čísel). */
export type OsvcTaxExpenseRegime =
  | { readonly kind: "actual" }
  | { readonly kind: "lump_sum"; readonly rate: OsvcLumpSumRate };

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
  /** Přímé platby domácností v Řádku 2 (zahrnuje i `oldAgePensionersDirectRow2Mld` jako horní odhad – v cílovém stavu celé zdravotnictví důchodců, při nízké důchodové dani doplatek). */
  directHouseholdRow2Mld: number;
  /** Zdravotnictví starobních důchodců hrazené z jejich důchodů v Řádku 3 (v cílovém stavu 0). */
  oldAgePensionersFromRow3Mld: number;
  /** Zdravotnictví starobních důchodců placené přímo v Řádku 2 z vlastních úspor: v cílovém stavu (0 % důchodové daně) celé (nemajetné kryje záchranná síť `steadyStateSeniorSafetyNetMld` v Řádku 1), při kladné důchodové dani jen doplatek tam, kde státní důchod nepokryje pevnou platbu (při výchozím nastavení zhruba t < 4,5 %; síť se zde do Řádku 1 nepřičítá), jinak 0 (horní odhad). */
  oldAgePensionersDirectRow2Mld: number;
  stateNonOldAgeFromRow1Mld: number;
  totalSystemFundingMld: number;
  todaySystemFundingMld: number;
  systemBalanceVsTodayMld: number;
  /** Změna neodečitatelné DPH na nákupy 7 ZP (léky/pomůcky z 12 % a vstupy/investice z 21 % na jednotnou `vatRate`). */
  vatPurchasesDeltaMld: number;
  /** Dnešní veřejný výběr 7 ZP (554,3 mld.) upravený o změnu DPH na nákupy zdravotnictví (`573,8 mld.` při 25% DPH). */
  todaySystemFundingVatAdjustedMld: number;
  /** Reálná bilance financování zdravotnictví proti DPH-upravené základně (`totalSystemFundingMld − todaySystemFundingVatAdjustedMld`). */
  systemBalanceVsTodayVatAdjustedMld: number;
}

export interface EuTaxQuotaCountry {
  readonly code: string;
  readonly name: string;
  readonly pct: number;
  readonly isCzechia?: true;
  readonly note?: string;
}

export interface MacroBudgetResult {
  // Řádek 1: Daně do rozpočtu
  /** Předdaňová základna bez DPH a spotřebních daní v roce 2026 (5 344 − 665,5 − 176,5 = 4 502 mld. Kč), invariantní vůči `vatRate` a `exciseMode`. */
  preIndirectFactorBaseConsMld: number;
  hrBaseBeforeXConsMld: number;
  hrBaseBeforeXHrMld: number;
  xDeductedMacroMld: number;
  nonRefundableChildXBufferMld: number;
  yRevenueConsMld: number;
  yRevenueHrMld: number;
  /** Změna čistého základu DPH vlivem poklesu spotřebních daní dle § 36 odst. 1 a odst. 3 písm. a) ZDPH (`0` při `current`, `−46,1 mld.` při `eu_min`). */
  vatExciseDeltaMld: number;
  /** Efektivní čistý základ DPH po zohlednění spotřebních daní (`3 549,3` při `current`, `3 503,2 mld.` při `eu_min`). */
  vatBaseEffectiveMld: number;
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
  /** Změna neodečitatelné DPH na nákupy veřejného sektoru S.13 mimo 7 ZP (stát + obce vč. ŘSD/SFDI; `+19,9 mld.` při 25% DPH, `−21,3 mld.` při 15% DPH). */
  row1VatPublicPurchasesMld: number;
  row1SteadySeniorSafetyNetMld: number;
  row1NeedTotalMld: number;
  row1BalanceConsMld: number;
  row1BalanceHrMld: number;
  row1BalanceMidMld: number;
  /** Společné reálné saldo Řádku 1 + Řádku 2 po započtení DPH veřejných nákupů i zdravotnictví (ruší kruhový tok DPH 7 ZP → stát). */
  combinedRow1Row2RealBalanceConsMld: number;
  combinedRow1Row2RealBalanceMidMld: number;
  combinedRow1Row2RealBalanceHrMld: number;

  // Řádek 2: Zdravotnictví
  healthcare: HealthcareSystemResult;

  // Řádek 3: Starobní důchody
  oldAgePensionsTotalMld: number;
  pensionTaxBaseMld: number;
  pensionTaxRate: number;
  sroNeutralWithholdingRate: number;
  pensionMonthlyGross: number;
  pensionerNetLivingMonthly: number;
  /** Měsíční nedoplatek na pevnou platbu zdravotnictví u důchodce (`0` při `pensionMonthlyGross >= healthAdult`, `healthAdult − pensionMonthlyGross` při `0 < pensionMonthlyGross < healthAdult`, `healthAdult` v cílovém stavu 0 %). */
  pensionerHealthShortfallMonthly: number;

  // Celkem konsolidovaně (řádek 1 + 2 + 3)
  totalConsolidatedConsMld: number;
  totalConsolidatedHrMld: number;
  totalConsolidatedMidMld: number;
  /** Výběr daní a odvodů od lidí a firem bez neodečitatelné DPH veřejných nákupů S.13 a 7 ZP (konzervativní / H&R / střed, mld. Kč). */
  privateTaxExtractionConsMld: number;
  privateTaxExtractionHrMld: number;
  privateTaxExtractionMidMld: number;
  /** Změna výběru od lidí a firem proti dnešku (bez DPH veřejných nákupů, mld. Kč). */
  privateTaxExtractionDeltaConsMld: number;
  privateTaxExtractionDeltaHrMld: number;
  privateTaxExtractionDeltaMidMld: number;
  /** Modelový ukazatel daňové zátěže: výběr od lidí a firem bez DPH veřejných nákupů v % pevného dnešního HDP (8 969 mld. Kč; nezaokrouhlené). */
  privateTaxToTodayGdpConsPct: number;
  privateTaxToTodayGdpHrPct: number;
  privateTaxToTodayGdpMidPct: number;
  /** Přibližná složená daňová kvóta v metodice Eurostat ESA 2010 (% HDP): (34,8 % × HDP 2026 + změna výběru v ESA 2010 vč. plateb státu za nepracující a plateb důchodců za zdravotnictví) / (HDP 2026 + změna výběru DPH a spotřebních daní). */
  taxToGdpEsaMidPct: number;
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
  /** Explicitní daňový režim výdajů pro `osvc_expenses` (skutečné výdaje vs. paušál 40/60/80 % se stropem 2 mil.). */
  expenseRegime?: OsvcTaxExpenseRegime;
  pausalBand?: 1 | 2 | 3;
  /** Hlavní činnost OSVČ v paušální dani (do 1 mil. Kč platí vždy 1. pásmo; nad 1 mil. rozhoduje podíl ≥ 75 % příjmů dle § 2a odst. 5 ZDP, 60% a 80% příjmy se sčítají). */
  pausalActivityRate?: OsvcLumpSumRate;
  monthlyPension?: number;
  sroRetainInFirm?: boolean;
  /** Roční investice firmy (Kč) do dlouhodobého majetku při ponechání zisku ve firmě (2. odpisová skupina: odpis za 5 let, nový stroj v 1. roce 30 % zrychleně, vs. 100% odpis hned). */
  sroAnnualInvestment?: number;
  children: number;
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
  /** U důchodce je `null`, když `isNonComparableSteadyStatePensioner === true` (nelze vyčíslit bez znalosti úspor). */
  newNetNominalMonthly: number | null;
  /** Cenový šok spotřebního koše z DPH v % (kladný = zdražení). */
  vatShockPct: number;
  /** Měsíční dopad samotné DPH v Kč (kladný = výdaj navíc; u nesrovnatelného důchodce `null`). */
  vatHitMonthly: number | null;
  /** Cenový dopad snížení spotřebních daní na minimum EU v % (`0` při `current`, záporný při `eu_min`). */
  exciseShockPct: number;
  /** Měsíční úspora domácnosti ze snížení spotřebních daní v Kč (kladná = úspora, `0` při `current`; u nesrovnatelného důchodce `null`). */
  exciseSavingMonthly: number | null;
  /** Celkový cenový šok nepřímých daní v % (`vatShockPct + exciseShockPct`). */
  indirectTaxShockPct: number;
  /** Čistý měsíční dopad nepřímých daní (DPH minus úspora ze spotřebních daní; kladný = výdaj navíc; u nesrovnatelného důchodce `null`). */
  indirectTaxHitMonthly: number | null;
  /** U důchodce je `null`, když `isNonComparableSteadyStatePensioner === true`. */
  diffNominalMonthly: number | null;
  /** Reálný rozdíl po započtení DPH i spotřebních daní (`diffNominalMonthly − indirectTaxHitMonthly`; u nesrovnatelného důchodce `null`). */
  diffRealMonthly: number | null;
  privateSavingMonthly: number;
  /** U důchodce je `null`, když `isNonComparableSteadyStatePensioner === true`. */
  diffRealAfterSavingMonthly: number | null;
  /** U důchodce je `null`, když `isNonComparableSteadyStatePensioner === true`. */
  newEffectiveDirectPct: number | null;
  /** Dnešní lokální mezní sazba (konečná diference +1 000 Kč hrubé mzdy / zisku v % z přírůstku ceny práce / zisku). */
  todayMarginalRatePct: number;
  localMarginalRatePct: number;
  /** `true` pro starobního důchodce, u něhož nelze srovnání s dneškem vyčíslit: v cílovém stavu bez průběžných důchodů (`pensionTaxRate === 0`), nebo když státní důchod nepokryje pevnou platbu za zdravotnictví (`healthAdultMonthly - pensionMonthlyGross > 0,5 Kč`). */
  isNonComparableSteadyStatePensioner: boolean;
  /** U s. r. o. při ponechání zisku ve firmě: měsíční rozdíl daně v 1. roce investice (30% zrychlený odpis dnes vs. 100% odpis hned). */
  sroYear1DiffMonthly?: number;
  /** U s. r. o. při ponechání zisku ve firmě: zadaná roční investice (Kč). */
  sroAnnualInvestment?: number;
  formulaSteps: readonly string[];
}

export interface CustomProfileInput {
  kind: HouseholdGroup;
  /** Měsíční hrubá mzda (zaměstnanec), měsíční tržby (OSVČ), měsíční zisk (s. r. o.) nebo měsíční důchod. */
  monthlyAmount: number;
  /** Volitelná hrubá měsíční mzda 2. živitele (jen u zaměstnance; 0 = 1 dospělý v domácnosti, > 0 = 2 pracující dospělí). */
  secondEarnerGrossMonthly: number;
  /** Reálné náklady OSVČ v % z tržeb (0..0,8). */
  realExpenseRatio: number;
  /**
   * Zákonný výdajový paušál OSVČ (`0.4 | 0.6 | 0.8`) nebo `null` pro skutečné výdaje.
   * - Pro `osvc_expenses`: `null` = skutečné výdaje (bez 2mil. stropu); číslo = paušál se stropem 2 mil. Kč (§ 7 odst. 7 ZDP), i kdyby se shodovalo s `realExpenseRatio`.
   * - Pro `osvc_pausal`: určuje hlavní činnost pro pásmo nad 1 mil. Kč dle § 2a odst. 5 ZDP (do 1 mil. platí vždy 1. pásmo; nad 1 mil. podíl ≥ 75 % příjmů, 60% a 80% příjmy se sčítají; `null` → výchozích 60 %).
   */
  statutoryExpenseRate: OsvcLumpSumRate | null;
  /** U s. r. o.: true = zisk zůstává ve firmě (reinvestice), false = výplata (mzda X + dividenda). */
  sroRetainInFirm: boolean;
  /** U s. r. o. při ponechání zisku ve firmě: roční investice do dlouhodobého majetku (Kč). */
  sroAnnualInvestment: number;
  children: number;
}

export interface PoliticianGuideScenario {
  readonly id: "levice" | "rodiny" | "pravice" | "vetsina" | "bez-duchodu";
  readonly expectBalanced: boolean;
  readonly config: SevenNumberConfig;
}

export interface FullCalculatorOutput {
  config: SevenNumberConfig;
  macro: MacroBudgetResult;
  households: readonly HouseholdImpactResult[];
}
