// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Chronologický agregátor novinek napříč celým webem (`/novinky` a úvodní přehled).
 */

import {
  Boolean,
  NonEmptyTrimmedString100,
  NonEmptyTrimmedString1000,
  PositiveInt,
  brand,
  err,
  object,
  ok,
  optional,
  type TypeError,
} from "@evolu/common";
import { ALL_DOCS, STATIC_SITE_PAGES } from "./documents.ts";
import { CURATED_MEDIA } from "./media.ts";
import { formatRevisionTargetHref, REVISIONS } from "./revisions.ts";
import {
  Bcp47Lang,
  IsoTimestamp,
  NewsHref,
  NonEmptyTrimmedString160,
  PlainDateIso,
  Slug,
  YearMonthIso,
  toIsoTimestamp,
} from "./types.ts";

/** Počáteční nárazové spuštění webu (`2026-11-24` a `2026-11-25`) se slučuje do jednoho milníku. */
export const SITE_LAUNCH_END_DATE: PlainDateIso =
  PlainDateIso.orThrow("2026-11-25");

const NewsItemFields = object({
  /** Stabilní HTML `id` na `/novinky`. */
  id: Slug,
  /** Kalendářní datum (`YYYY-MM-DD`). */
  isoDate: PlainDateIso,
  /** Explicitní ISO časové razítko s časovou zónou pro chronologické řazení. */
  publishedTime: IsoTimestamp,
  /** Krátký štítek rubriky (`Esej`, `Kino`, `Fact-check`, `Média`, `Aktualizace`, `Oprava`, `Web`…). */
  kind: NonEmptyTrimmedString100,
  /** Zvýraznit štítek červeně (vyhrazeno pro `Oprava`). */
  isCorrection: optional(Boolean),
  /** Volitelný český prefix před titulkem média (např. název média mimo `titleLang`). */
  titlePrefix: optional(NonEmptyTrimmedString100),
  title: NonEmptyTrimmedString160,
  /** Volitelný BCP-47 kód jazyka, pokud `title` není česky (např. `"en"`). */
  titleLang: optional(Bcp47Lang),
  /** Volitelné věcné shrnutí (pro revize, přidaná média a spuštění webu). */
  summary: optional(NonEmptyTrimmedString1000),
  href: NewsHref,
  isExternal: optional(Boolean),
  /** Zda se položka může objevit v kompaktním 3řádkovém přehledu nad Publikacemi. */
  showOnHomepage: Boolean,
  /** Volitelné číslo GitHub issue, pokud chybu nahlásil čtenář. */
  issue: optional(PositiveInt),
});

export interface NewsItemError extends TypeError<"NewsItem"> {
  readonly id: Slug;
  readonly isoDate: PlainDateIso;
  readonly publishedTime: IsoTimestamp;
}

export const NewsItem = brand(
  "NewsItem",
  NewsItemFields,
  (item) =>
    item.publishedTime.startsWith(`${item.isoDate}T`)
      ? ok()
      : err<NewsItemError>({
          type: "NewsItem",
          id: item.id,
          isoDate: item.isoDate,
          publishedTime: item.publishedTime,
        }),
  (error) =>
    `Novinka "${error.id}" má publishedTime "${error.publishedTime}", které neodpovídá datu isoDate "${error.isoDate}".`,
  { path: ["publishedTime"] },
);
export type NewsItem = typeof NewsItem.Output;

const CZECH_MONTHS = [
  "Leden",
  "Únor",
  "Březen",
  "Duben",
  "Květen",
  "Červen",
  "Červenec",
  "Srpen",
  "Září",
  "Říjen",
  "Listopad",
  "Prosinec",
] as const;

const MAX_SLUG_LENGTH = 100;

/** Krátký deterministický FNV-1a hex suffix proti kolizi ID u více záznamů stejného média v jeden den. */
function shortStableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 6);
}

function slugifyNewsId(prefix: string, raw: string): Slug {
  const clean = raw
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  const body = clean || "home";
  const candidate = `${prefix}-${body}`;
  if (candidate.length <= MAX_SLUG_LENGTH) {
    return Slug.orThrow(candidate);
  }
  const suffix = shortStableHash(candidate);
  const truncated = candidate
    .slice(0, MAX_SLUG_LENGTH - suffix.length - 1)
    .replace(/-+$/g, "");
  return Slug.orThrow(`${truncated}-${suffix}`);
}

const SITE_LAUNCH_ITEM: NewsItem = NewsItem.orThrow({
  id: "spusteni-webu",
  isoDate: "2026-11-26",
  publishedTime: "2026-11-26T00:59:00+01:00",
  kind: "Web",
  title: "Spuštění nového webu Dekonstrukce státu",
  summary:
    "Texty z 24.–25. 11. 2026: Daňová reforma na dvě pohlednice, Doplnění #1–#9, pět studií Hall–Rabushka, Implementace pro Česko, srovnání s Chytřejšími daněmi, šestikapitolová pitva Chytřejších daní a první fact-checky.",
  href: "/publikace",
  showOnHomepage: false,
});

/**
 * Kompletní chronologický přehled nových publikací, esejů, kina, mediálních záznamů
 * a věcných revizí napříč Dekonstrukcí státu (od nejnovějších).
 */
