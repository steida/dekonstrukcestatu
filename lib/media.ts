// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Kurátorovaný přehled nadcházejících přednášek a vybraných mediálních vystoupení.
 */

import {
  Boolean,
  NonEmptyTrimmedString100,
  NonEmptyTrimmedString1000,
  array,
  brand,
  err,
  nonEmptyArray,
  object,
  ok,
  optional,
  type TypeError,
} from "@evolu/common";
import {
  Bcp47Lang,
  HttpsUrl,
  IsoTimestamp,
  NewsHref,
  NonEmptyTrimmedString160,
  NonEmptyTrimmedString300,
  PlainDateIso,
  RevisionId,
  Slug,
  parseOrThrow,
} from "./types.ts";
import { BITCOINOVY_MAXIMALISMUS_30S_PATH } from "./videos.ts";

export const UpcomingTalk = object({
  id: Slug,
  label: NonEmptyTrimmedString100,
  whenWhere: NonEmptyTrimmedString100,
  title: NonEmptyTrimmedString160,
  annotation: NonEmptyTrimmedString1000,
});
export type UpcomingTalk = typeof UpcomingTalk.Output;

export const UPCOMING_TALKS: readonly UpcomingTalk[] = parseOrThrow(
  array(UpcomingTalk),
  [
    {
      id: "dekonstrukce-statu",
      label: "Přednáška",
      whenWhere: "Čas a místo upřesním",
      title: "Dekonstrukce státu",
      annotation:
        "Dekonstrukce státu je návod na to, jak udělat český stát nejjednodušší, nejspravedlivější a nejdemokratičtější, jak jen to lze (ale ne víc). Když už stát nemůžeme zrušit, tak ať alespoň co nejméně škodí. Současný stát je nesmírně složitý a nespravedlivý, a demokracie se tomu neofeudalismu říká jen proto, že ústavní právníci a politologové skutečnou demokracii ještě neviděli. Teorie, proč je současný stát bližší feudalismu než demokracii, bude jen trochu na začátku. Zbytek bude ryze praktický návod.",
    },
  ],
  "UPCOMING_TALKS",
);

export const MediaExtra = object({
  label: NonEmptyTrimmedString100,
  href: NewsHref,
  /** Přístupný název pro čtečky obrazovky, když viditelný text záměrně nedopovídá cíl. */
  ariaLabel: optional(NonEmptyTrimmedString160),
  /** Vizuálně splyne s okolním textem poznámky; odkaz se projeví až při najetí myší. */
  subtle: optional(Boolean),
});
export type MediaExtra = typeof MediaExtra.Output;

const MediaEntryFields = object({
  /** Volitelné stabilní ASCII ID (doporučené při více vystoupeních ve stejném médiu v jeden den). */
  id: optional(RevisionId),
  outlet: NonEmptyTrimmedString100,
  date: NonEmptyTrimmedString100,
  dateIso: PlainDateIso,
  /** Volitelné datum (`YYYY-MM-DD`) přidání záznamu na web (vstupuje do `/novinky` a RSS). */
  addedIsoDate: optional(PlainDateIso),
  /** Volitelné ISO časové razítko s časovou zónou pro RSS a řazení v rámci dne (vyžaduje `addedIsoDate`). */
  addedTime: optional(IsoTimestamp),
  /** Volitelné přepsání zařazení do RSS při vyplněném `addedIsoDate` (výchozí `true`). */
  includeInRss: optional(Boolean),
  title: NonEmptyTrimmedString160,
  titleLang: optional(Bcp47Lang),
  href: HttpsUrl,
  note: optional(NonEmptyTrimmedString300),
  extras: optional(nonEmptyArray(array(MediaExtra))),
});

export interface MediaEntryError extends TypeError<"MediaEntry"> {
  readonly outlet: NonEmptyTrimmedString100;
  readonly reason:
    | "MissingAddedIsoDateForAddedTime"
    | "AddedTimeDateMismatch"
    | "MissingAddedIsoDateForIncludeInRss";
}

