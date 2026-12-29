import type { Element, ElementContent, Root, Text } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { getSingletonHighlighter, type Highlighter } from "shiki";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import {
  czechNbsp,
  rehypeCzechNbsp,
  rehypeHyphenNowrap,
} from "./czech-typography";
import { rehypeProseStyles } from "./rehype-prose-styles";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
  wordCount: number;
  readingMinutes: number;
}

export interface RenderOptions {
  linkifyXHandles?: boolean;
  /** A standalone essay: a centered text with pull quotes. */
  essay?: boolean;
  customHeadingId?: (text: string, defaultId: string) => string;
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\uFEFF?\s*#\s+[^\n]+\n+/, "");
}

/**
 * Normalize canonical self-links to internal routes so they navigate in-tab
 * and get validated as internal links by verify-export.
 */
function normalizeSelfLinks(markdown: string): string {
  return markdown.replace(
    /\]\(https?:\/\/(?:www\.)?dekonstrukcestatu\.cz(\/[^)\s]*)?\)/gi,
    (_m, relPath: string | undefined) => `](${relPath || "/"})`,
  );
}

/**
 * Transform non-code segments of markdown while leaving fenced code blocks
 * and inline code spans completely untouched.
 */
function mapOutsideCode(
  markdown: string,
  fn: (segment: string) => string,
): string {
  const codePattern = /(```[\s\S]*?```|`[^`\n]+`)/g;
  const parts = markdown.split(codePattern);
  return parts
    .map((part, index) => (index % 2 === 1 ? part : fn(part)))
    .join("");
}

/**
 * Escape currency dollar signs ($6 200, $16 500, $544B) before remark-math so
 * monetary values are never misinterpreted as inline LaTeX math, while keeping
 * real math expressions ($5\,762{,}7...$, $19 / 1{,}08^6$, $100 \cdot (1-Y)$)
 * intact.
 */
function escapeCurrencyDollars(markdown: string): string {
  const currencyDollarRegex =
    /(?<!\\)(?<!\$)\$(?=\d{1,3}(?: \d{3})*(?:[.,]\d+)?(?:[BMK]\b)?(?=$|[\s,.;:!?)*<])(?!\s*[\\/*+\-=<>^_]))/g;

  return mapOutsideCode(markdown, (segment) =>
    segment.replace(currencyDollarRegex, "\\$"),
  );
}

const X_HANDLE_LABELS: Record<string, string> = {
  paq_research: "PAQ Research",
  idea_thinktank: "IDEA při CERGE-EI",
  petrvili: "Petr Vilím",
  petr_jansky: "Petr Janský",
  Daniel_Munich: "Daniel Münich",
};

function linkifyHandles(markdown: string): string {
  const mdLinkPattern = /(\[[^\]]*\]\([^)]*\))/g;
  return mapOutsideCode(markdown, (segment) =>
    segment
      .split(mdLinkPattern)
      .map((part, idx) =>
        idx % 2 === 1
          ? part
          : part.replace(
              /(?<![\w/.])@([A-Za-z0-9_]{2,15})\b/g,
              (_m, handle: string) => {
                const label = X_HANDLE_LABELS[handle] ?? `@${handle}`;
                return `[${label}](https://x.com/${handle})`;
              },
            ),
      )
      .join(""),
  );
}

const SPECIAL_LATIN_MAP: Record<string, string> = {
  ß: "ss",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  æ: "ae",
  œ: "oe",
  ı: "i",
};

/**
 * Converts a heading into a clean, URL-safe ASCII slug: strips Czech/European
 * diacritics, collapses non-alphanumeric runs into a single `-`, and trims
 * leading/trailing hyphens.
 */
function slugifyHeading(text: string): string {
  const normalized = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[ßøłđðþæœı]/g, (ch) => SPECIAL_LATIN_MAP[ch] ?? ch);

  return normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function rehypeAsciiSlug() {
  return () => (tree: Root) => {
    const used = new Set<string>();
    visit(tree, "element", (node: Element) => {
      if (typeof node.properties?.id === "string" && node.properties.id) {
        used.add(node.properties.id);
      }
    });

    visit(tree, "element", (node: Element) => {
      if (!/^h[1-6]$/.test(node.tagName)) return;
      if (typeof node.properties?.id === "string" && node.properties.id) return;
      const base = slugifyHeading(hastToString(node).trim()) || "sekce";
      let candidate = base;
      let suffix = 1;
      while (used.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix++;
      }
      used.add(candidate);
      node.properties = { ...node.properties, id: candidate };
    });
  };
}

function rehypeCustomHeadingIds(
  customHeadingId?: (text: string, defaultId: string) => string,
) {
  return () => (tree: Root) => {
    if (!customHeadingId) return;
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "h2" || node.tagName === "h3") {
        const currentId =
          typeof node.properties?.id === "string" ? node.properties.id : "";
        const text = hastToString(node).trim();
        const nextId = customHeadingId(text, currentId);
        if (nextId && nextId !== currentId) {
          node.properties = { ...node.properties, id: nextId };
        }
      }
    });
  };
}

function rehypeCollectToc(toc: TocItem[]) {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "h2" || node.tagName === "h3") {
        const id =
          typeof node.properties?.id === "string" ? node.properties.id : "";
        const text = czechNbsp(hastToString(node).trim());
        if (id && text) {
          toc.push({
            id,
            text,
            level: node.tagName === "h2" ? 2 : 3,
          });
        }
      }
    });
  };
}

// KaTeX may emit either the modifier letter acute (ˊ) or the acute accent (´).
const KATEX_ACUTE_COMPOSE: Record<string, string> = {
  a: "á",
  e: "é",
  ı: "í",
  i: "í",
  o: "ó",
  u: "ú",
  y: "ý",
  A: "Á",
  E: "É",
  I: "Í",
  O: "Ó",
  U: "Ú",
  Y: "Ý",
};

const KATEX_ACCENT_COMPOSE: Record<string, Record<string, string>> = {
  ˊ: KATEX_ACUTE_COMPOSE,
  "´": KATEX_ACUTE_COMPOSE,
  ˇ: {
    c: "č",
    d: "ď",
    e: "ě",
    n: "ň",
    r: "ř",
    s: "š",
    t: "ť",
    z: "ž",
    C: "Č",
    D: "Ď",
    E: "Ě",
    N: "Ň",
    R: "Ř",
    S: "Š",
    T: "Ť",
    Z: "Ž",
  },
  "˚": {
    u: "ů",
    U: "Ů",
  },
  "¨": {
    a: "ä",
    o: "ö",
    u: "ü",
    A: "Ä",
    O: "Ö",
    U: "Ü",
  },
};