export function getNewsFeed(): NewsItem[] {
  const docItems: NewsItem[] = ALL_DOCS.filter(
    (doc) => doc.isoDate > SITE_LAUNCH_END_DATE,
  ).map((doc) =>
    NewsItem.orThrow({
      id: slugifyNewsId("text", doc.slug),
      isoDate: doc.isoDate,
      publishedTime: toIsoTimestamp(doc.publishedTime ?? doc.isoDate),
      kind: doc.category,
      title: doc.title,
      href: doc.url,
      showOnHomepage: true,
    }),
  );

  const staticItems: NewsItem[] = STATIC_SITE_PAGES.filter(
    (page) => page.includeInRss && page.isoDate > SITE_LAUNCH_END_DATE,
  ).map((page) =>
    NewsItem.orThrow({
      id: slugifyNewsId("stranka", page.url),
      isoDate: page.isoDate,
      publishedTime: toIsoTimestamp(page.publishedTime ?? page.isoDate),
      kind: page.category ?? "Publikace",
      title: page.title,
      href: page.url,
      showOnHomepage: true,
    }),
  );

  const mediaItems: NewsItem[] = CURATED_MEDIA.flatMap((item) => {
    if (
      item.addedIsoDate === undefined ||
      item.addedIsoDate <= SITE_LAUNCH_END_DATE
    ) {
      return [];
    }
    return [
      NewsItem.orThrow({
        id: slugifyNewsId(
          "media",
          item.id ??
            `${item.addedIsoDate}-${item.outlet}-${shortStableHash(item.href)}`,
        ),
        isoDate: item.addedIsoDate,
        publishedTime: toIsoTimestamp(item.addedTime ?? item.addedIsoDate),
        kind: "Média",
        titlePrefix: item.outlet,
        title: item.title,
        ...(item.titleLang !== undefined ? { titleLang: item.titleLang } : {}),
        ...(item.note !== undefined ? { summary: item.note } : {}),
        href: item.href,
        isExternal: true,
        showOnHomepage: true,
      }),
    ];
  });

  const revisionItems: NewsItem[] = REVISIONS.map((rev) =>
    NewsItem.orThrow({
      id: rev.id,
      isoDate: rev.isoDate,
      publishedTime: rev.publishedTime,
      kind: rev.kind,
      isCorrection: rev.kind === "Oprava",
      title: rev.title,
      summary: rev.summary,
      href: formatRevisionTargetHref(rev.target),
      showOnHomepage: rev.major ?? false,
      ...(rev.issue !== undefined ? { issue: rev.issue } : {}),
    }),
  );

  return [
    ...docItems,
    ...staticItems,
    ...mediaItems,
    ...revisionItems,
    SITE_LAUNCH_ITEM,
  ].toSorted((a, b) => {
    const diff = Date.parse(b.publishedTime) - Date.parse(a.publishedTime);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Vrátí nejvýše `limit` nejnovějších položek vhodných pro úvodní stránku.
 * Slučuje opakované `Aktualizace` mířící na stejnou základní URL, aby jeden aktivně
 * upravovaný dokument nevytlačil ostatní novinky, aniž by skryl nové publikace či zásadní opravy.
 */
export function getHomepageLatestNews(limit = 3): NewsItem[] {
  if (limit <= 0) return [];
  const seenUpdateBaseUrls = new Set<string>();
  const picked: NewsItem[] = [];
  for (const item of getNewsFeed()) {
    if (!item.showOnHomepage) continue;
    if (item.kind === "Aktualizace") {
      const baseUrl = item.href.split("#")[0];
      if (seenUpdateBaseUrls.has(baseUrl)) continue;
      seenUpdateBaseUrls.add(baseUrl);
    }
    picked.push(item);
    if (picked.length >= limit) break;
  }
  if (picked.length === 0) {
    throw new Error(
      "getHomepageLatestNews(): no eligible homepage news item found",
    );
  }
  return picked;
}

export function getLatestNewsIsoDate(): PlainDateIso {
  const items = getNewsFeed();
  return items.reduce(
    (latest, item) => (item.isoDate > latest ? item.isoDate : latest),
    SITE_LAUNCH_ITEM.isoDate,
  );
}

export interface NewsMonthGroup {
  readonly key: YearMonthIso;
  readonly label: NonEmptyTrimmedString100;
  readonly items: readonly NewsItem[];
}

export function groupNewsByMonth(items: readonly NewsItem[]): NewsMonthGroup[] {
  const groups = new Map<
    YearMonthIso,
    { label: NonEmptyTrimmedString100; items: NewsItem[] }
  >();
  for (const item of items) {
    const [year, monthStr] = item.isoDate.split("-");
    const monthIndex = Number(monthStr) - 1;
    const key = YearMonthIso.orThrow(`${year}-${monthStr}`);
    const label = NonEmptyTrimmedString100.orThrow(
      `${CZECH_MONTHS[monthIndex]} ${year}`,
    );
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(key, { label, items: [item] });
    }
  }
  return [...groups.entries()].map(([key, group]) => ({
    key,
    label: group.label,
    items: group.items,
  }));
}
