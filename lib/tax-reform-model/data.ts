/**
 * Ověřená makroekonomická, demografická a zákonná data České republiky pro rok 2026.
 *
 * Zdroje:
 * - MF ČR: Státní rozpočet 2026 v kostce, Fiskální výhled 2026, hotovostní GFS
 * - ČSÚ: Národní účty, Struktura mezd zaměstnanců 2025 (ISPV), VŠPS 2025
 * - ČSSZ: Statistika důchodů (civilní ČSSZ + odhad silových resortů)
 * - MZ ČR / VZP: Hospodaření sedmi zdravotních pojišťoven 2026
 * - e-Sbírka: zák. č. 586/1992 Sb., 589/1992 Sb., 592/1992 Sb., NV č. 365/2025 Sb.
 */

import {
  CzkMonthly,
  CzkYearly,
  GrowthMultiplier,
  HealthAdultMonthly,
  HealthChildWeight,
  MldCzk,
  PensionTaxRate,
  PersonsCount,
  SevenNumberConfig,
  ShareRatio,
  StatutoryRate,
  VatRate,
  XChildYearly,
  XWorkerYearly,
  YRate,
  type BasketProfileKey,
  type HouseholdProfile,
} from "./types";

const persons = (n: number): PersonsCount => PersonsCount.orThrow(n);
const mld = (n: number): MldCzk => MldCzk.orThrow(n);
const czkM = (n: number): CzkMonthly => CzkMonthly.orThrow(n);
const czkY = (n: number): CzkYearly => CzkYearly.orThrow(n);
const rate = (n: number): StatutoryRate => StatutoryRate.orThrow(n);
const share = (n: number): ShareRatio => ShareRatio.orThrow(n);
const mult = (n: number): GrowthMultiplier => GrowthMultiplier.orThrow(n);

export const DEMOGRAPHY_2026 = {
  /** Celkový počet obyvatel ČR (ČSÚ). */
  populationTotal: persons(10_903_655),
  /** Přeshraniční pendleři pracující v DE/AT (v systému jiného státu dle nařízení EU 883/2004). */
  crossBorderPendlers: persons(100_000),
  /** Tuzemská populace v českém veřejném zdravotnictví (10 903 655 − 100 000). */
  domesticInsuredPop: persons(10_803_655),
  /** Děti 0–17 let (ČSÚ). */
  children0To17: persons(2_016_655),
  /** Vyživované / nezaopatřené děti pro daňové minimum X (vč. studentů 18–26 v domácnosti). */
  dependentChildrenForTaxX: persons(2_050_000),
  /** Starobní důchodci celkem (ČSSZ ~2,346 mil. + ~50 tis. silové resorty). */
  oldAgePensionersTotal: persons(2_396_000),
  /** Příjemci všech důchodů celkem (starobní + invalidní + pozůstalostní sólo). */
  pensionersTotal: persons(2_830_000),
  /** Nepracující studenti 18–26 let. */
  nonWorkingStudents: persons(470_000),
  /** Ostatní nepracující dospělí (rodičovská ~221 tis., nezaměstnaní ~240 tis., ostatní OBZP ~93 tis. – dnes si část platí minimální odvod sama, zde konzervativně zahrnuti pod stát). */
  otherNonWorkingAdults: persons(554_000),
  /** Pracující celkem podle VŠPS ČSÚ (4,417 mil. zaměstnanců + 836 tis. OSVČ). */
  workersVsps: persons(5_253_000),
  employeesVsps: persons(4_417_000),
  osvcVsps: persons(836_000),
  /** Osoby, za které dnes stát platí zdravotní odvod (MZ ČR / VZP 2026). */
  stateInsuredZp: persons(6_030_000),
} as const;

