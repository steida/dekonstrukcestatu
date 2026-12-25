import { NonEmptyTrimmedString100, union } from "@evolu/common";
import {
  DANE_TYPOGRAFIE_DOC,
  DANOVA_PASMA_DOC,
  type DocMeta,
  FILMOVE_POBIDKY_MUSK_PANEK_DOC,
  PITVA_PAQ_DANOVY_RAJ,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_IROZHLAS,
  PITVA_PAQ_MAIN,
  PITVA_PAQ_SVARCSYSTEM,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SPRAVEDLIVE_DANE_DOC,
  SROVNANI_REFOREM_DOC,
} from "./documents.ts";
import type { SitePath } from "./types.ts";

export interface BlogFeedLink {
  readonly label: NonEmptyTrimmedString100;
  readonly href: SitePath;
}

export const BlogFeedKind = union("essay", "series");
export type BlogFeedKind = typeof BlogFeedKind.Output;

export interface BlogFeedEntry {
  readonly doc: DocMeta;
  readonly kind: BlogFeedKind;
  readonly primaryLabel: NonEmptyTrimmedString100;
  readonly links?: readonly BlogFeedLink[];
}

const label = (value: string): NonEmptyTrimmedString100 =>
  NonEmptyTrimmedString100.orThrow(value);

export const BLOG_FEED: readonly BlogFeedEntry[] = [
  {
    doc: SPRAVEDLIVE_DANE_DOC,
    kind: "essay",
    primaryLabel: label("Číst esej"),
  },
  {
    doc: DANOVA_PASMA_DOC,
    kind: "essay",
    primaryLabel: label("Číst esej"),
  },
  {
    doc: FILMOVE_POBIDKY_MUSK_PANEK_DOC,
    kind: "essay",
    primaryLabel: label("Číst esej"),
  },
  {
    doc: PROC_STAT_DANI_UZ_ZDANENE_DOC,
    kind: "essay",
    primaryLabel: label("Číst esej"),
  },
  {
    doc: DANE_TYPOGRAFIE_DOC,
    kind: "essay",
    primaryLabel: label("Číst esej"),
  },
  {
    doc: PITVA_PAQ_SVARCSYSTEM,
    kind: "series",
    primaryLabel: label("Číst fact-check"),
  },
  {
    doc: SROVNANI_REFOREM_DOC,
    kind: "essay",
    primaryLabel: label("Číst srovnání"),
  },
  {
    doc: PITVA_PAQ_IROZHLAS,
    kind: "series",
    primaryLabel: label("Číst fact-check"),
  },
  {
    doc: PITVA_PAQ_ESSAY,
    kind: "series",
    primaryLabel: label("Číst esej"),
    links: [{ label: label("Hlavní syntéza (00)"), href: PITVA_PAQ_MAIN.url }],
  },
  {
    doc: PITVA_PAQ_DANOVY_RAJ,
    kind: "series",
    primaryLabel: label("Číst fact-check"),
  },
];

export const BLOG_ESSAYS: readonly DocMeta[] = BLOG_FEED.filter(
  (entry) => entry.kind === "essay",
).map((entry) => entry.doc);

export function getBlogEssayNeighbors(currentUrl: SitePath): {
  newer?: DocMeta;
  older?: DocMeta;
} {
  const index = BLOG_ESSAYS.findIndex((doc) => doc.url === currentUrl);
  if (index === -1) {
    throw new Error(
      `Blog essay URL "${currentUrl}" not found in BLOG_FEED (kind: "essay")`,
    );
  }
  return {
    newer: index > 0 ? BLOG_ESSAYS[index - 1] : undefined,
    older: index < BLOG_ESSAYS.length - 1 ? BLOG_ESSAYS[index + 1] : undefined,
  };
}