function hasClass(node: Element, cls: string): boolean {
  const c = node.properties?.className;
  return Array.isArray(c) && c.includes(cls);
}

function isPlainMordSpan(node: ElementContent): node is Element {
  if (node.type !== "element" || node.tagName !== "span") return false;
  const cls = node.properties?.className;
  if (!Array.isArray(cls) || cls.length !== 1 || cls[0] !== "mord")
    return false;
  const keys = Object.keys(node.properties || {}).filter(
    (k) => k !== "className" && node.properties?.[k] !== undefined,
  );
  if (keys.length > 0) return false;
  return node.children.every((ch) => ch.type === "text");
}

function isPlainMtext(node: ElementContent): node is Element {
  if (node.type !== "element" || node.tagName !== "mtext") return false;
  const keys = Object.keys(node.properties || {}).filter(
    (k) => node.properties?.[k] !== undefined,
  );
  if (keys.length > 0) return false;
  return node.children.every((ch) => ch.type === "text");
}

function extractComposedFromKatexHtmlAccent(node: Element): string | null {
  let base = "";
  let accent = "";

  const walk = (el: Element, inAccentBody: boolean) => {
    const nextInAccentBody = inAccentBody || hasClass(el, "accent-body");
    for (const child of el.children) {
      if (child.type === "element") {
        if (child.tagName === "span" && hasClass(child, "pstrut")) continue;
        walk(child, nextInAccentBody);
      } else if (child.type === "text") {
        const val = child.value.trim();
        if (!val) continue;
        if (nextInAccentBody) {
          accent += val;
        } else {
          base += val;
        }
      }
    }
  };

  walk(node, false);
  return KATEX_ACCENT_COMPOSE[accent]?.[base] ?? null;
}

/**
 * Recompose KaTeX's decomposed Czech diacritics in both MathML (<mover accent="true">)
 * and HTML (.mord.text > .mord.accent) so screen readers and copy-paste receive
 * clean UTF-8 characters (č, ž, á, ř, š, ě, í, ů, ...) instead of split base+accent.
 */
function rehypeFixKatexCzechDiacritics() {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      // 1. MathML: replace <mover accent="true"><mtext>c</mtext><mo>ˇ</mo></mover> -> <mtext>č</mtext>
      if (node.children.length > 0) {
        let changedMathMl = false;
        for (let i = 0; i < node.children.length; i++) {
          const child = node.children[i];
          if (
            child.type === "element" &&
            child.tagName === "mover" &&
            String(child.properties?.accent) === "true" &&
            child.children.length === 2 &&
            child.children[0].type === "element" &&
            child.children[0].tagName === "mtext" &&
            child.children[1].type === "element" &&
            child.children[1].tagName === "mo"
          ) {
            const base = hastToString(child.children[0]);
            const accent = hastToString(child.children[1]);
            const composed = KATEX_ACCENT_COMPOSE[accent]?.[base];
            if (composed) {
              node.children[i] = {
                type: "element",
                tagName: "mtext",
                properties: {},
                children: [{ type: "text", value: composed }],
              };
              changedMathMl = true;
            }
          }
        }
        if (changedMathMl) {
          const merged: ElementContent[] = [];
          for (const child of node.children) {
            const prev = merged[merged.length - 1];
            if (prev && isPlainMtext(prev) && isPlainMtext(child)) {
              prev.children = [
                {
                  type: "text",
                  value: hastToString(prev) + hastToString(child),
                },
              ];
            } else {
              merged.push(child);
            }
          }
          node.children = merged;
        }
      }

      // 2. Visual KaTeX HTML: inside <span class="mord text">, recompose <span class="mord accent">
      if (
        node.tagName === "span" &&
        hasClass(node, "mord") &&
        hasClass(node, "text")
      ) {
        let changedHtml = false;
        for (let i = 0; i < node.children.length; i++) {
          const child = node.children[i];
          if (
            child.type === "element" &&
            child.tagName === "span" &&
            hasClass(child, "mord") &&
            (hasClass(child, "accent") || hasClass(child, "katex-accent"))
          ) {
            const composed = extractComposedFromKatexHtmlAccent(child);
            if (composed) {
              node.children[i] = {
                type: "element",
                tagName: "span",
                properties: { className: ["mord"] },
                children: [{ type: "text", value: composed }],
              };
              changedHtml = true;
            }
          }
        }
        if (changedHtml) {
          const merged: ElementContent[] = [];
          for (const child of node.children) {
            const prev = merged[merged.length - 1];
            if (prev && isPlainMordSpan(prev) && isPlainMordSpan(child)) {
              prev.children = [
                {
                  type: "text",
                  value: hastToString(prev) + hastToString(child),
                },
              ];
            } else {
              merged.push(child);
            }
          }
          node.children = merged;
        }
      }
    });
  };
}

function makeUniqueRegionLabel(
  base: string,
  used: Map<string, number>,
): string {
  const count = (used.get(base) ?? 0) + 1;
  used.set(base, count);
  return count === 1 ? base : `${base} (${count})`;
}

/**
 * Make display math blocks (.katex-display) keyboard-scrollable regions with
 * unique contextual aria-labels (WCAG 2.1 SC 2.1.1).
 */
function rehypeAccessibleKatexDisplay() {
  return () => (tree: Root) => {
    let currentHeading = "";
    const usedLabels = new Map<string, number>();

    visit(tree, "element", (node: Element) => {
      if (
        node.tagName === "h2" ||
        node.tagName === "h3" ||
        node.tagName === "h4" ||
        node.tagName === "h5"
      ) {
        currentHeading = hastToString(node).trim();
        return;
      }

      if (hasClass(node, "katex-display")) {
        const base = currentHeading
          ? `Matematický vzorec: ${currentHeading}`
          : "Matematický vzorec";
        node.properties = {
          ...node.properties,
          tabIndex: 0,
          role: "region",
          ariaLabel: makeUniqueRegionLabel(base, usedLabels),
        };
      }
    });
  };
}