/** Disjunktní rozpad 10,804 mil. obyvatel v českém zdravotnictví (součet = přesně 10 803 655, nulový dvojí zápočet). */
export const HEALTH_DISJOINT_GROUPS_2026 = {
  children0To17: DEMOGRAPHY_2026.children0To17, // 2 016 655
  oldAgePensioners: DEMOGRAPHY_2026.oldAgePensionersTotal, // 2 396 000
  /** Invalidní a sólo pozůstalostní důchodci (2 830 000 − 2 396 000 = 434 000). */
  disabilityAndSurvivorPensioners: persons(
    DEMOGRAPHY_2026.pensionersTotal - DEMOGRAPHY_2026.oldAgePensionersTotal,
  ),
  /** Dospělí placení státem mimo starobní důchodce: studenti (470 tis.) + ostatní nepracující (554 tis.) + invalidní/pozůstalostní (434 tis.) = 1 458 000. */
  stateAdultsNonOldAge: persons(
    DEMOGRAPHY_2026.nonWorkingStudents +
      DEMOGRAPHY_2026.otherNonWorkingAdults +
      (DEMOGRAPHY_2026.pensionersTotal - DEMOGRAPHY_2026.oldAgePensionersTotal),
  ),
  /** Aktivní pracující dospělí mimo starobní důchodce (10 803 655 − děti − starobní − státní dospělí = 4 933 000). */
  activeAdultsNonOldAge: persons(
    DEMOGRAPHY_2026.domesticInsuredPop -
      DEMOGRAPHY_2026.children0To17 -
      DEMOGRAPHY_2026.oldAgePensionersTotal -
      (DEMOGRAPHY_2026.nonWorkingStudents +
        DEMOGRAPHY_2026.otherNonWorkingAdults +
        (DEMOGRAPHY_2026.pensionersTotal -
          DEMOGRAPHY_2026.oldAgePensionersTotal)),
  ),
} as const;

export const MACRO_2026 = {
  /** Spotřeba domácností a NISD (C, mld. Kč). */
  consumptionHouseholdsMld: mld(4_268.0),
  /** Spotřeba vládních institucí (G, mld. Kč). */
  consumptionGovernmentMld: mld(1_816.0),
  /** Konzervativní odpočet nepeněžního imputovaného nájemného vlastníků (mld. Kč). */
  imputedRentConservativeMld: mld(690.0),
  /** Konzervativní hrubá základna před odečtem DPH a spotřebních daní (C + G − imput. nájem = 5 394 mld.). */
  conservativeBasePreIndirectMld: mld(4_268.0 + 1_816.0 - 690.0),
  /** Přesné vymezení základny Hall–Rabushka (+360 mld. nová vlastnická obydlí + 110 mld. čisté vládní investice). */
  exactHrBaseAddonMld: mld(470.0),

  /** Hotovostní příjmy z daní a povinných odvodů 2026 (GFS, mld. Kč). */
  revenuesCash: {
    vatMld: mld(660.0),
    citMld: mld(355.0),
    pitMld: mld(320.0),
    exciseMld: mld(180.0),
    otherTaxesMld: mld(105.0),
    socialCsszMld: mld(855.0),
    healthPayersMld: mld(390.0),
  },
  /** Celkový hotovostní výběr daní a povinných odvodů 2026 (mld. Kč). */
  totalCashGfsMld: mld(2_865.0),
  /** Dnešní řádek 1: daně a odvody do obecného rozpočtu mimo starobní důchody a ZP od plátců (2 865 − 390 − 621 = 1 854 mld.). */
  todayRow1BudgetMld: mld(1_854.0),
  /** Dnešní řádek 2: zdravotní odvody přímo od aktivních plátců (bez 158,3 mld. od státu). */
  todayRow2HealthDirectMld: mld(390.0),
  /** Dnešní řádek 3: výdaje na starobní důchody 2026 (ČSSZ + silové resorty). */
  todayRow3OldAgePensionsMld: mld(621.0),

  /** Výdajové bloky kryté dnešním řádkem 1 (součet přesně 1 854,0 mld. Kč). */
  coreStateSpendingMld: mld(1_495.5),
  sicknessAndSpzMld: mld(81.2),
  disabilityAndSurvivorPensionsMld: mld(119.0),
  zpStateTransferTodayMld: mld(158.3),
  /** Celkové veřejné financování 7 ZP dnes (390,0 aktivní plátci + 158,3 stát = 548,3 mld.). */
  zpPublicFundedTodayMld: mld(548.3),
  /** Dnešní měsíční platba státu za 1 osobu hrazenou státem ve zdravotnictví (Kč/měs.). */
  zpStatePaymentTodayMonthlyCzk: czkM(2_188),

  /** Základna DPH bez daně (660 / 0,1875 = 3 520 mld. Kč). */
  vatTaxableBaseNetMld: mld(3_520.0),

  /** Spotřební daně: dnešní 2026 vs. unijní minimum EU. */
  exciseCurrentMld: mld(180.0),
  exciseEuMinMld: mld(130.0),
  /** Ostatní poplatky a daně ponechané po zrušení daně z nemovitostí (~24 mld.) a drobných národních daní (zůstávají např. cla, hazard a unijní silniční daň nad 12 t ~1,2 mld.). */
  otherFeesKeptMld: mld(75.0),

  /** Široká domácí základna mezd a reálných zisků OSVČ pro důchodovou daň (D.1 4 029 − 80 + OSVČ 535,6 = 4 484,6 mld.). */
  pensionTaxBaseBroadMld: mld(4_484.6),
  /** Ostatní sociální dávky indexované na zdražení spotřebního koše DPH (příspěvek na péči, nouze apod.). */
  otherIndexedSocialBenefitsMld: mld(80.0),
  /** Záchranná síť pro seniory v cílovém stavu po doběhu průběžných důchodů (mld. Kč). */
  steadyStateSeniorSafetyNetMld: mld(50.0),
} as const;