export const MediaEntry = brand(
  "MediaEntry",
  MediaEntryFields,
  (entry) => {
    if (entry.addedTime !== undefined) {
      if (entry.addedIsoDate === undefined) {
        return err<MediaEntryError>({
          type: "MediaEntry",
          outlet: entry.outlet,
          reason: "MissingAddedIsoDateForAddedTime",
        });
      }
      if (!entry.addedTime.startsWith(`${entry.addedIsoDate}T`)) {
        return err<MediaEntryError>({
          type: "MediaEntry",
          outlet: entry.outlet,
          reason: "AddedTimeDateMismatch",
        });
      }
    }
    if (entry.includeInRss !== undefined && entry.addedIsoDate === undefined) {
      return err<MediaEntryError>({
        type: "MediaEntry",
        outlet: entry.outlet,
        reason: "MissingAddedIsoDateForIncludeInRss",
      });
    }
    return ok();
  },
  (error) => {
    switch (error.reason) {
      case "MissingAddedIsoDateForAddedTime":
        return `Mediální záznam "${error.outlet}" má addedTime bez vyplněného addedIsoDate.`;
      case "AddedTimeDateMismatch":
        return `Mediální záznam "${error.outlet}" má addedTime s jiným datem než addedIsoDate.`;
      case "MissingAddedIsoDateForIncludeInRss":
        return `Mediální záznam "${error.outlet}" má includeInRss bez vyplněného addedIsoDate.`;
    }
  },
);
export type MediaEntry = typeof MediaEntry.Output;

export const CURATED_MEDIA: readonly MediaEntry[] = parseOrThrow(
  array(MediaEntry),
  [
    {
      outlet: "DVTV",
      date: "23. 11. 2026",
      dateIso: "2026-11-23",
      title:
        "Ostrý duel o daních: 30 miliard lze vybrat na nemovitostech, říká Vilím. Dopadne to na chudé, namítá Steigerwald",
      href: "https://www.dvtv.cz/videos/ostry-duel-o-danich-30-miliard-lze-vybrat-na-nemovitostech-rika-vilim-dopadne-to-na-chude-namita-steigerwald",
      note: "Duel s Petrem Vilímem (PAQ Research) o daních z nemovitostí a dvou pohlednicích.",
      extras: [
        {
          label: "YouTube Short",
          href: "https://www.youtube.com/shorts/GMK17Se8nHQ",
        },
      ],
    },
    {
      outlet: "CryptoByte 2025",
      date: "zveřejněno 5. 6. 2025",
      dateIso: "2025-06-05",
      title: "Daniel Steigerwald – Dekonstrukce státu",
      href: "https://www.youtube.com/watch?v=3HoOah2oke0",
      note: "Konferenční přednáška o složitosti státu a o tom, jak jej postupně dekonstruovat.",
    },
    {
      outlet: "Kryptoplebs #1",
      date: "10. 3. 2025",
      dateIso: "2025-03-10",
      title: "Stát nám nepatří a je třeba ho dekonstruovat",
      href: "https://www.youtube.com/watch?v=LgKVYDQW_OE",
      note: "Rozhovor s Janem Kohoutem (Johnny the Bitcoiner).",
    },
    {
      outlet: "ChainCamp 2024",
      date: "zveřejněno 24. 10. 2024",
      dateIso: "2024-10-24",
      title: "Emigrace je možnost, ale není to řešení",
      href: "https://www.youtube.com/watch?v=gpHkdjt66J0",
      note: "Proč útěk ze země neřeší příčinu složitosti státu.",
    },
    {
      outlet: "BTC Prague 2024 Keynote (EN)",
      date: "zveřejněno 21. 6. 2024",
      dateIso: "2024-06-21",
      title: "Bitcoin: The End Game",
      titleLang: "en",
      href: "https://www.youtube.com/watch?v=PxHpruxr82Y",
      note: "Hlavní přednáška o zdravých penězích a motivacích států.",
    },
    {
      outlet: "BTC Prague 2023 (CZ)",
      date: "zveřejněno 26. 7. 2023",
      dateIso: "2023-07-26",
      title: "Slabiny a rizika bitcoinu",
      href: "https://www.youtube.com/watch?v=45ympdflZjI",
      note: "Kritický pohled na limity a rizika Bitcoinu.",
      extras: [
        {
          label: "A ještě kritičtější o…",
          ariaLabel: "A ještě kritičtější o kryptoměnách – 30sekundové video",
          href: BITCOINOVY_MAXIMALISMUS_30S_PATH,
          subtle: true,
        },
      ],
    },
    {
      outlet: "Letní škola Občanského institutu",
      date: "zveřejněno 6. 2. 2022",
      dateIso: "2022-02-06",
      title: "Demonopolizace",
      href: "https://www.youtube.com/watch?v=uAfFLU-WvJo",
      note: "Přednáška o demonopolizaci státních agend.",
    },
    {
      outlet: "ChainCamp 2020",
      date: "zveřejněno 28. 9. 2020",
      dateIso: "2020-09-28",
      title: "Dekonstrukce státu",
      href: "https://www.youtube.com/watch?v=jclUOz9h4rc",
      note: "Úvodní přednáška představující myšlenku dekonstrukce státu.",
    },
  ],
  "CURATED_MEDIA",
);