function rehypeWrapTables() {
  return () => (tree: Root) => {
    let currentHeading = "";
    const usedLabels = new Map<string, number>();

    visit(tree, "element", (node: Element, index, parent) => {
      if (
        node.tagName === "h2" ||
        node.tagName === "h3" ||
        node.tagName === "h4" ||
        node.tagName === "h5"
      ) {
        currentHeading = hastToString(node).trim();
        return;
      }

      if (
        node.tagName === "table" &&
        parent &&
        typeof index === "number" &&
        !(
          parent.type === "element" &&
          parent.tagName === "div" &&
          parent.properties.dataGrid === "table-wrap"
        )
      ) {
        // Add scope="col" to all column headers inside <thead>, detect long-prose tables,
        // and mark tables whose 1st column holds only short index/year values (<= 8 chars)
        const headerTexts: string[] = [];
        const bodyCellLens: number[] = [];
        const firstColLens: number[] = [];
        visit(node, "element", (cell: Element) => {
          if (cell.tagName === "thead") {
            visit(cell, "element", (th: Element) => {
              if (th.tagName === "th") {
                if (!th.properties?.scope) {
                  th.properties = { ...th.properties, scope: "col" };
                }
                const text = hastToString(th).trim();
                if (text && headerTexts.length < 2) {
                  headerTexts.push(text);
                }
              }
            });
          } else if (cell.tagName === "tbody") {
            visit(cell, "element", (tr: Element) => {
              if (tr.tagName !== "tr") return;
              let seenFirstCell = false;
              for (const child of tr.children) {
                if (
                  child.type === "element" &&
                  (child.tagName === "td" || child.tagName === "th")
                ) {
                  const len = hastToString(child).trim().length;
                  if (child.tagName === "td") {
                    bodyCellLens.push(len);
                  }
                  if (!seenFirstCell) {
                    firstColLens.push(len);
                    seenFirstCell = true;
                  }
                }
              }
            });
          }
        });

        const maxCellLen =
          bodyCellLens.length > 0 ? Math.max(...bodyCellLens) : 0;
        const avgCellLen =
          bodyCellLens.length > 0
            ? bodyCellLens.reduce((sum, len) => sum + len, 0) /
              bodyCellLens.length
            : 0;
        const isProseTable = maxCellLen >= 220 && avgCellLen >= 75;
        const isNarrowFirst =
          firstColLens.length > 0 && Math.max(...firstColLens) <= 8;

        const contextName =
          currentHeading ||
          (headerTexts.length > 0 ? headerTexts.join(" / ") : "");
        const baseLabel = contextName ? `Tabulka: ${contextName}` : "Tabulka";

        const wrapper: Element = {
          type: "element",
          tagName: "div",
          data: { role: "table", narrowFirstColumn: isNarrowFirst },
          properties: {
            dataGrid: "table-wrap",
            ...(isProseTable ? { dataProse: "true" } : {}),
            tabIndex: 0,
            role: "region",
            ariaLabel: makeUniqueRegionLabel(baseLabel, usedLabels),
          },
          children: [node],
        };
        parent.children[index] = wrapper;
      }
    });
  };
}

/**
 * Binds the trailing word (keeping hyphenated compounds whole so
 * `rehypeHyphenNowrap` still keeps them whole) of a heading together with its
 * appended `#` link inside a `headingTail` span so touch devices never orphan
 * `#` onto a line of its own and desktop `position: absolute` anchors never
 * wrap onto x = 0 after formatted endings (e.g. trailing `<em>...</em>`).
 * Tails > 12 chars are a `headingTailLong` (nowrap from 24em up) so narrow
 * 320px viewports at enlarged root font sizes never overflow.
 */
function splitHeadingTailText(
  value: string,
): { before: string; tail: string } | null {
  const match = /^([\s\S]*[\s\u00A0–])?([^\s\u00A0–]+)$/.exec(value);
  if (!match?.[2]) return null;
  return { before: match[1] ?? "", tail: match[2] };
}

function makeHeadingTailSpan(
  tailNode: Element | { type: "text"; value: string },
  anchor: Element,
  tailLen: number,
): Element {
  return {
    type: "element",
    tagName: "span",
    data: { role: tailLen <= 12 ? "headingTail" : "headingTailLong" },
    properties: {},
    children: [tailNode, anchor],
  };
}

const SPLITTABLE_HEADING_INLINE = new Set(["em", "strong", "span"]);

function rehypeBindHeadingAnchorTail() {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (!/^h[2-6]$/.test(node.tagName)) return;
      const children = node.children;
      if (children.length < 2) return;
      const last = children[children.length - 1];
      if (
        last?.type !== "element" ||
        last.tagName !== "a" ||
        last.properties.ariaHidden !== "true"
      ) {
        return;
      }
      const prev = children[children.length - 2];
      if (prev?.type === "text") {
        const split = splitHeadingTailText(prev.value);
        if (!split) return;
        const tailSpan = makeHeadingTailSpan(
          { type: "text", value: split.tail },
          last,
          split.tail.length,
        );
        if (split.before) {
          prev.value = split.before;
          children[children.length - 1] = tailSpan;
        } else {
          children.splice(children.length - 2, 2, tailSpan);
        }
      } else if (prev?.type === "element") {
        if (
          SPLITTABLE_HEADING_INLINE.has(prev.tagName) &&
          prev.children.length > 0
        ) {
          const innerLast = prev.children[prev.children.length - 1];
          if (innerLast?.type === "text") {
            const split = splitHeadingTailText(innerLast.value);
            if (split) {
              if (split.before || prev.children.length > 1) {
                if (split.before) {
                  innerLast.value = split.before;
                } else {
                  prev.children.pop();
                }
                const tailInline: Element = {
                  type: "element",
                  tagName: prev.tagName,
                  properties: prev.properties ? { ...prev.properties } : {},
                  children: [{ type: "text", value: split.tail }],
                };
                children[children.length - 1] = makeHeadingTailSpan(
                  tailInline,
                  last,
                  split.tail.length,
                );
                return;
              }
              children.splice(
                children.length - 2,
                2,
                makeHeadingTailSpan(prev, last, split.tail.length),
              );
              return;
            }
          }
        }

        const prevText = hastToString(prev).trim();
        if (prevText.length > 0 && prevText.length <= 18) {
          children.splice(
            children.length - 2,
            2,
            makeHeadingTailSpan(prev, last, prevText.length),
          );
        }
      }
    });
  };
}

const CZECH_DIACRITIC_RE = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/;