export const LAW_2026 = {
  minWageMonthly: czkM(22_400),
  avgWageMonthly: czkM(48_967),
  medianWage2025Monthly: czkM(44_337),
  wageGrowth2025To2026: mult(1.052),
  /** Práh 23% pásma DPFO (36× průměrná mzda ročně = 146 901 Kč/měs.). */
  pit23ThresholdMonthly: czkM(146_901),
  /** Maximální vyměřovací základ sociálních odvodů (48× průměrná mzda ročně = 195 868 Kč/měs.). */
  spCapMonthly: czkM(195_868),
  pitLowRate: rate(0.15),
  pitHighRate: rate(0.23),
  taxpayerCreditMonthly: czkM(2_570),
  childCreditsYearly: [czkY(15_204), czkY(22_320), czkY(27_840)] as readonly [
    CzkYearly,
    CzkYearly,
    CzkYearly,
  ],
  empSpRate: rate(0.071),
  empZpRate: rate(0.045),
  erSpRate: rate(0.248),
  erZpRate: rate(0.09),
  citRate: rate(0.21),
  dividendWhtRate: rate(0.15),
  /** Minimální měsíční zdravotní odvod (OBZP / min. mzda: 13,5 % × 22 400 = 3 024 Kč). */
  minZpMonthly: czkM(22_400 * 0.135),
  osvcPausalBands: {
    1: {
      dpfo: czkM(100),
      sp: czkM(5_756),
      zp: czkM(3_306),
      total: czkM(9_162),
    },
    2: {
      dpfo: czkM(4_963),
      sp: czkM(8_191),
      zp: czkM(3_591),
      total: czkM(16_745),
    },
    3: {
      dpfo: czkM(9_320),
      sp: czkM(12_527),
      zp: czkM(5_292),
      total: czkM(27_139),
    },
  },
  osvcSpBaseShare: share(0.55),
  osvcSpRate: rate(0.292),
  osvcMinSpMonthly: czkM(5_005),
  osvcZpBaseShare: share(0.5),
  osvcZpRate: rate(0.135),
  osvcMinZpMonthly: czkM(3_306),
  pensionAvgOldAgeMonthly: czkM(21_803),
  /** Referenční vlastní spoření na stáří v cílovém stavu (10 % hrubé mzdy do stropu SP). */
  privatePensionSavingRate: rate(0.1),
} as const;

