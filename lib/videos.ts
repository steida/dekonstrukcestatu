// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Jediný zdroj pravdy pro vlastní (self-hosted) videa na `media.dekonstrukcestatu.cz`.
 */

import {
  Boolean,
  NonEmptyTrimmedString100,
  PositiveInt,
  array,
  nonEmptyArray,
  object,
  optional,
  union,
} from "@evolu/common";
import {
  AnchorId,
  Bcp47Lang,
  HttpsUrl,
  IsoPartialDate,
  IsoTimestamp,
  NonEmptyTrimmedString160,
  NonEmptyTrimmedString300,
  SitePath,
  Slug,
  parseOrThrow,
} from "./types.ts";

export const MEDIA_ORIGIN: HttpsUrl = HttpsUrl.orThrow(
  "https://media.dekonstrukcestatu.cz",
);

export const BITCOINOVY_MAXIMALISMUS_30S_PATH: SitePath = SitePath.orThrow(
  "/media/bitcoinovy-maximalismus-30s",
);

export const KEYNES_VS_HAYEK_PATH: SitePath = SitePath.orThrow(
  "/media/keynes-vs-hayek",
);

export const KEYNES_VS_HAYEK_PERMISSION_URL: HttpsUrl = HttpsUrl.orThrow(
  "https://x.com/JohnPapola/status/2137051852067967039",
);

export const VideoSource = object({
  file: NonEmptyTrimmedString100,
  /** Přesný MIME typ včetně `codecs` ověřených přes `ffprobe`. */
  type: NonEmptyTrimmedString100,
});
export type VideoSource = typeof VideoSource.Output;

export const VideoTrack = object({
  file: NonEmptyTrimmedString100,
  srcLang: Bcp47Lang,
  label: NonEmptyTrimmedString100,
  isDefault: optional(Boolean),
});
export type VideoTrack = typeof VideoTrack.Output;

export const VideoLink = object({
  label: NonEmptyTrimmedString100,
  href: HttpsUrl,
});
export type VideoLink = typeof VideoLink.Output;

export const VideoId = union(
  "VIDEO_BITCOINOVY_MAXIMALISMUS_30S",
  "VIDEO_KEYNES_HAYEK_1",
  "VIDEO_KEYNES_HAYEK_2",
);
export type VideoId = typeof VideoId.Output;

export const VideoSpec = object({
  id: VideoId,
  slug: Slug,
  anchorId: AnchorId,
  title: NonEmptyTrimmedString160,
  description: NonEmptyTrimmedString300,
  /** Délka videa pro zobrazení v popisku (např. `"0:32"`, `"8:42"`). */
  durationLabel: NonEmptyTrimmedString100,
  durationSeconds: PositiveInt,
  /** ISO 8601 délka pro `VideoObject.duration` (např. `"PT32S"`). */
  durationIso: NonEmptyTrimmedString100,
  /** První zveřejnění videa s časovou zónou pro `VideoObject.uploadDate`. */
  uploadDate: IsoTimestamp,
  /** Datum vzniku nahrávky/přednášky pro `VideoObject.dateCreated`. */
  dateCreated: IsoPartialDate,
  inLanguage: Bcp47Lang,
  /** Zda zapnout první titulkovou stopu při prvním stisku Play (u cizojazyčných videí). */
  autoShowCaptions: Boolean,
  /** Zdroje v pořadí priority (AV1 první, H.264 druhý). */
  sources: nonEmptyArray(array(VideoSource)),
  poster: NonEmptyTrimmedString100,
  ogImage: NonEmptyTrimmedString100,
  posterAlt: NonEmptyTrimmedString300,
  /** Povinná primární titulková stopa (`<track kind="captions">`). */
  captionTrack: VideoTrack,
  /** Volitelné další jazykové stopy (např. anglické titulky jako druhá stopa). */
  extraTracks: optional(nonEmptyArray(array(VideoTrack))),
  creditText: NonEmptyTrimmedString300,
  /** Volitelný odkaz na svolení autorů (zobrazí se za `creditText`). */
  permission: optional(VideoLink),
  /** Volitelný kredit k titulkům (zobrazí se za `·`). */
  subtitlesCredit: optional(NonEmptyTrimmedString160),
  origin: optional(VideoLink),
  /** Volitelný název původního autora videa (jinak Daniel Steigerwald). */
  creatorName: optional(NonEmptyTrimmedString160),
  creatorUrl: optional(HttpsUrl),
  /** Volitelná cesta samostatné stránky videa na webu. */
  pagePath: optional(SitePath),
});
export type VideoSpec = typeof VideoSpec.Output;