const CZECH_DISQUALIFYING_WORDS = new Set([
  "jako",
  "nebo",
  "ale",
  "tak",
  "jsou",
  "neni",
  "podle",
  "pro",
  "bez",
  "mezi",
  "nad",
  "pod",
  "pak",
  "jen",
  "ani",
  "kde",
  "kdy",
  "jak",
  "tedy",
  "tuto",
  "toto",
  "tato",
  "tyto",
  "toho",
  "tomu",
  "jeho",
  "jejich",
  "cesko",
  "dane",
  "stat",
  "firmy",
  "lidi",
  "mld",
  "tis",
  "kc",
  "na",
  "se",
  "za",
  "od",
  "po",
  "ve",
  "ke",
  "ze",
  "je",
  "pri",
  "str",
  "viz",
]);

const ENGLISH_FUNCTION_WORDS = new Set([
  "the",
  "and",
  "of",
  "that",
  "with",
  "from",
  "does",
  "not",
  "have",
  "has",
  "had",
  "which",
  "their",
  "would",
  "should",
  "could",
  "these",
  "those",
  "this",
  "are",
  "was",
  "were",
  "into",
  "between",
  "under",
  "without",
  "may",
  "can",
  "cannot",
  "will",
  "is",
  "for",
  "our",
  "they",
  "them",
  "its",
  "than",
  "more",
  "less",
  "most",
  "some",
  "such",
  "been",
  "only",
  "also",
  "because",
  "whether",
  "when",
  "where",
  "what",
  "how",
  "who",
  "why",
  "below",
  "above",
  "against",
  "through",
  "while",
  "before",
  "after",
  "during",
  "must",
  "might",
  "both",
  "each",
  "other",
  "very",
  "much",
  "but",
  "all",
  "any",
  "own",
  "same",
  "no",
  "or",
  "if",
  "as",
  "by",
  "in",
  "to",
  "on",
  "at",
  "be",
  "it",
  "we",
  "do",
  "an",
  "a",
]);

const ENGLISH_STRONG_WORDS = new Set([
  "the",
  "and",
  "of",
  "that",
  "with",
  "from",
  "does",
  "not",
  "have",
  "has",
  "had",
  "which",
  "their",
  "would",
  "should",
  "could",
  "these",
  "those",
  "this",
  "are",
  "was",
  "were",
  "into",
  "between",
  "under",
  "without",
  "may",
  "cannot",
  "will",
  "for",
  "our",
  "they",
  "them",
  "its",
  "than",
  "more",
  "less",
  "most",
  "some",
  "such",
  "been",
  "only",
  "also",
  "because",
  "whether",
  "when",
  "where",
  "what",
  "how",
  "who",
  "why",
  "below",
  "above",
  "against",
  "through",
  "while",
  "must",
  "might",
  "other",
]);