/** Empirické kvantily hrubé měsíční mzdy zaměstnanců dle ČSÚ ISPV 2025 (P5–P95 oficiální, kraje kalibrovány na D.1). */
export const WAGE_QUANTILES_2025 = {
  p: [
    0.0, 0.03, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.99, 1.0,
  ] as readonly number[],
  grossMonthlyCzk: [
    9_500, 16_500, 22_830, 25_813, 33_759, 44_337, 58_901, 82_422, 106_118,
    215_000, 480_000,
  ] as readonly number[],
};

/** Kvantily ročního reálného čistého zisku OSVČ před odvody (kalibrováno na 836 tis. aktivních OSVČ). */
export const OSVC_PROFIT_QUANTILES_2026 = {
  p: [0.0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 1.0] as readonly number[],
  annualRealProfitCzk: [
    140_000, 240_000, 340_000, 490_000, 740_000, 1_150_000, 1_650_000,
    3_200_000,
  ] as readonly number[],
  regimeMix: {
    pausalShare: 0.16,
    expenseLumpSumShare: 0.54,
    actualExpensesShare: 0.3,
  },
};

/** Profily spotřebního koše domácností (podíl výdajů v 12% DPH, 21% DPH a osvobozených položkách + sklon ke spotřebě). */
export const VAT_BASKET_PROFILES: Record<
  BasketProfileKey,
  {
    share12: ShareRatio;
    share21: ShareRatio;
    shareExempt: ShareRatio;
    consumeRatio: ShareRatio;
  }
> = {
  pensioner: {
    share12: share(0.35),
    share21: share(0.43),
    shareExempt: share(0.22),
    consumeRatio: share(0.96),
  },
  low_income: {
    share12: share(0.32),
    share21: share(0.44),
    shareExempt: share(0.24),
    consumeRatio: share(0.98),
  },
  middle: {
    share12: share(0.27),
    share21: share(0.52),
    shareExempt: share(0.21),
    consumeRatio: share(0.88),
  },
  upper_middle: {
    share12: share(0.2),
    share21: share(0.62),
    shareExempt: share(0.18),
    consumeRatio: share(0.72),
  },
  top_earner: {
    share12: share(0.12),
    share21: share(0.73),
    shareExempt: share(0.15),
    consumeRatio: share(0.4),
  },
};