export function videoAssetUrl(slug: Slug, file: string): HttpsUrl {
  return HttpsUrl.orThrow(`${MEDIA_ORIGIN}/${slug}/${file}`);
}

export function videoSubtitlePath(slug: Slug, file: string): string {
  return `/subtitles/${slug}/${file}`;
}

export const VIDEO_BITCOINOVY_MAXIMALISMUS_30S: VideoSpec = parseOrThrow(
  VideoSpec,
  {
    id: "VIDEO_BITCOINOVY_MAXIMALISMUS_30S",
    slug: "bitcoinovy-maximalismus-30s",
    anchorId: "bitcoinovy-maximalismus-30s",
    title: "Bitcoinový maximalismus ve 30 vteřinách",
    description:
      "Archivní 30vteřinový sestřih z přednášky Daniela Steigerwalda v Paralelní Polis (2018) o bitcoinovém maximalismu, „kryptoměnách“, altcoinech a shitcoinech.",
    durationLabel: "0:32",
    durationSeconds: 32,
    durationIso: "PT32S",
    uploadDate: "2018-04-17T00:00:00+02:00",
    dateCreated: "2018",
    inLanguage: "cs",
    autoShowCaptions: false,
    sources: [
      {
        file: "video.mp4",
        type: 'video/mp4; codecs="avc1.64001F, mp4a.40.2"',
      },
    ],
    poster: "poster.webp",
    ogImage: "og.jpg",
    posterAlt:
      "Daniel Steigerwald na přednášce v Paralelní Polis ukazuje na červenou tržní mapu Bitcoinu a altcoinů.",
    captionTrack: {
      file: "cs.vtt",
      srcLang: "cs",
      label: "Česky",
    },
    creditText:
      "Z přednášky Bitcoin maximalismus v Paralelní Polis (2018), sestřih Jonny",
    origin: {
      label: "originál",
      href: "https://www.youtube.com/watch?v=uTpGTBdUrgE",
    },
    pagePath: BITCOINOVY_MAXIMALISMUS_30S_PATH,
  },
  "VIDEO_BITCOINOVY_MAXIMALISMUS_30S",
);