function isClearlyEnglish(
  text: string,
  minWords = 5,
  minStrongMatches = 2,
): boolean {
  const cleaned = text.trim();
  if (!cleaned || CZECH_DIACRITIC_RE.test(cleaned)) return false;

  const words = cleaned.toLowerCase().match(/\b[a-z]+(?:'[a-z]+)?\b/g) || [];
  if (words.length < minWords) return false;

  for (const w of words) {
    if (CZECH_DISQUALIFYING_WORDS.has(w)) return false;
  }

  let strongHits = 0;
  const distinctFn = new Set<string>();
  for (const w of words) {
    if (ENGLISH_FUNCTION_WORDS.has(w)) distinctFn.add(w);
    if (ENGLISH_STRONG_WORDS.has(w)) strongHits++;
  }

  return strongHits >= minStrongMatches && distinctFn.size >= minStrongMatches;
}

const INLINE_QUOTE_RE = /(„[^“\n]{18,}“|“[^”\n]{18,}”)/g;

/**
 * Conservatively mark unambiguous English blockquotes, italicized English quotes/titles,
 * and inline quoted English sentences with lang="en" (WCAG 2.1 SC 3.1.2).
 */
function rehypeEnglishLanguageParts() {
  return () => (tree: Root) => {
    const walk = (node: Root | Element) => {
      if (node.type === "element") {
        if (
          node.tagName === "code" ||
          node.tagName === "pre" ||
          hasClass(node, "katex")
        ) {
          return;
        }

        const existingLang =
          typeof node.properties?.lang === "string"
            ? node.properties.lang.toLowerCase()
            : "";
        if (existingLang.startsWith("en")) {
          return;
        }

        if (node.tagName === "blockquote") {
          const text = hastToString(node);
          if (isClearlyEnglish(text, 6, 3)) {
            node.properties = { ...node.properties, lang: "en" };
            return;
          }
        }

        if (node.tagName === "em") {
          const text = hastToString(node);
          if (isClearlyEnglish(text, 4, 2)) {
            node.properties = { ...node.properties, lang: "en" };
            return;
          }
        }
      }

      if (!("children" in node) || !Array.isArray(node.children)) return;

      const nextChildren: ElementContent[] = [];
      for (const child of node.children) {
        if (
          child.type === "text" &&
          node.type === "element" &&
          (node.tagName === "p" ||
            node.tagName === "li" ||
            node.tagName === "td" ||
            node.tagName === "blockquote") &&
          INLINE_QUOTE_RE.test(child.value)
        ) {
          INLINE_QUOTE_RE.lastIndex = 0;
          let lastIndex = 0;
          let matchedAny = false;
          let match: RegExpExecArray | null;
          while ((match = INLINE_QUOTE_RE.exec(child.value)) !== null) {
            const quoted = match[0];
            if (!isClearlyEnglish(quoted, 5, 2)) continue;
            matchedAny = true;
            if (match.index > lastIndex) {
              nextChildren.push({
                type: "text",
                value: child.value.slice(lastIndex, match.index),
              } as Text);
            }
            nextChildren.push({
              type: "element",
              tagName: "span",
              properties: { lang: "en" },
              children: [{ type: "text", value: quoted }],
            });
            lastIndex = match.index + quoted.length;
          }
          if (matchedAny) {
            if (lastIndex < child.value.length) {
              nextChildren.push({
                type: "text",
                value: child.value.slice(lastIndex),
              } as Text);
            }
            continue;
          }
        }

        if (child.type === "element") {
          walk(child);
        }
        nextChildren.push(child as ElementContent);
      }

      if (node.type === "element") {
        node.children = nextChildren;
      }
    };

    walk(tree);
  };
}

const SHIKI_LIGHT_THEME = "github-light-high-contrast";
const SHIKI_DARK_THEME = "vesper";

const SHIKI_LANGS = ["css", "tsx", "ts", "html", "js", "json", "bash"] as const;

type SupportedShikiLang = (typeof SHIKI_LANGS)[number];

const SHIKI_LANG_ALIASES: Record<string, SupportedShikiLang> = {
  css: "css",
  tsx: "tsx",
  jsx: "tsx",
  ts: "ts",
  typescript: "ts",
  html: "html",
  js: "js",
  javascript: "js",
  json: "json",
  bash: "bash",
  sh: "bash",
  shell: "bash",
};

const SHIKI_LANG_LABELS: Record<string, string> = {
  css: "CSS",
  tsx: "TSX",
  jsx: "JSX",
  ts: "TypeScript",
  typescript: "TypeScript",
  html: "HTML",
  js: "JavaScript",
  javascript: "JavaScript",
  json: "JSON",
  bash: "Bash",
  sh: "Shell",
  shell: "Shell",
};

const SHIKI_PLAIN_LANGS = new Set(["text", "txt", "plaintext"]);

const SHIKI_COLOR_REPLACEMENTS: Record<string, Record<string, string>> = {
  // Lift Vesper's translucent comment gray (#8b8b8b94 -> 2.57:1) to warm dark --ink-faint (#a0988d -> 6.0:1 on #1d1b19)
  [SHIKI_DARK_THEME]: {
    "#8b8b8b94": "#a0988d",
    "#65737e": "#a0988d",
  },
};

let shikiHighlighterPromise: Promise<Highlighter> | undefined;

function getShikiHighlighter(): Promise<Highlighter> {
  shikiHighlighterPromise ??= getSingletonHighlighter({
    themes: [SHIKI_LIGHT_THEME, SHIKI_DARK_THEME],
    langs: [...SHIKI_LANGS],
  });
  return shikiHighlighterPromise;
}

function extractCodeLanguage(codeNode: Element): string {
  const cls = codeNode.properties?.className;
  if (!Array.isArray(cls)) return "";
  for (const item of cls) {
    if (typeof item === "string" && item.startsWith("language-")) {
      return item.slice("language-".length).trim().toLowerCase();
    }
  }
  return "";
}

/**
 * Build-time syntax highlighting via Shiki (zero client JS) with `light-dark()`
 * colors, a semantic container, optional `1rlh` language header bar, and
 * keyboard-accessible scroll regions.
 */
/** Number of rendered lines in a code block (Shiki renders one per "\n"). */
function countCodeLines(code: string): number {
  return code.replace(/\n+$/, "").split("\n").length;
}

function rehypeShiki() {
  return () => async (tree: Root) => {
    interface CodeTarget {
      codeNode: Element;
      parent: Root | Element;
      index: number;
      rawLang: string;
      codeText: string;
    }

    const targets: CodeTarget[] = [];

    visit(tree, "element", (node: Element, index, parent) => {
      if (
        node.tagName !== "pre" ||
        !parent ||
        typeof index !== "number" ||
        (parent.type === "element" && parent.data?.role === "codeBlock")
      ) {
        return;
      }

      const codeNode = node.children.find(
        (child): child is Element =>
          child.type === "element" && child.tagName === "code",
      );
      if (!codeNode) return;

      const rawLang = extractCodeLanguage(codeNode);
      const codeText = hastToString(codeNode)
        .replace(/\r\n/g, "\n")
        .replace(/\n$/, "");

      targets.push({
        codeNode,
        parent: parent as Root | Element,
        index,
        rawLang,
        codeText,
      });
    });

    if (targets.length === 0) return;

    const needsHighlighter = targets.some(
      (t) => t.rawLang in SHIKI_LANG_ALIASES,
    );
    const highlighter = needsHighlighter ? await getShikiHighlighter() : null;
    const usedLabels = new Map<string, number>();

    for (const target of targets) {
      const shikiLang = SHIKI_LANG_ALIASES[target.rawLang];
      const displayLabel =
        SHIKI_LANG_LABELS[target.rawLang] ??
        (target.rawLang && !SHIKI_PLAIN_LANGS.has(target.rawLang)
          ? target.rawLang.toUpperCase()
          : "");

      const baseAriaLabel = displayLabel
        ? `Ukázka kódu (${displayLabel})`
        : "Ukázka kódu";
      const ariaLabel = makeUniqueRegionLabel(baseAriaLabel, usedLabels);

      let preElement: Element;

      if (shikiLang && highlighter) {
        const shikiRoot = highlighter.codeToHast(target.codeText, {
          lang: shikiLang,
          themes: {
            light: SHIKI_LIGHT_THEME,
            dark: SHIKI_DARK_THEME,
          },
          defaultColor: "light-dark()",
          // Without two more variables with the same colors on every token.
          colorsRendering: "none",
          colorReplacements: SHIKI_COLOR_REPLACEMENTS,
          // The default limit of 500 ms per line miscolors code when the build machine is busy.
          tokenizeTimeLimit: 0,
        });

        // Shiki's codeToHast always returns a root with a single <pre>.
        const shikiPre = shikiRoot.children.find(
          (child): child is Element =>
            child.type === "element" && child.tagName === "pre",
        );
        if (!shikiPre) {
          throw new Error(`Shiki returned no <pre> for ${target.rawLang}`);
        }

        // The line count lets CSS round the block height to whole rlh.
        preElement = {
          ...shikiPre,
          properties: {
            style: `--lines:${countCodeLines(target.codeText)}`,
            tabIndex: 0,
            role: "region",
            ariaLabel,
          },
        };
      } else {
        preElement = {
          type: "element",
          tagName: "pre",
          properties: {
            style: `--lines:${countCodeLines(target.codeText)}`,
            tabIndex: 0,
            role: "region",
            ariaLabel,
          },
          children: [
            {
              type: "element",
              tagName: "code",
              properties: target.codeNode.properties,
              children: [{ type: "text", value: target.codeText }],
            },
          ],
        };
      }

      const wrapperChildren: ElementContent[] = [];
      if (displayLabel) {
        wrapperChildren.push({
          type: "element",
          tagName: "div",
          properties: { ariaHidden: "true" },
          children: [
            {
              type: "element",
              tagName: "span",
              properties: {},
              children: [{ type: "text", value: displayLabel }],
            },
          ],
        });
      }
      wrapperChildren.push(preElement);

      const wrapper: Element = {
        type: "element",
        tagName: "div",
        data: { role: "codeBlock" },
        properties: target.rawLang
          ? { dataLang: shikiLang ?? target.rawLang }
          : {},
        children: wrapperChildren,
      };

      target.parent.children[target.index] = wrapper;
    }
  };
}

const PHRASING_TAGS = new Set([
  "a",
  "abbr",
  "audio",
  "b",
  "bdi",
  "bdo",
  "br",
  "button",
  "canvas",
  "cite",
  "code",
  "data",
  "datalist",
  "del",
  "dfn",
  "em",
  "i",
  "img",
  "input",
  "ins",
  "kbd",
  "label",
  "map",
  "mark",
  "math",
  "meter",
  "noscript",
  "output",
  "picture",
  "progress",
  "q",
  "rp",
  "rt",
  "ruby",
  "s",
  "samp",
  "select",
  "slot",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "svg",
  "time",
  "u",
  "var",
  "video",
  "wbr",
]);

function isListBlockChild(node: ElementContent): boolean {
  return node.type === "element" && !PHRASING_TAGS.has(node.tagName);
}

function isIgnorableInPhrasing(node: ElementContent): boolean {
  return (
    node.type === "comment" ||
    (node.type === "text" && node.value.trim().length === 0)
  );
}

/** About one line of body text at the reading measure (56ch ≈ 70 chars). */
const SPACED_LIST_MIN_AVG_CHARS = 80;

const isListElement = (node: ElementContent): node is Element =>
  node.type === "element" && (node.tagName === "ul" || node.tagName === "ol");

const listItems = (list: Element): Element[] =>
  list.children.filter(
    (child): child is Element =>
      child.type === "element" && child.tagName === "li",
  );

/** A bare URL as link text (references), which says nothing about prose length. */
const URL_TEXT = /^(?:https?:\/\/|www\.)\S+$/i;

/**
 * Text length of an <li> without its nested lists and bare-URL link texts,
 * whitespace collapsed.
 */
function listItemOwnTextLength(item: Element): number {
  let text = "";
  const walk = (node: ElementContent) => {
    if (node.type === "text") text += node.value;
    else if (
      node.type === "element" &&
      node.tagName !== "ul" &&
      node.tagName !== "ol"
    ) {
      if (node.tagName === "a" && URL_TEXT.test(hastToString(node).trim())) {
        return;
      }
      node.children.forEach(walk);
    }
  };
  item.children.forEach(walk);
  return text.replace(/\s+/g, " ").trim().length;
}

/** Loose in Markdown (items hold <p>), or items average over a line of text. */
function listReadsAsParagraphs(list: Element): boolean {
  const items = listItems(list);
  if (items.length === 0) return false;
  const loose = items.some((item) =>
    item.children.some(
      (child) => child.type === "element" && child.tagName === "p",
    ),
  );
  if (loose) return true;
  const averageChars =
    items.reduce((sum, item) => sum + listItemOwnTextLength(item), 0) /
    items.length;
  return averageChars > SPACED_LIST_MIN_AVG_CHARS;
}

function markSpacedList(list: Element) {
  list.data = { ...list.data, role: "spacedList" };
}

/**
 * Lists of long items read as a run of paragraphs, so they get the paragraph
 * gap between items: the role `spacedList` (see `rehypeProseStyles`).
 * A list is spaced when it is loose in Markdown (items separated
 * by a blank line, so they hold <p>) or when its items average more than about
 * one line of text. Short data and definition lists stay tight. The sublists
 * of one list share a single decision (spaced if any of them qualifies), so
 * sibling items keep one rhythm. Runs before rehypeWrapCompoundListText,
 * which adds <p> to tight compound items.
 */
function rehypeMarkSpacedLists() {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element, _index, parent) => {
      if (!isListElement(node)) return;

      const isSublist = parent?.type === "element" && parent.tagName === "li";
      if (!isSublist && listReadsAsParagraphs(node)) markSpacedList(node);

      const sublists = listItems(node).flatMap((item) =>
        item.children.filter(isListElement),
      );
      if (sublists.some(listReadsAsParagraphs)) {
        sublists.forEach(markSpacedList);
      }
    });
  };
}

