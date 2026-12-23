// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Sdílené doménové Evolu Type primitivy pro datové moduly webu Dekonstrukce státu.
 *
 * Všechny formátové invarianty (kalendářní data, časová razítka s českým posunem,
 * interní cesty, kotvy, slugy, HTTPS URL, BCP-47 jazyky, cesty k Markdown souborům
 * a omezené délky textů) se ověřují hned při importu modulů v `lib/`.
 */

import {
  NonEmptyTrimmedString,
  PlainDateIso,
  Ratio,
  String,
  brand,
  err,
  maxLength,
  ok,
  typeErrorToIssues,
  union,
  type InferErrors,
  type TypeError,
  type TypeNode,
} from "@evolu/common";

export { PlainDateIso } from "@evolu/common";

// ============================================================================
// 0. VALIDACE KOLEKCÍ A OBJEKTŮ S ČITELNOU CESTOU K CHYBĚ
// ============================================================================

function formatIssuePath(label: string, path: readonly PropertyKey[]): string {
  let result = label;
  for (const segment of path) {
    if (typeof segment === "number") {
      result += `[${segment}]`;
    } else {
      result += `.${globalThis.String(segment)}`;
    }
  }
  return result;
}

/**
 * Validuje hodnotu podle Evolu {@link Type} se sběrem všech chyb a při selhání
 * vyhodí čitelnou zprávu s přesnou cestou ke každému neplatnému poli
 * (např. `REVISIONS[1].summary: ...`).
 */
export function parseOrThrow<T extends TypeNode>(
  type: T,
  value: NoInfer<T["Input"]>,
  label: string,
): T["Output"] {
  const result = type.fromUnknown(value, { errors: "all" });
  if (result.ok) return result.value;
  const issues = typeErrorToIssues(type, result.error as InferErrors<T>);
  const formatted = issues
    .map((issue) => `${formatIssuePath(label, issue.path)}: ${issue.message}`)
    .join("\n");
  throw new Error(formatted, { cause: result.error });
}

// ============================================================================
// 1. KALENDÁŘNÍ DATA A ČASOVÁ RAZÍTKA
// ============================================================================

const YEAR_MONTH_RE = /^\d{4}-\d{2}$/;
const ISO_YEAR_RE = /^\d{4}$/;
const ISO_TIMESTAMP_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})([+-])(\d{2}):(\d{2})$/;

export interface YearMonthIsoError extends TypeError<"YearMonthIso"> {
  readonly value: string;
}

/** Kalendářní měsíc ve formátu `YYYY-MM` (např. `"2026-12"`). */
export const YearMonthIso = brand(
  "YearMonthIso",
  String,
  (value) =>
    YEAR_MONTH_RE.test(value) && PlainDateIso.is(`${value}-01`)
      ? ok()
      : err<YearMonthIsoError>({ type: "YearMonthIso", value }),
  (error) => `Hodnota "${error.value}" není platný kalendářní měsíc ve formátu YYYY-MM.`,
);
export type YearMonthIso = typeof YearMonthIso.Output;

export interface IsoPartialDateError extends TypeError<"IsoPartialDate"> {
  readonly value: string;
}

/** Částečné nebo úplné ISO datum pro bibliografické citace (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`). */
export const IsoPartialDate = brand(
  "IsoPartialDate",
  String,
  (value) =>
    ISO_YEAR_RE.test(value) || YearMonthIso.is(value) || PlainDateIso.is(value)
      ? ok()
      : err<IsoPartialDateError>({ type: "IsoPartialDate", value }),
  (error) =>
    `Hodnota "${error.value}" není platné ISO datum citace (YYYY, YYYY-MM nebo YYYY-MM-DD).`,
);
export type IsoPartialDate = typeof IsoPartialDate.Output;

export interface IsoTimestampError extends TypeError<"IsoTimestamp"> {
  readonly value: string;
}

/**
 * Časové razítko RFC 3339 s explicitním numerickým posunem časové zóny
 * (`YYYY-MM-DDTHH:MM:SS±HH:MM`, např. `"2026-12-23T10:30:00+01:00"`).
 *
 * Zachovává český posun (`+01:00`/`+02:00`) pro RFC 822 v RSS a ověřuje skutečné
 * kalendářní datum přes {@link PlainDateIso}, rozsah času `00:00:00–23:59:59`,
 * posun `-12:00` až `+14:00` i parsovatelnost přes `Date.parse`.
 */