/** Kanonický panel 14 typických českých případů (od minimální mzdy přes rodiny a OSVČ po ředitele, s. r. o. a důchodce). */
export const CANONICAL_HOUSEHOLDS: readonly HouseholdProfile[] = [
  {
    id: "min_wage",
    label: "Skladník · minimální mzda",
    shortNote: "22 400 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [22_400],
    children: 0,
    basketProfile: "low_income",
  },
  {
    id: "part_time_12k",
    label: "Poloviční úvazek",
    shortNote: "12 000 Kč hrubého, bez dětí (dnes doplatek zdravotního do minima)",
    group: "employee",
    grossMonthlyList: [12_000],
    children: 0,
    basketProfile: "low_income",
  },
  {
    id: "single_parent_2kids",
    label: "Samoživitelka / Samoživitel",
    shortNote: "35 000 Kč hrubého, 2 děti",
    group: "employee",
    grossMonthlyList: [35_000],
    children: 2,
    basketProfile: "low_income",
  },
  {
    id: "family_2kids",
    label: "Rodina se 2 dětmi",
    shortNote: "55 000 + 40 000 Kč hrubého, 2 děti",
    group: "employee",
    grossMonthlyList: [55_000, 40_000],
    children: 2,
    basketProfile: "middle",
  },
  {
    id: "pensioner_avg",
    label: "Starobní důchodce",
    shortNote: "dnes průměr 21 803 Kč → nově důchod minus zdravotnictví",
    group: "pensioner",
    monthlyPension: LAW_2026.pensionAvgOldAgeMonthly,
    children: 0,
    basketProfile: "pensioner",
  },
  {
    id: "median_emp",
    label: "Mediánová mzda",
    shortNote: "46 643 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [
      Math.round(
        LAW_2026.medianWage2025Monthly * LAW_2026.wageGrowth2025To2026,
      ),
    ],
    children: 0,
    basketProfile: "middle",
  },
  {
    id: "avg_emp",
    label: "Průměrná mzda",
    shortNote: "48 967 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [LAW_2026.avgWageMonthly],
    children: 0,
    basketProfile: "middle",
  },
  {
    id: "osvc_pausal1",
    label: "OSVČ · paušální daň (1. pásmo)",
    shortNote: "tržby 900 tis./rok, reálné náklady 20 % (zisk 60 tis./m)",
    group: "osvc_pausal",
    annualRevenueOrProfit: 900_000,
    realExpenseRatio: 0.2,
    pausalBand: 1,
    children: 0,
    basketProfile: "upper_middle",
  },
  {
    id: "osvc_60pct",
    label: "OSVČ · 60% výdajový paušál",
    shortNote: "tržby 1,2 mil./rok, reálné náklady 25 % (zisk 75 tis./m)",
    group: "osvc_expenses",
    annualRevenueOrProfit: 1_200_000,
    realExpenseRatio: 0.25,
    statutoryExpenseRate: 0.6,
    children: 0,
    basketProfile: "upper_middle",
  },
  {
    id: "osvc_actual",
    label: "OSVČ · skutečné náklady",
    shortNote: "tržby 1,2 mil./rok, reálné náklady 25 % (zisk 75 tis./m)",
    group: "osvc_expenses",
    annualRevenueOrProfit: 1_200_000,
    realExpenseRatio: 0.25,
    statutoryExpenseRate: 0.25,
    children: 0,
    basketProfile: "upper_middle",
  },
  {
    id: "programmer",
    label: "Programátor / specialista",
    shortNote: "120 000 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [120_000],
    children: 0,
    basketProfile: "upper_middle",
  },
  {
    id: "sp_cap_emp",
    label: "Strop sociálních odvodů",
    shortNote: "195 868 Kč hrubého, bez dětí (dnešní špička 45,7 %)",
    group: "employee",
    grossMonthlyList: [LAW_2026.spCapMonthly],
    children: 0,
    basketProfile: "upper_middle",
  },
  {
    id: "director_1m",
    label: "Ředitel · milion měsíčně",
    shortNote: "1 000 000 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [1_000_000],
    children: 0,
    basketProfile: "top_earner",
  },
  {
    id: "sro_owner_1_5m",
    label: "Majitel s. r. o. · výplata zisku",
    shortNote: "zisk 1,5 mil./rok (125 tis./m), mzda X + dividenda",
    group: "sro_owner",
    annualRevenueOrProfit: 1_500_000,
    sroRetainInFirm: false,
    children: 0,
    basketProfile: "upper_middle",
  },
];

/** Výchozí konfigurace přesně podle tabulky „Pětadvacet oko bere“ v článku. */
export const DEFAULT_PETADVACITKY_CONFIG: SevenNumberConfig =
  SevenNumberConfig.orThrow({
    yRate: YRate.orThrow(0.25),
    vatRate: VatRate.orThrow(0.25),
    xWorkerYearly: XWorkerYearly.orThrow(250_000),
    xChildYearly: XChildYearly.orThrow(250_000),
    healthAdultMonthly: HealthAdultMonthly.orThrow(5_000),
    healthChildWeight: HealthChildWeight.orThrow(0.25),
    pensionTaxRate: PensionTaxRate.orThrow(0.25),
    exciseMode: "current",
  });
