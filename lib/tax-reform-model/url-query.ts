// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Typově bezpečný obousměrný codec mezi SevenNumberConfig a query parametry URL
 * (`?y=30&dph=19`).
 *
 * Všechny parametry validují a formátují Evolu Types (IntFromString, between, brand, union, transform).
 * Do URL se promítají jen hodnoty odlišné od výchozích pětadvacítek, takže odkazy zůstávají krátké
 * a čitelné pro sdílení. Neplatné nebo neznámé parametry v ručně upravené URL bezpečně spadnou
 * na výchozí hodnotu bez rozbití kalkulačky.
 */

import {
  IntFromString,
  NonNegativeInt,
  between,
  brand,
  identity,
  ok,
  transform,
  union,
} from "@evolu/common";
import { DEFAULT_PETADVACITKY_CONFIG } from "./data.ts";
import {
  ExciseMode,
  HealthAdultMonthly,
  HealthChildWeight,
  PensionTaxRate,
  SevenNumberConfig,
  VatRate,
  XChildYearly,
  XWorkerYearly,
  YRate,
} from "./types.ts";

// ============================================================================
// EVOLU TYPE KODEKY PRO JEDNOTLIVÉ QUERY PARAMETRY URL
// ============================================================================

const YPercent = brand("YPercent", between(0, 60)(NonNegativeInt));
const YPercentFromString = transform(
  "YPercentFromString",
  IntFromString,
  YPercent,
  {
    from: ok,
    to: identity,
  },
);

const VatPercent = brand("VatPercent", between(15, 30)(NonNegativeInt));
const VatPercentFromString = transform(
  "VatPercentFromString",
  IntFromString,
  VatPercent,
  {
    from: ok,
    to: identity,
  },
);

const XWorkerThousands = brand(
  "XWorkerThousands",
  between(0, 400)(NonNegativeInt),
);
const XWorkerThousandsFromString = transform(
  "XWorkerThousandsFromString",
  IntFromString,
  XWorkerThousands,
  { from: ok, to: identity },
);

const XChildThousands = brand(
  "XChildThousands",
  between(0, 400)(NonNegativeInt),
);
const XChildThousandsFromString = transform(
  "XChildThousandsFromString",
  IntFromString,
  XChildThousands,
  { from: ok, to: identity },
);

const HealthAdultMonthlyFromString = transform(
  "HealthAdultMonthlyFromString",
  IntFromString,
  HealthAdultMonthly,
  { from: ok, to: identity },
);

const HealthChildPercent = brand(
  "HealthChildPercent",
  between(0, 100)(NonNegativeInt),
);
const HealthChildPercentFromString = transform(
  "HealthChildPercentFromString",
  IntFromString,
  HealthChildPercent,
  { from: ok, to: identity },
);

const PensionTaxPercent = brand(
  "PensionTaxPercent",
  between(0, 35)(NonNegativeInt),
);
const PensionTaxPercentFromString = transform(
  "PensionTaxPercentFromString",
  IntFromString,
  PensionTaxPercent,
  { from: ok, to: identity },
);

const ExciseQueryValue = union("current", "eu");

/** Klíče URL query parametrů patřících kalkulačce (slouží k aktualizaci `location.search` bez přepsání cizích parametrů, např. `?grid=1`). */
export const CALCULATOR_URL_PARAM_KEYS = [
  "y",
  "dph",
  "x",
  "xd",
  "zp",
  "zpd",
  "duchodova",
  "spotrebni",
] as const;

export interface ParsedQueryConfig {
  readonly config: SevenNumberConfig;
  readonly hasParams: boolean;
}

