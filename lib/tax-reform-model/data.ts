// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Vstupní data (ČSÚ, MF ČR, ČSSZ) a modelové předpoklady České republiky pro rok 2026.
 *
 * Zdroje:
 * - MF ČR: Státní rozpočet 2026 v kostce, Makroekonomická predikce (srpen/listopad 2026; rozdíl agregátů pod 0,3 %), hotovostní GFS
 * - ČSÚ: Národní účty, Struktura mezd zaměstnanců 2025 (ISPV), VŠPS 2025
 * - ČSSZ: Statistika důchodů (civilní ČSSZ k 31. 12. 2025 / VI/2026 + ~50 tis. silové resorty)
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
  type EuTaxQuotaCountry,
  type HouseholdProfile,
  type PoliticianGuideScenario,
} from "./types.ts";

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
  /** Přeshraniční pendleři pracující v DE/AT (v systému jiného státu dle nařízení (ES) č. 883/2004). */
  crossBorderPendlers: persons(100_000),
  /** Tuzemská populace v českém veřejném zdravotnictví (ČSÚ 10 903 655 − 100 000 pendlerů; oproti evidenci MZ/VZP ~10,844 mil. k jinému datu kohorty by +40 tis. pojištěnců přidalo +2,4 mld. Kč zdravotnictví). */
  domesticInsuredPop: persons(10_803_655),
  /** Děti 0–17 let – modelový odhad z dat ČSÚ (10 903 655 obyvatel k 30. 6. 2026 − 8 887 000 dospělých dle věkové struktury k 31. 12. 2025; ČSÚ k 31. 12. 2025 přímo vykazuje 2 029 164 dětí 0–17). */
  children0To17: persons(2_016_655),
  /** Vyživované / nezaopatřené děti pro daňové minimum X (~1,81 mil. nezletilých + ~0,24 mil. vyživovaných studentů 18–26 let s uplatněným daňovým zvýhodněním; za zletilé studenty hradí ZP stát v `nonWorkingStudents`, v osobní kalkulačce se proto pole „Vyživované děti“ vztahuje na děti do 18 let). */
  dependentChildrenForTaxX: persons(2_050_000),
  /** Tuzemští starobní důchodci celkem (civilní ČSSZ ~2,346 mil. tuzemských příjemců + ~50 tis. silové resorty; 115 631 důchodů vyplácených 111 116 příjemcům s bydlištěm v zahraničí vykazuje ČSSZ samostatně mimo tuzemský úhrn a mimo tento tuzemský model). */
  oldAgePensionersTotal: persons(2_396_000),
  /** Tuzemští příjemci všech důchodů celkem (2 829 884 ≈ 2 830 000 tuzemských příjemců civilní ČSSZ k 31. 12. 2025 + ~50 000 starobních důchodců silových resortů; 115 631 důchodů / 111 116 příjemců s bydlištěm v zahraničí vede ČSSZ samostatně mimo tuzemský úhrn a mimo tento model). */
  pensionersTotal: persons(2_880_000),
  /** Nepracující studenti 18–26 let. */
  nonWorkingStudents: persons(470_000),
  /** Ostatní nepracující dospělí (rodičovská ~221 tis., nezaměstnaní ~240 tis., ostatní OBZP ~93 tis. – dnes si část platí minimální odvod sama, zde konzervativně zahrnuti pod stát). */
  otherNonWorkingAdults: persons(554_000),
  /** Pracující celkem podle VŠPS ČSÚ 2025 (přesný součet 5,253 mil.: 4,425 mil. zaměstnanců + 0,828 mil. podnikatelů vč. pomáhajících členů; níže použito ČSSZ-zarovnané dělení 4,417 + 0,836 mil. – posun 8 tis. osob s ~0 mld. makro dopadem). */
  workersVsps: persons(5_253_000),
  employeesVsps: persons(4_417_000),
  osvcVsps: persons(836_000),
  /** Osoby, za které dnes stát platí zdravotní odvod (MZ ČR / VZP 2026; celkový výdaj 160,6 mld. bereme přímo z MF ČR VRP VIII/2026, nikoli násobkem 6,03 mil. × 2 188 × 12). */
  stateInsuredZp: persons(6_030_000),
} as const;

/**
 * Rozpad 10,804 mil. pojištěnců v českém zdravotnictví s dopočtem aktivních dospělých do celku (součet = přesně 10 803 655).
 * Pozn.: civilní ČSSZ `2 829 884` jsou výhradně tuzemští příjemci (111 116 příjemců / 115 631 důchodů v zahraničí vykazuje ČSSZ samostatně mimo tuzemský úhrn), takže tuzemská populace pojištěnců se se zahraničními důchodci nepřekrývá.
 */