export const VIDEO_KEYNES_HAYEK_1: VideoSpec = parseOrThrow(
  VideoSpec,
  {
    id: "VIDEO_KEYNES_HAYEK_1",
    slug: "keynes-vs-hayek-1",
    anchorId: "fear-the-boom-and-bust",
    title: "Fear the Boom and Bust: Keynes vs. Hayek",
    description:
      "První rapový souboj Johna Maynarda Keynese a Friedricha A. Hayeka o hospodářských cyklech, nízkých úrokových sazbách a vládních stimulech (EconStories, 2010, české titulky).",
    durationLabel: "6:18",
    durationSeconds: 378,
    durationIso: "PT6M18S",
    uploadDate: "2010-01-24T00:00:00+00:00",
    dateCreated: "2010",
    inLanguage: "en",
    autoShowCaptions: true,
    sources: [
      {
        file: "video-av1.mp4",
        type: 'video/mp4; codecs="av01.0.05M.08, mp4a.40.2"',
      },
      {
        file: "video.mp4",
        type: 'video/mp4; codecs="avc1.4D401F, mp4a.40.2"',
      },
    ],
    poster: "poster.webp",
    ogImage: "og.jpg",
    posterAlt:
      "Friedrich Hayek a John Maynard Keynes před otočnými dveřmi hotelu v klipu Fear the Boom and Bust.",
    captionTrack: {
      file: "cs.vtt",
      srcLang: "cs",
      label: "Česky",
      isDefault: true,
    },
    extraTracks: [
      {
        file: "en.vtt",
        srcLang: "en",
        label: "English",
      },
    ],
    creditText: "EconStories (Papola, Roberts)",
    permission: {
      label: "se svolením autorů",
      href: KEYNES_VS_HAYEK_PERMISSION_URL,
    },
    subtitlesCredit: "titulky Dekonstrukce státu",
    origin: {
      label: "originál",
      href: "https://www.youtube.com/watch?v=d0nERTFo-Sk",
    },
    creatorName: "EconStories / Emergent Order (John Papola & Russ Roberts)",
    creatorUrl: "https://www.youtube.com/watch?v=d0nERTFo-Sk",
    pagePath: KEYNES_VS_HAYEK_PATH,
  },
  "VIDEO_KEYNES_HAYEK_1",
);

export const VIDEO_KEYNES_HAYEK_2: VideoSpec = parseOrThrow(
  VideoSpec,
  {
    id: "VIDEO_KEYNES_HAYEK_2",
    slug: "keynes-vs-hayek-2",
    anchorId: "fight-of-the-century",
    title: "Fight of the Century: Keynes vs. Hayek",
    description:
      "Druhé kolo rapového souboje Keynese a Hayeka o státních výdajích, válečné ekonomice a centrálním plánování (EconStories, 2011, české titulky Lukáš Kubec, úprava Dekonstrukce státu).",
    durationLabel: "8:42",
    durationSeconds: 522,
    durationIso: "PT8M42S",
    uploadDate: "2011-04-28T00:00:00+00:00",
    dateCreated: "2011",
    inLanguage: "en",
    autoShowCaptions: true,
    sources: [
      {
        file: "video-av1.mp4",
        type: 'video/mp4; codecs="av01.0.08M.08, mp4a.40.2"',
      },
      {
        file: "video.mp4",
        type: 'video/mp4; codecs="avc1.640028, mp4a.40.2"',
      },
    ],
    poster: "poster.webp",
    ogImage: "og.jpg",
    posterAlt:
      "John Maynard Keynes a Friedrich Hayek tváří v tvář na chodbě před slyšením v klipu Fight of the Century.",
    captionTrack: {
      file: "cs.vtt",
      srcLang: "cs",
      label: "Česky",
      isDefault: true,
    },
    extraTracks: [
      {
        file: "en.vtt",
        srcLang: "en",
        label: "English",
      },
    ],
    creditText: "EconStories (Papola, Roberts)",
    permission: {
      label: "se svolením autorů",
      href: KEYNES_VS_HAYEK_PERMISSION_URL,
    },
    subtitlesCredit: "titulky Lukáš Kubec, úprava Dekonstrukce státu",
    origin: {
      label: "originál",
      href: "https://www.youtube.com/watch?v=GTQnarzmTOc",
    },
    creatorName: "EconStories / Emergent Order (John Papola & Russ Roberts)",
    creatorUrl: "https://www.youtube.com/watch?v=GTQnarzmTOc",
    pagePath: KEYNES_VS_HAYEK_PATH,
  },
  "VIDEO_KEYNES_HAYEK_2",
);

export const ALL_VIDEOS_BY_ID: Record<VideoId, VideoSpec> = {
  VIDEO_BITCOINOVY_MAXIMALISMUS_30S,
  VIDEO_KEYNES_HAYEK_1,
  VIDEO_KEYNES_HAYEK_2,
};
