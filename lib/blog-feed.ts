import { NonEmptyTrimmedString100, union } from "@evolu/common";
import {
  ALL_DOCS,
  type DocMeta,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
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

const PRIMARY_LABELS: ReadonlyMap<string, NonEmptyTrimmedString100> = new Map([
  ["Esej", label("Číst esej")],
  ["Design & stát", label("Číst esej")],
  ["Esej & forenzní audit", label("Číst esej")],
  ["Fact-check", label("Číst fact-check")],
  ["Srovnání", label("Číst srovnání")],
]);

const getPrimaryLabel = (doc: DocMeta): NonEmptyTrimmedString100 => {
  const primaryLabel = PRIMARY_LABELS.get(doc.category);
  if (!primaryLabel) {
    throw new Error(
      `Blog category "${doc.category}" of ${doc.url} has no label in PRIMARY_LABELS`,
    );
  }
  return primaryLabel;
};

/**
 * Everything published directly under `/blog/`, in the order of `ALL_DOCS`.
 * Chapters nested deeper, like the audit, are listed by their parent.
 */
export const BLOG_FEED: readonly BlogFeedEntry[] = ALL_DOCS.filter((doc) =>
  /^\/blog\/[^/]+$/.test(doc.url),
).map((doc) => ({
  doc,
  kind: doc.llmsSection === "blog-essays" ? "essay" : "series",
  primaryLabel: getPrimaryLabel(doc),
  // The only entry whose main text is one level deeper.
  links:
    doc.url === PITVA_PAQ_ESSAY.url
      ? [{ label: label("Hlavní syntéza (00)"), href: PITVA_PAQ_MAIN.url }]
      : undefined,
}));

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