export const HEALTH_DISJOINT_GROUPS_2026 = {
  children0To17: DEMOGRAPHY_2026.children0To17, // 2 016 655
  oldAgePensioners: DEMOGRAPHY_2026.oldAgePensionersTotal, // 2 396 000
  /** Invalidní a sólo pozůstalostní důchodci – civilní odhad ČSSZ (2 880 000 − 2 396 000 = 484 000; odečtením stejných ~50 tis. starobních důchodců silových resortů nezahrnuje zvlášť ~2,3 tis. jejich invalidních dávek [~0,14 mld. posun mezi Řádkem 1 a přímým Řádkem 2 bez vlivu na celkový výběr zdravotnictví] ani jejich samostatné pozůstalostní dávky bez vyloučení souběhů; naopak zahrnuje 41,6 tis. sirotčích důchodů s překryvem s nezletilými/studenty, což konzervativně nadhodnocuje `stateAdultsNonOldAge` a potřebu Řádku 1 nejvýše o ~2,5 mld. Kč při invariantním financování zdravotnictví 557,5 mld. Kč). */
  disabilityAndSurvivorPensioners: persons(
    DEMOGRAPHY_2026.pensionersTotal - DEMOGRAPHY_2026.oldAgePensionersTotal,
  ),
  /** Dospělí placení státem mimo starobní důchodce: studenti (470 tis.) + ostatní nepracující (554 tis.) + invalidní/pozůstalostní (484 tis.) = 1 508 000. */
  stateAdultsNonOldAge: persons(
    DEMOGRAPHY_2026.nonWorkingStudents +
      DEMOGRAPHY_2026.otherNonWorkingAdults +
      (DEMOGRAPHY_2026.pensionersTotal - DEMOGRAPHY_2026.oldAgePensionersTotal),
  ),
  /** Aktivní pracující dospělí mimo starobní důchodce (10 803 655 − děti − starobní − státní dospělí = 4 883 000). */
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

const CONSUMPTION_HOUSEHOLDS_MLD = 4_268.0;
const CONSUMPTION_GOVERNMENT_MLD = 1_816.0;
const IMPUTED_RENT_GVA_MLD = 740.0;
const EFFECTIVE_VAT_RATE_TODAY = 0.1875;
const GDP_NOMINAL_2026_MLD = 8_969.0;
const ROW1_PUBLIC_PURCHASES_12_MLD = 42.0;
const ROW1_PUBLIC_PURCHASES_21_MLD = 453.0;
const HEALTHCARE_PURCHASES_12_MLD = 142.0;
const HEALTHCARE_PURCHASES_21_MLD = 90.0;

/** Hotovostní příjmy z daní a povinných odvodů 2026 (složený zdroj, mld. Kč): 6 hlavních toků = 2 790,8 mld. přímo z MF ČR VIII/2026 (2026-08-21_VRP-Tabulka-II-Prijmy.xlsx, PID MFCRGXUJPV) + `otherTaxesMld` 82,0 mld. (složený odhad S.13 níže). */
const REVENUES_CASH_2026 = {
  vatMld: mld(665.5),
  citMld: mld(361.1),
  pitMld: mld(322.9),
  exciseMld: mld(176.5),
  /** Ostatní daně a poplatky celkem v konsolidovaném S.13 (složený modelový odhad 82,0 mld.): MF VRP II SR 30,9 + MF D11 obce a kraje 48,1 (DNV 24,0 + místní/správní/ostatní poplatky 16,9 + hazard 5,3 + znečišťování 1,9) + zbývající zaokrouhlený odhad ~3,0 = 82,0 mld. (ruší se 30,0 mld.: DNV ~24 + drobné ~6; zůstává 52,0 mld. – výše ponechané položky se v saldu oboustranně ruší, rozhoduje jen rušených 30,0 mld.). */
  otherTaxesMld: mld(82.0),
  socialCsszMld: mld(871.1),
  healthPayersMld: mld(393.7),
} as const;

const round2 = (n: number): number => Math.round(n * 100) / 100;

const TOTAL_CASH_GFS_MLD = round2(
  REVENUES_CASH_2026.vatMld +
    REVENUES_CASH_2026.citMld +
    REVENUES_CASH_2026.pitMld +
    REVENUES_CASH_2026.exciseMld +
    REVENUES_CASH_2026.otherTaxesMld +
    REVENUES_CASH_2026.socialCsszMld +
    REVENUES_CASH_2026.healthPayersMld,
);
const TODAY_ROW2_HEALTH_DIRECT_MLD = REVENUES_CASH_2026.healthPayersMld;
/** Zaokrouhlený modelový rozpad z celkových důchodových výdajů ~740 mld. Kč (schválený rozpočet MF 2026 FIN 1-12 OSS § 4111 má 622,85 mld. vč. 0,42 mld. poštovného a výplat do zahraničí, samotné dávky 622,43 mld., a § 4112–4117 invalidní/pozůstalostní 116,72 mld.; nový důchod v Řádku 3 model rozděluje výhradně 2,396 mil. tuzemským příjemcům, zatímco již přiznané zahraniční nároky spadají do přechodového doběhu dle nařízení (ES) č. 883/2004). */
const TODAY_ROW3_OLD_AGE_PENSIONS_MLD = 621.0;
const TODAY_ROW1_BUDGET_MLD = round2(
  TOTAL_CASH_GFS_MLD -
    TODAY_ROW2_HEALTH_DIRECT_MLD -
    TODAY_ROW3_OLD_AGE_PENSIONS_MLD,
);
const SICKNESS_AND_SPZ_MLD = 81.2;
const DISABILITY_AND_SURVIVOR_PENSIONS_MLD = 119.0;
/** Platba státu za státní pojištěnce ZP 2026 přímo z hotovostní predikce MF ČR VRP VIII/2026 (160,58 mld. Kč; nenásobí se z 6,03 mil. × 2 188 × 12). */
const ZP_STATE_TRANSFER_TODAY_MLD = 160.6;
const ZP_PUBLIC_FUNDED_TODAY_MLD = round2(
  TODAY_ROW2_HEALTH_DIRECT_MLD + ZP_STATE_TRANSFER_TODAY_MLD,
);
const CORE_STATE_SPENDING_MLD = round2(
  TODAY_ROW1_BUDGET_MLD -
    SICKNESS_AND_SPZ_MLD -
    DISABILITY_AND_SURVIVOR_PENSIONS_MLD -
    ZP_STATE_TRANSFER_TODAY_MLD,
);
const TODAY_PUBLIC_PURCHASES_VAT_MLD =
  ROW1_PUBLIC_PURCHASES_12_MLD * (0.12 / 1.12) +
  ROW1_PUBLIC_PURCHASES_21_MLD * (0.21 / 1.21) +
  HEALTHCARE_PURCHASES_12_MLD * (0.12 / 1.12) +
  HEALTHCARE_PURCHASES_21_MLD * (0.21 / 1.21);
const TODAY_PRIVATE_TAX_EXTRACTION_MLD =
  TOTAL_CASH_GFS_MLD - TODAY_PUBLIC_PURCHASES_VAT_MLD;

export const MACRO_2026 = {
  /** Nominální HDP ČR 2026 (mld. Kč; Makroekonomická predikce MF ČR VIII/2026, konzistentní se spotřebou C + G a mzdami D.1; XI/2026: 8 957 mld.). */
  gdpNominalMld: mld(GDP_NOMINAL_2026_MLD),
  /** Výchozí složená daňová kvóta ČR pro rok 2026 bez reformy v akruální metodice ESA 2010 (% HDP; Fiskální výhled MF ČR XI/2026, tab. 2.2.1 „Daňová kvóta“: daně 1 672 + sociální příspěvky 1 444 mld. Kč / HDP 8 957 mld. Kč; skutečnost 2025 podle MF i podle Eurostatu s povinnými odvody 35,1 %). */
  todayTaxToGdpEsaPct: 34.8,
  /** Spotřeba domácností a NISD (C, mld. Kč; Makroekonomická predikce MF ČR VIII/2026, tab. 3.1.3). */
  consumptionHouseholdsMld: mld(CONSUMPTION_HOUSEHOLDS_MLD),
  /** Spotřeba vládních institucí (G, mld. Kč; Makroekonomická predikce MF ČR VIII/2026, tab. 3.1.3). */
  consumptionGovernmentMld: mld(CONSUMPTION_GOVERNMENT_MLD),
  /** Odpočet nepeněžního imputovaného nájemného vlastníků – hrubá přidaná hodnota (GVA, B1G) Eurostat L68A 2025 (699,0 mld.) × růst spotřeby MF 2026 (1,054) ≈ 740 mld. Kč (hrubé CP042 vč. reálných oprav ~825 mld.). */
  imputedRentConservativeMld: mld(IMPUTED_RENT_GVA_MLD),
  /** Hrubá domácí základna před odečtem DPH a spotřebních daní (C + G − imput. nájem GVA = 5 344 mld.; po odečtu celých hotovostních nepřímých daní vč. investiční složky dává záměrně konzervativní dolní hranu 4 502 mld.). */
  conservativeBasePreIndirectMld: mld(
    CONSUMPTION_HOUSEHOLDS_MLD +
      CONSUMPTION_GOVERNMENT_MLD -
      IMPUTED_RENT_GVA_MLD,
  ),
  /** Rozšířená domácí základna Hall–Rabushka (horní domácí hrana 4 972 mld.: +360 mld. nová vlastnická obydlí + 110 mld. čisté vládní investice; bez čistého exportu NX ≈ +436 mld.; zobrazovaný „střed“ +235 mld. je výslovně aritmetický střed dolní a horní hrany). */
  exactHrBaseAddonMld: mld(470.0),

  /** Hotovostní příjmy z daní a povinných odvodů 2026 (složený zdroj: 6 toků 2 790,8 mld. z MF ČR VRP II VIII/2026 + 82,0 mld. ostatní S.13, mld. Kč). */
  revenuesCash: REVENUES_CASH_2026,
  /** Celkový hotovostní výběr daní a povinných odvodů 2026 (modelový součet 7 položek = 2 872,8 mld. Kč). */
  totalCashGfsMld: mld(TOTAL_CASH_GFS_MLD),
  /** Dnešní řádek 1: daně do obecného rozpočtu mimo starobní důchody a ZP od plátců (2 872,8 − 393,7 − 621,0 = 1 858,1 mld.). */
  todayRow1BudgetMld: mld(TODAY_ROW1_BUDGET_MLD),
  /** Dnešní řádek 2: zdravotní odvody přímo od aktivních plátců (bez 160,6 mld. od státu). */
  todayRow2HealthDirectMld: mld(TODAY_ROW2_HEALTH_DIRECT_MLD),
  /** Dnešní řádek 3: modelové výdaje na starobní důchody 2026 (ČSSZ + silové resorty = 621,0 mld.; schválený rozpočet FIN 1-12 OSS § 4111 má 622,85 mld.). */
  todayRow3OldAgePensionsMld: mld(TODAY_ROW3_OLD_AGE_PENSIONS_MLD),

  /** Výdajové bloky kryté dnešním řádkem 1 (odvozený součet přesně 1 858,1 mld. Kč). */
  coreStateSpendingMld: mld(CORE_STATE_SPENDING_MLD),
  sicknessAndSpzMld: mld(SICKNESS_AND_SPZ_MLD),
  disabilityAndSurvivorPensionsMld: mld(DISABILITY_AND_SURVIVOR_PENSIONS_MLD),
  zpStateTransferTodayMld: mld(ZP_STATE_TRANSFER_TODAY_MLD),
  /** Celkové veřejné financování 7 ZP dnes (393,7 aktivní plátci + 160,6 stát = 554,3 mld.). */
  zpPublicFundedTodayMld: mld(ZP_PUBLIC_FUNDED_TODAY_MLD),
  /** Dnešní měsíční platba státu za 1 osobu hrazenou státem ve zdravotnictví (Kč/měs.). */
  zpStatePaymentTodayMonthlyCzk: czkM(2_188),

  /** Empirický modelový předpoklad vážené efektivní sazby dnešní DPH (18,75 %; veřejné sešity FS neuvádějí rozpad základů podle sazeb DPH; citlivost ±0,25 p. b. ≈ ∓12 mld. Kč na saldu, bod zvratu středu 18,991 %). */
  effectiveVatRateToday: rate(EFFECTIVE_VAT_RATE_TODAY),
  /** Základna DPH bez daně (665,5 / 0,1875 = 3 549,3 mld. Kč; zahrnuje domácnosti, osvobozené sektory, veřejný sektor S.13 i zdravotnictví 7 ZP). */
  vatTaxableBaseNetMld: mld(
    REVENUES_CASH_2026.vatMld / EFFECTIVE_VAT_RATE_TODAY,
  ),

  /**
   * Kalibrovaný odhad neodečitatelných hrubých nákupů veřejného sektoru S.13 mimo 7 ZP (bez S.1314) v 12% DPH (kupní ceny 2026, mld. Kč).
   * Odvozeno z Eurostat 2024 (`gov_10a_main`, `gov_10a_exp` COFOG, `naio_10_cp16` CPA, `hlth_sha11_hchf` rozpočtové HF11; škálováno 2024→2026).
   * Nepřekrývá se se 109,4 mld. zdravotnické mezispotřeby v S.13: zdravotnické vstupy veřejných nemocnic hrazené z úhrad ZP (`HF12_13`)
   * jsou modelovány výhradně v `healthcarePurchases*` (142/90), zatímco `row1PublicPurchases*` (42/453) pokrývá jen rozpočtové S.13 (ministerstva, obce, SFDI) mimo péči hrazenou pojišťovnami (`HF11` + nezdravotnické COFOG).
   */
  row1PublicPurchases12Mld: mld(ROW1_PUBLIC_PURCHASES_12_MLD),
  /**
   * Kalibrovaný odhad neodečitatelných hrubých nákupů veřejného sektoru S.13 mimo 7 ZP (bez S.1314) v 21% DPH (kupní ceny 2026, mld. Kč).
   * 378 mld. rozpočtový S.13 mimo péči hrazenou ZP (`HF12_13`) + 75 mld. dotačně financované investice a údržba ŘSD s. p. / SFDI (Výroční zpráva ŘSD 2025:
   * na kapitálové dotace SFDI ani na fakturaci údržby SFDI nemá konsolidovaný S.13 nárok na odpočet DPH). Přísně disjunktní vůči `healthcarePurchases*` (142/90).
   */
  row1PublicPurchases21Mld: mld(ROW1_PUBLIC_PURCHASES_21_MLD),
  /**
   * Kalibrovaný odhad neodečitatelných hrubých nákupů zdravotnictví (7 ZP, S.1314 / HF12_13) v 12% DPH (kupní ceny 2026, mld. Kč).
   * Odvozeno z Eurostat 2024: `hlth_sha11_hchf` HC5 × HF12_13 (61,7 mld. v roce 2024 škálováno nominálním růstem výdajů zdravotnictví 2024→2026 ~+6,6 % → 65,8 mld.)
   * + `naio_10_cp16` Q86 (nemocniční léky, ZP, strava/voda/teplo hrazené z úhrad ZP ~75,7 mld.). Disjunktní vůči `row1PublicPurchases*` (42/453).
   */
  healthcarePurchases12Mld: mld(HEALTHCARE_PURCHASES_12_MLD),
  /**
   * Kalibrovaný odhad neodečitatelných hrubých nákupů zdravotnictví (7 ZP, S.1314 / HF12_13) v 21% DPH (kupní ceny 2026, mld. Kč).
   * Ostatní zdanitelné vstupy Q86 hrazené z úhrad ZP (~61,9 mld.) + investice z úhrad/odpisů ZP a režie S.1314 (~28,5 mld.); celkem 232 mld. hrubě (201,2 mld. bez DPH, vážená sazba 15,33 %). Disjunktní vůči `row1PublicPurchases*`.
   */
  healthcarePurchases21Mld: mld(HEALTHCARE_PURCHASES_21_MLD),
  /** Dnešní neodečitatelná DPH na nákupy veřejného sektoru S.13 a 7 ZP (42 × 12/112 + 453 × 21/121 + 142 × 12/112 + 90 × 21/121 ≈ 113,95 mld. Kč). */
  todayPublicPurchasesVatMld: mld(TODAY_PUBLIC_PURCHASES_VAT_MLD),
  /** Dnešní hotovostní výběr od lidí a firem bez DPH veřejných nákupů (2 872,8 − 113,95 ≈ 2 758,85 mld. Kč). */
  todayPrivateTaxExtractionMld: mld(TODAY_PRIVATE_TAX_EXTRACTION_MLD),
  /** Modelový ukazatel dnešní zátěže lidí a firem bez DPH veřejných nákupů v % dnešního HDP (2 758,85 / 8 969 ≈ 30,76 %). */
  todayPrivateTaxToTodayGdpPct:
    (TODAY_PRIVATE_TAX_EXTRACTION_MLD / GDP_NOMINAL_2026_MLD) * 100,

  /** Spotřební daně: dnešní 2026 (MF ČR VIII/2026: 176,5 mld.) vs. unijní minimum EU po komoditách (paliva, tabák, alkohol dle směrnic 2003/96/ES, 2011/64/EU, 92/83/EHS a 92/84/EHS: ~110 mld. při 0 % všude, kde to právo EU dovoluje, ~116 mld. při ponechání ostatních položek vč. neidentifikovaných ~5,4 mld., ~121 mld. při zachování zahřívaného tabáku; model pracuje s opatrným odhadem 115,0 mld. u horní hranice 110–116 mld.). */
  exciseCurrentMld: REVENUES_CASH_2026.exciseMld,
  exciseEuMinMld: mld(115.0),
  /**
   * Empirický odhad podílu poklesu spotřebních daní dopadajícího na konečné (DPH neodečitatelné) odběratele.
   * Pravidlo, že spotřební daň vstupuje do základu DPH, plyne z § 36 odst. 1 a odst. 3 písm. a) ZDPH;
   * hodnota 0,75 není zákonná konstanta, ale empirický odhad z dat ČAPPO, MF ČR a Eurostat naio_10_cp16 2024
   * (tabák 99 % B2C, alkohol 98 % B2C, benzín ~75 % B2C; komerční nafta je převážně odečitatelná B2B).
   */
  exciseNonDeductibleShare: share(0.75),
  /** Ostatní poplatky a daně ponechané ze složeného bloku 82,0 mld. S.13 (MF VRP II SR 30,9 + MF D11 obce a kraje 48,1 + zbývající zaokrouhlený odhad ~3,0) po zrušení 30,0 mld. (DNV ~24 + drobné ~6): zůstávají cla, hazard, unijní silniční daň nad 12 t a správní poplatky (52,0 mld.; v saldu se výše ponechané položky oboustranně ruší, rozhoduje jen rušených 30,0 mld.). */
  otherFeesKeptMld: mld(52.0),

  /** Široká domácí základna mezd a reálných zisků OSVČ pro důchodovou daň: D.1 = 4 029 mld. (primární predikce MF ČR VIII/2026) − 80 mld. (modelová úprava mimo-systémových/přeshraničních složek D.1) + 535,6 mld. (modelový odhad reálných zisků OSVČ) = 4 484,6 mld. (přechodová srážková daň 33,3 % z dividend s. r. o. zde není započtena jako konzervativní rezerva). */
  pensionTaxBaseBroadMld: mld(4_484.6),
  /** Ostatní sociální dávky indexované na zdražení spotřebního koše DPH (příspěvek na péči, nouze apod.). */
  otherIndexedSocialBenefitsMld: mld(80.0),
  /** Záchranná síť pro seniory v cílovém stavu po doběhu průběžných důchodů (mld. Kč). */
  steadyStateSeniorSafetyNetMld: mld(50.0),
} as const;

const MIN_WAGE_MONTHLY = 22_400;

export const LAW_2026 = {
  minWageMonthly: czkM(MIN_WAGE_MONTHLY),
  /** Rozhodný příjem pro zaměstnání malého rozsahu (§ 6 a § 7 zák. č. 187/2006 Sb., § 3 odst. 1 písm. b) zák. č. 589/1992 Sb., 2026 = 4 500 Kč/měs.; pod limitem se neodvádí SP zaměstnance ani zaměstnavatele). */
  smallScopeThresholdMonthly: czkM(4_500),
  /** Zákonná průměrná mzda pro rok 2026 dle NV č. 365/2025 Sb. (skutečná ČSÚ Q1–Q3 2026: 50 383 Kč). */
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
  minZpMonthly: czkM(MIN_WAGE_MONTHLY * 0.135),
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
  /** Minimální měsíční záloha SP pro hlavní činnost OSVČ platí od 1. 7. 2026 (do 30. 6. 2026 byla 5 720 Kč). */
  osvcMinSpMonthly: czkM(5_005),
  osvcZpBaseShare: share(0.5),
  osvcZpRate: rate(0.135),
  osvcMinZpMonthly: czkM(3_306),
  /** Roční limit osvobození pravidelně vyplácených důchodů od DPFO dle § 4 odst. 1 písm. g) ZDP (36× minimální mzda = 806 400 Kč/rok, tj. 67 200 Kč/měs.). */
  pensionExemptYearly: czkY(36 * MIN_WAGE_MONTHLY),
  /** Průměrný sólo starobní důchod dle ČSSZ k VI/2026 (21 803 Kč; srovnání se zářím 2026: 21 814 Kč → při 27 894 Kč / −69 Kč po DPH vychází červnová kotva mírně konzervativněji). */
  pensionAvgOldAgeMonthly: czkM(21_803),
  /** Referenční vlastní spoření na stáří v cílovém stavu (10 % hrubé mzdy do stropu SP). */
  privatePensionSavingRate: rate(0.1),
} as const;

/**
 * Empirické kvantily hrubé měsíční mzdy zaměstnanců dle ČSÚ ISPV 2025 (P5–P95 oficiální pro úvazky ≥ 30 h/týden; kraje pod P10 a distribuce OSVČ jsou modelové interpolace).
 * Pozn.: celkový součet mřížky zaměstnanců + OSVČ činí 4 511,87 mld. (+0,6 %, tj. +27,3 mld. v horním chvostu nad X = 250 tis. oproti 4 484,6 mld.),
 * ale mřížka slouží k odhadu nedočerpaného minima X pracujících v dolním chvostu (< 250 tis.; celkem 10,6 mld. = 0,8 % z X pracujících) a diagnostického odhadu čerpání dětského X (`nonRefundableChildXBufferMld`, mimo rozpočtové saldo), nikoli pro výnos Řádku 3
 * (ten vychází přímo z modelové základny `pensionTaxBaseBroadMld = 4 484,6 mld.`, takže rozdíl v horním chvostu má 0,00 mld. makro dopad).
 */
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

/**
 * Profily spotřebního koše domácností (kotvy pro spojitou interpolaci v tabulce i vlastním profilu):
 * - `share12` / `share21` / `shareExempt`: podíly výdajů v 12% DPH, 21% DPH a osvobozených položkách
 *   kalibrované na ČSÚ SRÚ 2025 (publikace 160066-26; podíl 12% sazby je napříč příjmovými kvintily
 *   téměř plochý: 32–34 %),
 * - `consumeRatio`: modelový předpoklad klesajícího sklonu ke spotřebě podle příjmového pásma
 *   (0,98 / 0,80 / 0,60 / 0,40; důchodce zvlášť 0,96; nad 5. kvintilem data ČSÚ SRÚ neexistují),
 * - `exciseEuMinPreVatCutShare`: před-DPH snížení výdajů koše při stažení spotřebních daní
 *   na minimum EU (−61,5 mld. Kč: 176,5 → 115,0 mld.; přepočteno poměrem 61,5/46,5 ze starší
 *   kalibrace na −46,5 mld. z ČSÚ SRÚ 2025 + Eurostat `nama_10_cp18` / `hbs_str_t223`).
 */
export const VAT_BASKET_PROFILES: Record<
  BasketProfileKey,
  {
    share12: ShareRatio;
    share21: ShareRatio;
    shareExempt: ShareRatio;
    consumeRatio: ShareRatio;
    exciseEuMinPreVatCutShare: ShareRatio;
  }
> = {
  pensioner: {
    share12: share(0.35),
    share21: share(0.43),
    shareExempt: share(0.22),
    consumeRatio: share(0.96),
    exciseEuMinPreVatCutShare: share(0.0093),
  },
  low_income: {
    share12: share(0.32),
    share21: share(0.44),
    shareExempt: share(0.24),
    consumeRatio: share(0.98),
    exciseEuMinPreVatCutShare: share(0.0116),
  },
  middle: {
    share12: share(0.33),
    share21: share(0.48),
    shareExempt: share(0.19),
    consumeRatio: share(0.8),
    exciseEuMinPreVatCutShare: share(0.0135),
  },
  upper_middle: {
    share12: share(0.32),
    share21: share(0.48),
    shareExempt: share(0.2),
    consumeRatio: share(0.6),
    exciseEuMinPreVatCutShare: share(0.0123),
  },
  top_earner: {
    share12: share(0.32),
    share21: share(0.48),
    shareExempt: share(0.2),
    consumeRatio: share(0.4),
    exciseEuMinPreVatCutShare: share(0.0049),
  },
};

/** Kanonický panel 15 typických českých případů ve třech skupinách: rodiny s dětmi a důchodci, zaměstnanci bez dětí, podnikatelé bez dětí. */
export const CANONICAL_HOUSEHOLDS: readonly HouseholdProfile[] = [
  // 1) Rodiny s dětmi a důchodci
  {
    id: "single_parent_2kids",
    label: "Samoživitelka / Samoživitel",
    shortNote: "35 000 Kč hrubého, 2 děti",
    group: "employee",
    grossMonthlyList: [35_000],
    children: 2,
  },
  {
    id: "family_2kids",
    label: "Rodina se 2 dětmi",
    shortNote: "55 000 + 40 000 Kč hrubého, 2 děti",
    group: "employee",
    grossMonthlyList: [55_000, 40_000],
    children: 2,
  },
  {
    id: "family_1kid",
    label: "Rodina s 1 dítětem",
    shortNote: "55 000 + 40 000 Kč hrubého, 1 dítě",
    group: "employee",
    grossMonthlyList: [55_000, 40_000],
    children: 1,
  },
  {
    id: "pensioner_avg",
    label: "Starobní důchodce",
    shortNote:
      "dnes průměr 21 803 Kč → nově stejný důchod pro všechny minus zdravotnictví (kdo dnes bere víc, dostane méně)",
    group: "pensioner",
    monthlyPension: LAW_2026.pensionAvgOldAgeMonthly,
    children: 0,
  },
  // 2) Zaměstnanci bez dětí
  {
    id: "part_time_12k",
    label: "Poloviční úvazek",
    shortNote:
      "12 000 Kč hrubého, bez dětí (dnes doplatek zdravotního do minima)",
    group: "employee",
    grossMonthlyList: [12_000],
    children: 0,
  },
  {
    id: "min_wage",
    label: "Skladník · minimální mzda",
    shortNote: "22 400 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [LAW_2026.minWageMonthly],
    children: 0,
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
  },
  {
    id: "avg_emp",
    label: "Průměrná mzda",
    shortNote: "48 967 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [LAW_2026.avgWageMonthly],
    children: 0,
  },
  {
    id: "programmer",
    label: "Programátor / specialista",
    shortNote: "120 000 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [120_000],
    children: 0,
  },
  {
    id: "sp_cap_emp",
    label: "Strop sociálních odvodů",
    shortNote: "195 868 Kč hrubého, bez dětí (dnešní špička 45,7 %)",
    group: "employee",
    grossMonthlyList: [LAW_2026.spCapMonthly],
    children: 0,
  },
  {
    id: "director_1m",
    label: "Ředitel · milion měsíčně",
    shortNote: "1 000 000 Kč hrubého, bez dětí",
    group: "employee",
    grossMonthlyList: [1_000_000],
    children: 0,
  },
  // 3) Podnikatelé bez dětí
  {
    id: "osvc_pausal1",
    label: "OSVČ · paušální daň (1. pásmo)",
    shortNote: "tržby 900 tis./rok, reálné náklady 20 % (zisk 60 tis./měs.)",
    group: "osvc_pausal",
    annualRevenueOrProfit: 900_000,
    realExpenseRatio: 0.2,
    pausalBand: 1,
    pausalActivityRate: 0.6,
    children: 0,
  },
  {
    id: "osvc_60pct",
    label: "OSVČ · 60% výdajový paušál",
    shortNote: "tržby 1,2 mil./rok, reálné náklady 25 % (zisk 75 tis./měs.)",
    group: "osvc_expenses",
    annualRevenueOrProfit: 1_200_000,
    realExpenseRatio: 0.25,
    expenseRegime: { kind: "lump_sum", rate: 0.6 },
    children: 0,
  },
  {
    id: "osvc_actual",
    label: "OSVČ · skutečné výdaje",
    shortNote: "tržby 1,2 mil./rok, reálné náklady 25 % (zisk 75 tis./měs.)",
    group: "osvc_expenses",
    annualRevenueOrProfit: 1_200_000,
    realExpenseRatio: 0.25,
    expenseRegime: { kind: "actual" },
    children: 0,
  },
  {
    id: "sro_owner_1_5m",
    label: "Majitel s. r. o. · výplata zisku",
    shortNote: "zisk 1,5 mil./rok (125 tis./měs.), mzda X + dividenda",
    group: "sro_owner",
    annualRevenueOrProfit: 1_500_000,
    sroRetainInFirm: false,
    children: 0,
  },
];

/**
 * Složená daňová kvóta všech 27 zemí EU v % HDP za rok 2025
 * (Eurostat `gov_10a_taxag`, `na_item = D2_D5_D91_D61_M_D611V_D612_M_M_D613V_D614_M_D995`, `sector = S13_S212`, `unit = PC_GDP`, verze dat 5. 11. 2026; Belgie a Německo předběžně).
 * Zahrnuje daně a povinné sociální a zdravotní odvody (vč. platby státu za státní pojištěnce), bez imputovaných a dobrovolných odvodů – stejný ukazatel používá Evropská komise (DG TAXUD).
 */
export const EU_TAX_QUOTA_2025 = {
  year: 2025,
  eu27WeightedPct: 39.7,
  postCommunistAvgPct: 34.8,
  westernAvgPct: 38.7,
  postCommunist: [
    { code: "SI", name: "Slovinsko", pct: 38.7 },
    { code: "HR", name: "Chorvatsko", pct: 38.7 },
    { code: "PL", name: "Polsko", pct: 36.7 },
    { code: "EE", name: "Estonsko", pct: 36.2 },
    { code: "SK", name: "Slovensko", pct: 35.8 },
    { code: "HU", name: "Maďarsko", pct: 35.4 },
    { code: "CZ", name: "Česko", pct: 35.1, isCzechia: true },
    { code: "LV", name: "Lotyšsko", pct: 33.7 },
    { code: "LT", name: "Litva", pct: 33.4 },
    { code: "BG", name: "Bulharsko", pct: 30.6 },
    { code: "RO", name: "Rumunsko", pct: 28.5 },
  ] as readonly EuTaxQuotaCountry[],
  western: [
    { code: "FR", name: "Francie", pct: 44.2 },
    { code: "DK", name: "Dánsko", pct: 43.8 },
    { code: "AT", name: "Rakousko", pct: 43.5 },
    { code: "IT", name: "Itálie", pct: 42.8 },
    { code: "FI", name: "Finsko", pct: 42.4 },
    { code: "BE", name: "Belgie", pct: 42.3 },
    { code: "LU", name: "Lucembursko", pct: 40.8 },
    { code: "SE", name: "Švédsko", pct: 40.5 },
    { code: "DE", name: "Německo", pct: 40.1 },
    { code: "EL", name: "Řecko", pct: 39.7 },
    { code: "NL", name: "Nizozemsko", pct: 39.1 },
    { code: "ES", name: "Španělsko", pct: 37.7 },
    { code: "PT", name: "Portugalsko", pct: 35.2 },
    { code: "CY", name: "Kypr", pct: 35.0 },
    { code: "MT", name: "Malta", pct: 29.9 },
    { code: "IE", name: "Irsko", pct: 22.1, note: "*" },
  ] as readonly EuTaxQuotaCountry[],
} as const;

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

/** Pásmo rozpočtové a zdravotní neutrality proti dnešku (modrá karta v kalkulačce i kontrola presetů ve verify). */
export const BALANCE_NEUTRAL_BAND_MLD = 15;

/**
 * Ukázkové scénáře pro „Scénáře podle politických priorit“ nad tabulkou domácností.
 * Vyrovnané scénáře (`expectBalanced: true`) hlídá `scripts/verify-export.mjs` v pásmu ±15 mld. Kč;
 * levici, rodiny a pravici navíc zvlášť i ve státu a ve zdravotnictví, aby rozpočet nevyrovnával
 * skrytý přesun mezi nimi.
 */
export const POLITICIAN_GUIDE_SCENARIOS: readonly PoliticianGuideScenario[] = [
  {
    id: "levice",
    expectBalanced: true,
    config: SevenNumberConfig.orThrow({
      ...DEFAULT_PETADVACITKY_CONFIG,
      vatRate: VatRate.orThrow(0.17),
      xWorkerYearly: XWorkerYearly.orThrow(280_000),
      yRate: YRate.orThrow(0.34),
      pensionTaxRate: PensionTaxRate.orThrow(0.27),
    }),
  },
  {
    id: "rodiny",
    expectBalanced: true,
    config: SevenNumberConfig.orThrow({
      ...DEFAULT_PETADVACITKY_CONFIG,
      xChildYearly: XChildYearly.orThrow(400_000),
      healthChildWeight: HealthChildWeight.orThrow(0),
      healthAdultMonthly: HealthAdultMonthly.orThrow(5_500),
      yRate: YRate.orThrow(0.27),
    }),
  },
  {
    id: "pravice",
    expectBalanced: true,
    config: SevenNumberConfig.orThrow({
      ...DEFAULT_PETADVACITKY_CONFIG,
      yRate: YRate.orThrow(0.19),
      xWorkerYearly: XWorkerYearly.orThrow(100_000),
      healthAdultMonthly: HealthAdultMonthly.orThrow(5_250),
      pensionTaxRate: PensionTaxRate.orThrow(0.18),
    }),
  },
  {
    id: "vetsina",
    expectBalanced: false,
    config: SevenNumberConfig.orThrow({
      ...DEFAULT_PETADVACITKY_CONFIG,
      yRate: YRate.orThrow(0.18),
      vatRate: VatRate.orThrow(0.19),
    }),
  },
  {
    id: "bez-duchodu",
    expectBalanced: true,
    config: SevenNumberConfig.orThrow({
      ...DEFAULT_PETADVACITKY_CONFIG,
      pensionTaxRate: PensionTaxRate.orThrow(0),
      yRate: YRate.orThrow(0.26),
    }),
  },
] as const;