/**
 * In tight Markdown lists an <li> can mix direct phrasing content with a nested
 * <ul>/<ol>/<blockquote>. Such compound <li> elements have no baseline lock
 * (`liBlocks`) so the nested block is not trimmed; wrapping any phrasing run in
 * <p> keeps every line on the 1rlh grid (and removes Firefox's 0.5px
 * compound-<li> rounding drift).
 */
function rehypeWrapCompoundListText() {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "li") return;
      if (!node.children.some(isListBlockChild)) return;

      const nextChildren: ElementContent[] = [];
      let phrasing: ElementContent[] = [];

      const flushPhrasing = () => {
        const hasContent = phrasing.some(
          (child) => !isIgnorableInPhrasing(child),
        );
        if (!hasContent) {
          for (const child of phrasing) {
            if (child.type === "comment") nextChildren.push(child);
          }
          phrasing = [];
          return;
        }

        // Preserve boundary comments outside <p> and drop boundary-only whitespace.
        const leadingComments: ElementContent[] = [];
        const trailingComments: ElementContent[] = [];
        while (phrasing.length > 0 && isIgnorableInPhrasing(phrasing[0])) {
          const head = phrasing.shift()!;
          if (head.type === "comment") leadingComments.push(head);
        }
        while (
          phrasing.length > 0 &&
          isIgnorableInPhrasing(phrasing[phrasing.length - 1])
        ) {
          const tail = phrasing.pop()!;
          if (tail.type === "comment") trailingComments.unshift(tail);
        }
        if (phrasing[0]?.type === "text") {
          phrasing[0] = {
            ...phrasing[0],
            value: phrasing[0].value.replace(/^\s+/, ""),
          };
        }
        const last = phrasing[phrasing.length - 1];
        if (last?.type === "text") {
          phrasing[phrasing.length - 1] = {
            ...last,
            value: last.value.replace(/\s+$/, ""),
          };
        }
        nextChildren.push(...leadingComments);
        nextChildren.push({
          type: "element",
          tagName: "p",
          properties: {},
          children: phrasing,
        });
        nextChildren.push(...trailingComments);
        phrasing = [];
      };

      for (const child of node.children) {
        if (isListBlockChild(child)) {
          flushPhrasing();
          nextChildren.push(child);
        } else {
          phrasing.push(child);
        }
      }
      flushPhrasing();
      node.children = nextChildren;
    });
  };
}