/** Zda nastavení odpovídá výchozím pětadvacítkám z článku. */
export function isDefaultConfig(config: SevenNumberConfig): boolean {
  const def = DEFAULT_PETADVACITKY_CONFIG;
  return (
    Math.round(config.yRate * 100) === Math.round(def.yRate * 100) &&
    Math.round(config.vatRate * 100) === Math.round(def.vatRate * 100) &&
    config.xWorkerYearly === def.xWorkerYearly &&
    config.xChildYearly === def.xChildYearly &&
    config.healthAdultMonthly === def.healthAdultMonthly &&
    Math.round(config.healthChildWeight * 100) ===
      Math.round(def.healthChildWeight * 100) &&
    Math.round(config.pensionTaxRate * 100) ===
      Math.round(def.pensionTaxRate * 100) &&
    config.exciseMode === def.exciseMode
  );
}

/**
 * Načte a zvaliduje nastavení kalkulačky z `window.location.search`.
 * Podporuje formáty `?y=30&dph=19` i `y=30&dph=19`.
 * Prázdný query string nebo cizí parametry (např. `?grid=1`) vrací s `hasParams: false`
 * a výchozími pětadvacítkami.
 */
export function parseConfigFromQuery(rawSearch: string): ParsedQueryConfig {
  const cleaned = rawSearch.replace(/^\?/, "").trim();
  if (!cleaned || !cleaned.includes("=")) {
    return { config: DEFAULT_PETADVACITKY_CONFIG, hasParams: false };
  }

  const params = new URLSearchParams(cleaned);
  let yRate: YRate = DEFAULT_PETADVACITKY_CONFIG.yRate;
  let vatRate: VatRate = DEFAULT_PETADVACITKY_CONFIG.vatRate;
  let xWorkerYearly: XWorkerYearly = DEFAULT_PETADVACITKY_CONFIG.xWorkerYearly;
  let xChildYearly: XChildYearly = DEFAULT_PETADVACITKY_CONFIG.xChildYearly;
  let healthAdultMonthly: HealthAdultMonthly =
    DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;
  let healthChildWeight: HealthChildWeight =
    DEFAULT_PETADVACITKY_CONFIG.healthChildWeight;
  let pensionTaxRate: PensionTaxRate =
    DEFAULT_PETADVACITKY_CONFIG.pensionTaxRate;
  let exciseMode: ExciseMode = DEFAULT_PETADVACITKY_CONFIG.exciseMode;

  let hasParams = false;

  const rawY = params.get("y");
  if (rawY !== null) {
    const parsed = YPercentFromString.fromUnknown(rawY);
    if (parsed.ok) {
      const rate = YRate.fromUnknown(parsed.value / 100);
      if (rate.ok) {
        yRate = rate.value;
        hasParams = true;
      }
    }
  }

  const rawDph = params.get("dph");
  if (rawDph !== null) {
    const parsed = VatPercentFromString.fromUnknown(rawDph);
    if (parsed.ok) {
      const rate = VatRate.fromUnknown(parsed.value / 100);
      if (rate.ok) {
        vatRate = rate.value;
        hasParams = true;
      }
    }
  }

  const rawX = params.get("x");
  if (rawX !== null) {
    const parsed = XWorkerThousandsFromString.fromUnknown(rawX);
    if (parsed.ok) {
      const yearly = XWorkerYearly.fromUnknown(parsed.value * 1_000);
      if (yearly.ok) {
        xWorkerYearly = yearly.value;
        hasParams = true;
      }
    }
  }

  const rawXd = params.get("xd");
  if (rawXd !== null) {
    const parsed = XChildThousandsFromString.fromUnknown(rawXd);
    if (parsed.ok) {
      const yearly = XChildYearly.fromUnknown(parsed.value * 1_000);
      if (yearly.ok) {
        xChildYearly = yearly.value;
        hasParams = true;
      }
    }
  }

  const rawZp = params.get("zp");
  if (rawZp !== null) {
    const parsed = HealthAdultMonthlyFromString.fromUnknown(rawZp);
    if (parsed.ok) {
      healthAdultMonthly = parsed.value;
      hasParams = true;
    }
  }

  const rawZpd = params.get("zpd");
  if (rawZpd !== null) {
    const parsed = HealthChildPercentFromString.fromUnknown(rawZpd);
    if (parsed.ok) {
      const weight = HealthChildWeight.fromUnknown(parsed.value / 100);
      if (weight.ok) {
        healthChildWeight = weight.value;
        hasParams = true;
      }
    }
  }

  const rawDuchodova = params.get("duchodova");
  if (rawDuchodova !== null) {
    const parsed = PensionTaxPercentFromString.fromUnknown(rawDuchodova);
    if (parsed.ok) {
      const rate = PensionTaxRate.fromUnknown(parsed.value / 100);
      if (rate.ok) {
        pensionTaxRate = rate.value;
        hasParams = true;
      }
    }
  }

  const rawSpotrebni = params.get("spotrebni");
  if (rawSpotrebni !== null) {
    const parsed = ExciseQueryValue.fromUnknown(rawSpotrebni);
    if (parsed.ok) {
      exciseMode = ExciseMode.orThrow(
        parsed.value === "eu" ? "eu_min" : "current",
      );
      hasParams = true;
    }
  }

  const config = SevenNumberConfig.orThrow({
    yRate,
    vatRate,
    xWorkerYearly,
    xChildYearly,
    healthAdultMonthly,
    healthChildWeight,
    pensionTaxRate,
    exciseMode,
  });

  return { config, hasParams };
}