export const IsoTimestamp = brand(
  "IsoTimestamp",
  String,
  (value) => {
    const match = ISO_TIMESTAMP_RE.exec(value);
    if (!match) return err<IsoTimestampError>({ type: "IsoTimestamp", value });
    const [, yyyy, mm, dd, hh, min, ss, sign, tzH, tzM] = match;
    if (!PlainDateIso.is(`${yyyy}-${mm}-${dd}`)) {
      return err<IsoTimestampError>({ type: "IsoTimestamp", value });
    }
    const hour = globalThis.Number(hh);
    const minute = globalThis.Number(min);
    const second = globalThis.Number(ss);
    const tzHour = globalThis.Number(tzH);
    const tzMinute = globalThis.Number(tzM);
    const maxTzHour = sign === "-" ? 12 : 14;
    if (
      hour > 23 ||
      minute > 59 ||
      second > 59 ||
      tzMinute > 59 ||
      tzHour > maxTzHour ||
      (tzHour === maxTzHour && tzMinute > 0) ||
      globalThis.Number.isNaN(Date.parse(value))
    ) {
      return err<IsoTimestampError>({ type: "IsoTimestamp", value });
    }
    return ok();
  },
  (error) =>
    `Hodnota "${error.value}" není platné ISO časové razítko s časovou zónou (YYYY-MM-DDTHH:MM:SS±HH:MM, posun -12:00 až +14:00).`,
);
export type IsoTimestamp = typeof IsoTimestamp.Output;

/** Převede {@link IsoTimestamp} nebo {@link PlainDateIso} na {@link IsoTimestamp} (výchozí 12:00 CET `+01:00`). */
export function toIsoTimestamp(value: IsoTimestamp | PlainDateIso): IsoTimestamp {
  return IsoTimestamp.is(value) ? value : IsoTimestamp.orThrow(`${value}T12:00:00+01:00`);
}

// ============================================================================
// 2. CESTY, SLUGY, KOTVY, URL A JAZYKOVÉ KÓDY
// ============================================================================

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SITE_PATH_RE = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
const SITE_ASSET_PATH_RE =
  /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp|svg|avif)$/;
const ANCHOR_ID_RE = /^[A-Za-z0-9_-]+$/;
const HOSTNAME_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const REL_FILE_PATH_RE = /^content\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

function isValidPublicHostname(hostname: string): boolean {
  if (
    !hostname.includes(".") ||
    hostname.startsWith(".") ||
    hostname.endsWith(".") ||
    hostname.includes("..")
  ) {
    return false;
  }
  const labels = hostname.split(".");
  return (
    labels.every((label) => HOSTNAME_LABEL_RE.test(label)) &&
    !/^\d+$/.test(labels[labels.length - 1])
  );
}

function isValidBcp47Lang(value: string): boolean {
  try {
    return Intl.getCanonicalLocales(value).length === 1 && !/\s/.test(value);
  } catch {
    return false;
  }
}

export interface SlugError extends TypeError<"Slug"> {
  readonly value: string;
}

/** ASCII kebab-case identifikátor (`[a-z0-9]+(?:-[a-z0-9]+)*`, bez `--`). */
export const Slug = brand(
  "Slug",
  maxLength(100)(String),
  (value) => (SLUG_RE.test(value) ? ok() : err<SlugError>({ type: "Slug", value })),
  (error) => `Hodnota "${error.value}" není platný ASCII kebab-case slug.`,
);
export type Slug = typeof Slug.Output;

/**
 * Stabilní ASCII ID pro `Revision.id` (`#id` na `/novinky` a RSS `<guid>`)
 * a volitelné `MediaEntry.id` (stabilní kotva `#media-<id>` na `/novinky`).
 */
export const RevisionId = brand("RevisionId", Slug);
export type RevisionId = typeof RevisionId.Output;

export interface SitePathError extends TypeError<"SitePath"> {
  readonly value: string;
}

/**
 * Interní cesta stránky na webu začínající `/` bez `#`, `?`, přípony, `--` a koncového `/`
 * (kromě kořenové cesty `"/"`).
 */
export const SitePath = brand(
  "SitePath",
  maxLength(200)(String),
  (value) => (SITE_PATH_RE.test(value) ? ok() : err<SitePathError>({ type: "SitePath", value })),
  (error) =>
    `Hodnota "${error.value}" není platná interní cesta webu (začíná "/", bez "#", "?" a koncového "/").`,
);
export type SitePath = typeof SitePath.Output;

export interface SiteAssetPathError extends TypeError<"SiteAssetPath"> {
  readonly value: string;
}

/** Interní cesta statického obrázku v `public/` (např. `"/images/og-default.png"`). */
export const SiteAssetPath = brand(
  "SiteAssetPath",
  maxLength(200)(String),
  (value) =>
    SITE_ASSET_PATH_RE.test(value)
      ? ok()
      : err<SiteAssetPathError>({ type: "SiteAssetPath", value }),
  (error) => `Hodnota "${error.value}" není platná interní cesta obrázku (např. "/images/og.png").`,
);
export type SiteAssetPath = typeof SiteAssetPath.Output;

export interface AnchorIdError extends TypeError<"AnchorId"> {
  readonly value: string;
}

/** Platné HTML `id` bez `#` (`[A-Za-z0-9_-]+` bez dvojité pomlčky `--`). */
export const AnchorId = brand(
  "AnchorId",
  maxLength(250)(String),
  (value) =>
    ANCHOR_ID_RE.test(value) && !value.includes("--")
      ? ok()
      : err<AnchorIdError>({ type: "AnchorId", value }),
  (error) => `Hodnota "${error.value}" není platné HTML id bez "#" ([A-Za-z0-9_-] bez "--").`,
);
export type AnchorId = typeof AnchorId.Output;