/**
 * Prevent short inline <code> chips from breaking across lines into two
 * half-chips (e.g. `12 col`, `light-dark()`, `1rlh - 1cap`, `var(--v-1)`)
 * without putting U+00A0 inside copyable CSS tokens. Chips <= 18 chars stay
 * unbroken at all widths (320px+); 19-28 chars from 24em+; 29-46 chars
 * (inline formulas) from 40em+. Inside table cells (`td`/`th`), only short
 * numeric values with units (e.g. `+1,4 %`, `13 310 Kč`, `−7,4 mld. Kč`,
 * `str. 46`) are kept unbroken so units never orphan without widening
 * prose code chips.
 */
const TABLE_SHORT_NUMERIC_CODE_RE =
  /^(?:[+\-−≈~<>≤≥]?\s*\d[\d\s.,/–-]*\s*(?:%|‰|Kč(?:\/[a-záčďéěíňóřšťúůýž]+)?|EUR|USD|€|mld\.|mil\.|tis\.|bil\.|p\.\s*b\.)(?:\s*(?:Kč|EUR|USD|€)(?:\/[a-záčďéěíňóřšťúůýž]+)?)?|str\.\s*\d+(?:[–-]\d+)?)$/iu;

function rehypeInlineCodeNowrap() {
  const CELL_PARENTS = new Set(["td", "th"]);
  return () => (tree: Root) => {
    const walk = (node: Root | Element, inCell: boolean) => {
      for (const child of node.children) {
        if (child.type !== "element") continue;
        if (child.tagName === "pre") continue;
        if (child.tagName === "code") {
          const text = hastToString(child).trim();
          const len = text.length;
          const role = inCell
            ? len > 0 && len <= 18 && TABLE_SHORT_NUMERIC_CODE_RE.test(text)
              ? "codeNowrap"
              : null
            : len > 0 && len <= 18
              ? "codeNowrap"
              : len <= 28
                ? "codeNowrapMd"
                : len <= 46
                  ? "codeNowrapLg"
                  : null;
          if (role) child.data = { ...child.data, role };
          continue;
        }
        walk(child, inCell || CELL_PARENTS.has(child.tagName));
      }
    };
    walk(tree, false);
  };
}

function rehypeExternalLinks() {
  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "a") {
        const href = node.properties?.href;
        if (typeof href === "string" && /^https?:\/\//i.test(href)) {
          node.properties = {
            ...node.properties,
            target: "_blank",
            rel: ["noopener", "noreferrer"],
          };
          const alreadyHasHint = node.children.some(
            (child) =>
              child.type === "element" && child.data?.role === "srOnly",
          );
          if (!alreadyHasHint) {
            node.children.push({
              type: "element",
              tagName: "span",
              data: { role: "srOnly" },
              properties: {},
              children: [{ type: "text", value: " (otevře se v novém okně)" }],
            });
          }
        }
      }
    });
  };
}

const SUPERSCRIPT_TO_ASCII: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

const ASCII_TO_SUPERSCRIPT: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