/**
 * Zakóduje nastavení kalkulačky do kompaktního query řetězce (`?y=30&dph=19`).
 * Pokud všechny parametry odpovídají výchozím pětadvacítkám, vrátí prázdný řetězec `""`.
 */
export function formatConfigToQuery(config: SevenNumberConfig): string {
  const def = DEFAULT_PETADVACITKY_CONFIG;
  const parts: string[] = [];

  const yPct = Math.round(config.yRate * 100);
  if (yPct !== Math.round(def.yRate * 100)) {
    const valid = YPercent.fromUnknown(yPct);
    if (valid.ok) parts.push(`y=${YPercentFromString.to(valid.value)}`);
  }

  const vatPct = Math.round(config.vatRate * 100);
  if (vatPct !== Math.round(def.vatRate * 100)) {
    const valid = VatPercent.fromUnknown(vatPct);
    if (valid.ok) parts.push(`dph=${VatPercentFromString.to(valid.value)}`);
  }

  if (config.xWorkerYearly !== def.xWorkerYearly) {
    const valid = XWorkerThousands.fromUnknown(
      Math.round(config.xWorkerYearly / 1_000),
    );
    if (valid.ok) parts.push(`x=${XWorkerThousandsFromString.to(valid.value)}`);
  }

  if (config.xChildYearly !== def.xChildYearly) {
    const valid = XChildThousands.fromUnknown(
      Math.round(config.xChildYearly / 1_000),
    );
    if (valid.ok) parts.push(`xd=${XChildThousandsFromString.to(valid.value)}`);
  }

  if (config.healthAdultMonthly !== def.healthAdultMonthly) {
    parts.push(
      `zp=${HealthAdultMonthlyFromString.to(config.healthAdultMonthly)}`,
    );
  }

  const zpdPct = Math.round(config.healthChildWeight * 100);
  if (zpdPct !== Math.round(def.healthChildWeight * 100)) {
    const valid = HealthChildPercent.fromUnknown(zpdPct);
    if (valid.ok) {
      parts.push(`zpd=${HealthChildPercentFromString.to(valid.value)}`);
    }
  }

  const penPct = Math.round(config.pensionTaxRate * 100);
  if (penPct !== Math.round(def.pensionTaxRate * 100)) {
    const valid = PensionTaxPercent.fromUnknown(penPct);
    if (valid.ok) {
      parts.push(`duchodova=${PensionTaxPercentFromString.to(valid.value)}`);
    }
  }

  if (config.exciseMode !== def.exciseMode) {
    const token = ExciseQueryValue.orThrow(
      config.exciseMode === "eu_min" ? "eu" : "current",
    );
    parts.push(`spotrebni=${token}`);
  }

  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