export interface SiteAnchorPathError extends TypeError<"SiteAnchorPath"> {
  readonly value: string;
}

/** Interní cesta stránky s kotvou (`SitePath#AnchorId`, např. `"/danova-reforma/doplneni#3"`). */
export const SiteAnchorPath = brand(
  "SiteAnchorPath",
  maxLength(451)(String),
  (value) => {
    const hashIdx = value.indexOf("#");
    if (hashIdx === -1 || value.indexOf("#", hashIdx + 1) !== -1) {
      return err<SiteAnchorPathError>({ type: "SiteAnchorPath", value });
    }
    return SitePath.is(value.slice(0, hashIdx)) && AnchorId.is(value.slice(hashIdx + 1))
      ? ok()
      : err<SiteAnchorPathError>({ type: "SiteAnchorPath", value });
  },
  (error) => `Hodnota "${error.value}" není platná interní cesta s kotvou (SitePath#AnchorId).`,
);
export type SiteAnchorPath = typeof SiteAnchorPath.Output;

/** Interní odkaz na stránku webu, případně s kotvou `#id`. */
export const SiteHref = union(SitePath, SiteAnchorPath);
export type SiteHref = typeof SiteHref.Output;

export interface HttpsUrlError extends TypeError<"HttpsUrl"> {
  readonly value: string;
}

/**
 * Platná absolutní veřejná `https://...` URL ověřená přes `new URL(value)`
 * bez bílých znaků, zpětných lomítek, přihlašovacích údajů a neplatného hostitele.
 */
export const HttpsUrl = brand(
  "HttpsUrl",
  maxLength(2048)(NonEmptyTrimmedString),
  (value) => {
    if (!value.startsWith("https://") || /[\s\\]/.test(value)) {
      return err<HttpsUrlError>({ type: "HttpsUrl", value });
    }
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" &&
        parsed.username === "" &&
        parsed.password === "" &&
        isValidPublicHostname(parsed.hostname)
        ? ok()
        : err<HttpsUrlError>({ type: "HttpsUrl", value });
    } catch {
      return err<HttpsUrlError>({ type: "HttpsUrl", value });
    }
  },
  (error) => `Hodnota "${error.value}" není platná veřejná HTTPS URL.`,
);
export type HttpsUrl = typeof HttpsUrl.Output;

/** Zdroj Open Graph obrázku: interní cesta v `public/` nebo absolutní HTTPS URL. */
export const OgImageUrl = union(SiteAssetPath, HttpsUrl);
export type OgImageUrl = typeof OgImageUrl.Output;

/** Cíl položky v přehledu `/novinky`: interní stránka (případně s kotvou) nebo externí HTTPS URL. */
export const NewsHref = union(SitePath, SiteAnchorPath, HttpsUrl);
export type NewsHref = typeof NewsHref.Output;

export interface Bcp47LangError extends TypeError<"Bcp47Lang"> {
  readonly value: string;
}

/** BCP-47 jazykový tag (např. `"en"`, `"cs"`, `"cs-CZ"`), ověřený přes `Intl.getCanonicalLocales`. */
export const Bcp47Lang = brand(
  "Bcp47Lang",
  maxLength(35)(NonEmptyTrimmedString),
  (value) => (isValidBcp47Lang(value) ? ok() : err<Bcp47LangError>({ type: "Bcp47Lang", value })),
  (error) => `Hodnota "${error.value}" není platný BCP-47 kód jazyka (např. "en", "cs").`,
);
export type Bcp47Lang = typeof Bcp47Lang.Output;

export interface RelFilePathError extends TypeError<"RelFilePath"> {
  readonly value: string;
}

/** Relativní cesta k Markdown souboru uvnitř `web/content/` (např. `"content/blog/clanek.md"`). */
export const RelFilePath = brand(
  "RelFilePath",
  maxLength(200)(String),
  (value) =>
    REL_FILE_PATH_RE.test(value) ? ok() : err<RelFilePathError>({ type: "RelFilePath", value }),
  (error) =>
    `Hodnota "${error.value}" není platná relativní cesta k Markdown souboru (content/.../*.md).`,
);
export type RelFilePath = typeof RelFilePath.Output;

/** Priorita URL v `sitemap.xml` v rozmezí `0..1`. */
export const SitemapPriority = brand("SitemapPriority", Ratio);
export type SitemapPriority = typeof SitemapPriority.Output;

// ============================================================================
// 3. OMEZENÉ TEXTOVÉ ŘETĚZCE PRO ČESKÁ METADATA
// ============================================================================

/** Neprázdný oříznutý text do 160 znaků (titulky článků, stránek, mediálních záznamů a revizí). */
export const NonEmptyTrimmedString160 = maxLength(160)(NonEmptyTrimmedString);
export type NonEmptyTrimmedString160 = typeof NonEmptyTrimmedString160.Output;

/** Neprázdný oříznutý text do 300 znaků (popisky, poznámky a alt texty OG obrázků). */
export const NonEmptyTrimmedString300 = maxLength(300)(NonEmptyTrimmedString);
export type NonEmptyTrimmedString300 = typeof NonEmptyTrimmedString300.Output;
