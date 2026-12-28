// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Jediný zdroj pravdy pro blokové markery v Markdownu článků (`<!-- TOKEN -->`).
 */

import { union } from "@evolu/common";
import { DiagramId } from "./diagram-specs.ts";
import { VideoId } from "./videos.ts";

export const SpecialArticleMarker = union("GRID_TOGGLE", "TWO_POSTCARDS");
export type SpecialArticleMarker = typeof SpecialArticleMarker.Output;

export const ArticleMarker = union(SpecialArticleMarker, DiagramId, VideoId);
export type ArticleMarker = typeof ArticleMarker.Output;

/** Blokový marker v Markdownu/HTML: komentář tvořený jedním velkým identifikátorem. */
export const ARTICLE_MARKER_COMMENT_RE = /<!--\s*([A-Z][A-Z0-9_]*)\s*-->/g;

/** Samotný obsah HTML komentáře bez `<!--` a `-->` (pro HAST comment uzly). */
export const ARTICLE_MARKER_VALUE_RE = /^\s*([A-Z][A-Z0-9_]*)\s*$/;

/** Vrátí všechny blokové markery nalezené v textu (v pořadí výskytu). */
export function findArticleMarkers(text: string): string[] {
  return Array.from(text.matchAll(ARTICLE_MARKER_COMMENT_RE), (m) => m[1]);
}