const SUPERSCRIPT_RE = /[¹²³⁴⁵⁶⁷⁸⁹][⁰¹²³⁴⁵⁶⁷⁸⁹]*/g;
const LEADING_SUPERSCRIPT_RE = /^([¹²³⁴⁵⁶⁷⁸⁹][⁰¹²³⁴⁵⁶⁷⁸⁹]*)(?=\s)/;
// Skip SI/metric units (m², km², 100m², m/s², m³) and statistics (R²) on ²/³.
const UNIT_BEFORE_SQUARE_CUBE_RE = /(?:^|[\s(/„“\d])(?:[kcmd]?m|s|R)$/;
const FN_SKIP_TAGS = new Set([
  "a",
  "code",
  "pre",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "svg",
  "math",
  "script",
  "style",
]);

function decodeSuperscript(token: string): number {
  let digits = "";
  for (const ch of token) {
    digits += SUPERSCRIPT_TO_ASCII[ch] ?? "";
  }
  return Number.parseInt(digits, 10);
}

function encodeSuperscript(n: number): string {
  return String(n)
    .split("")
    .map((d) => ASCII_TO_SUPERSCRIPT[d] ?? d)
    .join("");
}

/**
 * Automatically turns plain Unicode superscript footnote markers (`¹`, `²`, …)
 * into bidirectional links whenever a document has a `## Poznámky pod čarou`
 * section, keeping `.md` source files clean for GitHub and `llms-full.txt`.
 */
function rehypeLinkFootnotes() {
  return () => (tree: Root) => {
    const headingIndex = tree.children.findIndex(
      (child) =>
        child.type === "element" &&
        child.tagName === "h2" &&
        hastToString(child).replace(/\s+/g, " ").trim() ===
          "Poznámky pod čarou",
    );
    if (headingIndex === -1) return;

    // 1. Collect footnote definition paragraphs under `## Poznámky pod čarou`.
    const definedNotes = new Map<number, Element>();
    for (let i = headingIndex + 1; i < tree.children.length; i++) {
      const node = tree.children[i];
      if (node.type !== "element") continue;
      if (node.tagName === "h2" || node.tagName === "hr") break;
      if (node.tagName !== "p") continue;

      const first = node.children[0];
      if (!first || first.type !== "text") continue;
      const match = first.value.match(LEADING_SUPERSCRIPT_RE);
      if (!match) continue;

      const num = decodeSuperscript(match[1]);
      if (!Number.isFinite(num) || definedNotes.has(num)) continue;

      node.properties = { ...node.properties, id: `fn-${num}` };
      node.data = { ...node.data, role: "footnote" };
      definedNotes.set(num, node);
    }

    if (definedNotes.size === 0) return;

    // 2. Link matching Unicode superscripts in the body before the footnotes heading.
    const refCounts = new Map<number, number>();

    const linkBodyNode = (node: Element) => {
      if (FN_SKIP_TAGS.has(node.tagName) || hasClass(node, "katex")) return;

      const nextChildren: ElementContent[] = [];
      let changed = false;

      for (const child of node.children) {
        if (child.type === "element") {
          linkBodyNode(child);
          nextChildren.push(child);
          continue;
        }
        if (child.type !== "text") {
          nextChildren.push(child);
          continue;
        }

        SUPERSCRIPT_RE.lastIndex = 0;
        if (!SUPERSCRIPT_RE.test(child.value)) {
          nextChildren.push(child);
          continue;
        }

        SUPERSCRIPT_RE.lastIndex = 0;
        let lastIndex = 0;
        let match: RegExpExecArray | null;
        let nodeChanged = false;

        while ((match = SUPERSCRIPT_RE.exec(child.value)) !== null) {
          const token = match[0];
          const num = decodeSuperscript(token);
          if (!definedNotes.has(num)) continue;

          const before = child.value.slice(0, match.index);
          if (
            (token === "²" || token === "³") &&
            UNIT_BEFORE_SQUARE_CUBE_RE.test(before)
          ) {
            continue;
          }

          nodeChanged = true;
          if (match.index > lastIndex) {
            nextChildren.push({
              type: "text",
              value: child.value.slice(lastIndex, match.index),
            });
          }

          const count = (refCounts.get(num) ?? 0) + 1;
          refCounts.set(num, count);
          const refId = count === 1 ? `fnref-${num}` : `fnref-${num}-${count}`;

          nextChildren.push({
            type: "element",
            tagName: "a",
            data: { role: "footnoteRef" },
            properties: {
              id: refId,
              href: `#fn-${num}`,
              ariaLabel: `Poznámka pod čarou ${num}`,
            },
            children: [{ type: "text", value: token }],
          });

          lastIndex = match.index + token.length;
        }

        if (nodeChanged) {
          changed = true;
          if (lastIndex < child.value.length) {
            nextChildren.push({
              type: "text",
              value: child.value.slice(lastIndex),
            });
          }
        } else {
          nextChildren.push(child);
        }
      }

      if (changed) {
        node.children = nextChildren;
      }
    };

    for (let i = 0; i < headingIndex; i++) {
      const node = tree.children[i];
      if (node.type === "element") {
        linkBodyNode(node);
      }
    }

    // 3. Append back-links (`↩︎`) to every footnote that was referenced in the body.
    for (const [num, noteEl] of definedNotes) {
      const count = refCounts.get(num) ?? 0;
      if (count === 0) continue;

      for (let k = 1; k <= count; k++) {
        const targetId = k === 1 ? `fnref-${num}` : `fnref-${num}-${k}`;
        const label =
          count === 1
            ? `Zpět k textu (poznámka ${num})`
            : `Zpět k textu (poznámka ${num}, výskyt ${k})`;
        const glyph =
          count === 1 ? "↩\uFE0E" : `↩\uFE0E${encodeSuperscript(k)}`;

        noteEl.children.push({ type: "text", value: "\u00A0" });
        noteEl.children.push({
          type: "element",
          tagName: "a",
          data: { role: "footnoteBack" },
          properties: {
            href: `#${targetId}`,
            dataPrint: "none",
            ariaLabel: label,
          },
          children: [{ type: "text", value: glyph }],
        });
      }
    }
  };
}

function countPlainWords(markdown: string): number {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Strips reference-only sections (`## Poznámky pod čarou`, `## Zdroje`) for reading-time estimation. */
function stripReferenceSections(markdown: string): string {
  return markdown.replace(
    /(?:^|\n)(?:---\s*\n+)?##\s+(?:Poznámky pod čarou|Zdroje)(?=\s*(?:\r?\n|$))[\s\S]*?(?=\n##\s+|$)/gu,
    "\n",
  );
}

const markdownFiles = import.meta.glob<string>("../app/**/content.md", {
  eager: true,
  import: "default",
});

export function readRawMarkdownFile(relativeFilePath: string): string {
  const raw = markdownFiles[`../${relativeFilePath}`];
  if (raw === undefined)
    throw new Error(`Missing Markdown file: ${relativeFilePath}`);
  return raw;
}

function prepareMarkdown(
  relativeFilePath: string,
  options: Pick<RenderOptions, "linkifyXHandles"> = {},
): { prepared: string; wordCount: number; readingMinutes: number } {
  const raw = readRawMarkdownFile(relativeFilePath);

  let prepared = stripLeadingH1(raw);
  prepared = normalizeSelfLinks(prepared);
  if (options.linkifyXHandles) {
    prepared = linkifyHandles(prepared);
  }
  prepared = escapeCurrencyDollars(prepared);

  const wordCount = countPlainWords(prepared);
  const proseWords = countPlainWords(stripReferenceSections(prepared));

  return {
    prepared,
    wordCount,
    readingMinutes: Math.max(1, Math.round(proseWords / 210)),
  };
}

export function getMarkdownReadingMinutes(
  relativeFilePath: string,
  options: Pick<RenderOptions, "linkifyXHandles"> = {},
): number {
  return prepareMarkdown(relativeFilePath, options).readingMinutes;
}

export async function renderMarkdownFile(
  relativeFilePath: string,
  options: RenderOptions = {},
): Promise<RenderedMarkdown> {
  const { prepared, wordCount, readingMinutes } = prepareMarkdown(
    relativeFilePath,
    options,
  );

  const toc: TocItem[] = [];

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeMarkSpacedLists())
    .use(rehypeWrapCompoundListText())
    // Before KaTeX (so math inside headings isn't triplicated in slugs) and before rehypeCzechNbsp.
    .use(rehypeAsciiSlug())
    .use(rehypeCustomHeadingIds(options.customHeadingId))
    .use(rehypeKatex, { strict: false, trust: false })
    .use(rehypeFixKatexCzechDiacritics())
    .use(rehypeCzechNbsp)
    .use(rehypeLinkFootnotes())
    .use(rehypeCollectToc(toc))
    .use(rehypeAccessibleKatexDisplay())
    .use(rehypeWrapTables())
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: {
        ariaHidden: "true",
        tabIndex: -1,
      },
      content: { type: "text", value: "#" },
    })
    .use(rehypeBindHeadingAnchorTail())
    .use(rehypeEnglishLanguageParts())
    .use(rehypeExternalLinks())
    .use(rehypeShiki())
    .use(rehypeInlineCodeNowrap())
    // After the English-quote pass, which needs whole text nodes
    .use(rehypeHyphenNowrap)
    // Last, because it reads the final structure
    .use(rehypeProseStyles, { essay: options.essay })
    .use(rehypeStringify)
    .process(prepared);

  return {
    html: String(file),
    toc,
    wordCount,
    readingMinutes,
  };
}
