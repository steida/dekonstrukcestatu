// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Doménové Evolu Type primitivy pro datové moduly webu Dekonstrukce státu.
 *
 * Obecné typy (`HttpsUrl`, `Slug`, `Bcp47Lang`, `YearMonthIso`, `IsoPartialDate`,
 * `IsoTimestamp`) a `parseOrThrow` žijí v `utils/types.ts` a tady se jen
 * re-exportují. Všechny formátové invarianty se ověřují hned při importu modulů
 * v `lib/`.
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
  union,
  type TypeError,
} from "@evolu/common";
import { HttpsUrl, IsoTimestamp, Slug } from "../utils/types.ts";

export { PlainDateIso } from "@evolu/common";
export * from "../utils/types.ts";

// ============================================================================
// 1. ČASOVÁ RAZÍTKA PRO RSS
// ============================================================================

/** Převede {@link IsoTimestamp} nebo {@link PlainDateIso} na {@link IsoTimestamp} (výchozí 12:00 CET `+01:00`). */
export function toIsoTimestamp(
  value: IsoTimestamp | PlainDateIso,
): IsoTimestamp {
  return IsoTimestamp.is(value)
    ? value
    : IsoTimestamp.orThrow(`${value}T12:00:00+01:00`);
}

// ============================================================================
// 2. INTERNÍ CESTY, KOTVY A IDENTIFIKÁTORY WEBU
// ============================================================================

const SITE_PATH_RE =
  /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
const SITE_ASSET_PATH_RE =
  /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp|svg|avif)$/;
const ANCHOR_ID_RE = /^[A-Za-z0-9_-]+$/;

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
  (value) =>
    SITE_PATH_RE.test(value)
      ? ok()
      : err<SitePathError>({ type: "SitePath", value }),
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
  (error) =>
    `Hodnota "${error.value}" není platná interní cesta obrázku (např. "/images/og.png").`,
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
  (error) =>
    `Hodnota "${error.value}" není platné HTML id bez "#" ([A-Za-z0-9_-] bez "--").`,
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
    return SitePath.is(value.slice(0, hashIdx)) &&
      AnchorId.is(value.slice(hashIdx + 1))
      ? ok()
      : err<SiteAnchorPathError>({ type: "SiteAnchorPath", value });
  },
  (error) =>
    `Hodnota "${error.value}" není platná interní cesta s kotvou (SitePath#AnchorId).`,
);
export type SiteAnchorPath = typeof SiteAnchorPath.Output;

/** Interní odkaz na stránku webu, případně s kotvou `#id`. */
export const SiteHref = union(SitePath, SiteAnchorPath);
export type SiteHref = typeof SiteHref.Output;

/** Zdroj Open Graph obrázku: interní cesta v `public/` nebo absolutní HTTPS URL. */
export const OgImageUrl = union(SiteAssetPath, HttpsUrl);
export type OgImageUrl = typeof OgImageUrl.Output;

/** Cíl položky v přehledu `/novinky`: interní stránka (případně s kotvou) nebo externí HTTPS URL. */
export const NewsHref = union(SitePath, SiteAnchorPath, HttpsUrl);
export type NewsHref = typeof NewsHref.Output;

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
