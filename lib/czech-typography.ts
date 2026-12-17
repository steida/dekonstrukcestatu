import type { Element, Root, RootContent } from "hast";

/**
 * Czech non-breaking spaces ("vlna"): keeps one-letter prepositions and
 * conjunctions with the next word, numbers with their units, thousands groups,
 * dates, legal abbreviations with their numbers, and stops a dash from
 * starting a line. Only ordinary spaces (U+0020) are replaced, one for one,
 * besides the dash itself: a Czech dash is the en dash (DASH).
 *
 * A word is never broken at its hyphen either (`hyphenWordParts`), which
 * needs an element around the word rather than a character in the text.
 */

export const NBSP = "\u00A0";

// A Czech punctuation dash is the en dash "–"; the English em dash with a
// space or a line edge beside it becomes one. An em dash between two words
// ("a—b") is left as written.
const DASH: readonly [RegExp, string] = [/—(?=\s|$)|(?<=^|\s)—/g, "–"];

export function czechDash(text: string): string {
  return text.replace(DASH[0], DASH[1]);
}

const NUMBER_UNITS = [
  "%",
  "‰",
  "Kč",
  "€",
  "px",
  "rem",
  "KB",
  "kB",
  "MB",
  "GB",
  "B",
  "min",
  "mil\\.",
  "mld\\.",
  "bil\\.",
  "tis\\.",
  "stran\\p{L}*",
  "EUR",
  "USD",
  "let",
  "krát",
  "tisíc\\p{L}*",
  "milion\\p{L}*",
  "miliard\\p{L}*",
  "bilion\\p{L}*",
  "korun\\p{L}*",
  "procent\\p{L}*",
  "×",
  "p\\.[ \\u00A0]b\\.",
].join("|");

const RULES: ReadonlyArray<readonly [RegExp, string]> = [
  // a) One-letter words: "v Praze", chains like "a v Praze", "i k".
  [/(?<=(?:^|[\s(„‚"[])[ksvzouaiKSVZOUAI]) (?=\S|$)/g, NBSP],
  // e) Abbreviations with an internal space.
  [/(?<!\p{L})s\. r\. o\./gu, `s.${NBSP}r.${NBSP}o.`],
  [/(?<!\p{L})p\. b\.(?!\p{L})/gu, `p.${NBSP}b.`],
  // e) Abbreviations followed by a number: "§ 93", "č. 155", "čl. 22", "str. 42", "s. 97", "odst. 5".
  [
    /(?<=(?:^|[^\p{L}\p{N}])(?:§{1,2}|č\.|čl\.|s\.|str\.|odst\.|písm\.|obr\.|tab\.)) (?=\p{N})/gu,
    NBSP,
  ],
  // e) A law number with "Sb.": "586/1992 Sb."
  [/(?<=\p{N}) (?=Sb\.)/gu, NBSP],
  // b) A magnitude word or abbreviation and its currency: "5 mld. Kč", "10 miliard Kč".
  [
    /(?<=(?<!\p{L})(?:(?:tis|mil|mld|bil)\.|tisíc\p{L}*|milion\p{L}*|miliard\p{L}*|bilion\p{L}*)) (?=(?:Kč|EUR|USD|€)(?!\p{L}))/gu,
    NBSP,
  ],
  // e) "písm. a"
  [/(?<=(?:^|[^\p{L}\p{N}])písm\.) (?=\p{Ll}(?!\p{L}))/gu, NBSP],
  // d) A day and a month name: "4. července".
  [
    /(?<=(?<![\p{N}.,])\p{N}{1,2}\.) (?=(?:ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince)(?!\p{L}))/gu,
    NBSP,
  ],
  // d) Dates: "24. 11." and "24. 11. 2026".
  [/(?<=(?<![\p{N}.,])\p{N}{1,2}\.) (?=\p{N}{1,2}\.)/gu, NBSP],
  [
    /(?<=(?<![\p{N}.,])\p{N}{1,2}\.[  ]\p{N}{1,2}\.) (?=\p{N}{4}(?!\p{N}))/gu,
    NBSP,
  ],
  // c) Thousands groups: "4 371", "1 234 567" (never glue 4+ digit years or decimals).
  [
    /(?<=(?:^|[^\p{N}.,])\p{N}{1,3}(?:[\u00A0 ]\p{N}{3})*) (?=\p{N}{3}(?!\p{N}))/gu,
    NBSP,
  ],
  // b) Number and unit: "15 %", "4 371 Kč", "3 p. b.".
  [
    new RegExp(`(?<=\\p{N}) (?=(?:${NUMBER_UNITS})(?![\\p{L}\\p{N}]))`, "gu"),
    NBSP,
  ],
  // b) A variable letter before a percent sign: "Y %".
  [/(?<=(?:^|[^\p{L}\p{N}])[A-Z]) (?=%)/gu, NBSP],
  // f) A punctuation dash never starts a line: "text – text", including the
  //    closing dash of an aside before a comma: "text –, text".
  [/(?<=\S|^) (?=[—–](?:\s|[,.;:!?)“”]|$))/g, NBSP],
];

export function czechNbsp(text: string): string {
  let out = czechDash(text);
  if (!out.includes(" ")) return out;
  for (const [pattern, replacement] of RULES) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

/**
 * Czech repeats a hyphen at the start of the next line when a word breaks at
 * it ("Saint-" / "-Exupéry"). Browsers cannot, so such a word must not break
 * there: it goes in an element with white-space: nowrap (.ds-nowrap in
 * design.css), which keeps the text itself intact for copying and search.
 * Only plain words qualify: a token with "/", "." or ":" inside (a URL or a
 * domain) is left alone, as are words longer than 28 characters. Words up to
 * 18 characters stay whole from 18em up (all 320px+ phones at 16px, breaking
 * only on enlarged root fonts), longer ones from 24em up, as code chips do.
 */
export type HyphenWordPart = string | { word: string; className: string };

const HYPHEN_TOKEN =
  /^([„‚"'(\[«]*)(\p{L}+(?:-\p{L}+)+)([“”‘’"'()\].,;:!?…»]*)$/u;

export function hyphenWordParts(text: string): HyphenWordPart[] {
  if (!text.includes("-")) return [text];
  const parts: HyphenWordPart[] = [];
  let plain = "";
  for (const token of text.split(/(\s+)/)) {
    const match = HYPHEN_TOKEN.exec(token);
    const word = match?.[2];
    if (!match || !word || word.length > 28) {
      plain += token;
      continue;
    }
    plain += match[1];
    if (plain) parts.push(plain);
    parts.push({
      word,
      className: word.length <= 18 ? "ds-nowrap" : "ds-nowrap--md",
    });
    plain = match[3];
  }
  if (plain) parts.push(plain);
  return parts;
}

const SKIP_TAGS = new Set([
  "code",
  "pre",
  "kbd",
  "samp",
  "script",
  "style",
  "svg",
  "math",
]);

// Table cells keep narrow columns wrappable (no one-letter prepositions or
// hyphenated-word nowrap), while short numeric expressions stay glued so
// "19,7 %" or "5 mld. Kč" never splits its unit onto the next line.
const TABLE_NUMBER_UNITS = [
  "%",
  "‰",
  "Kč",
  "€",
  "px",
  "rem",
  "KB",
  "kB",
  "MB",
  "GB",
  "B",
  "min",
  "mil\\.",
  "mld\\.",
  "bil\\.",
  "tis\\.",
  "EUR",
  "USD",
  "let",
  "krát",
  "×",
  "p\\.[ \\u00A0]b\\.",
].join("|");

const TABLE_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/(?<!\p{L})p\. b\.(?!\p{L})/gu, `p.${NBSP}b.`],
  [
    /(?<=(?:^|[^\p{L}\p{N}])(?:§{1,2}|č\.|čl\.|s\.|str\.|odst\.|písm\.|obr\.|tab\.)) (?=\p{N})/gu,
    NBSP,
  ],
  [/(?<=\p{N}) (?=Sb\.)/gu, NBSP],
  [
    /(?<=(?<!\p{L})(?:tis|mil|mld|bil)\.) (?=(?:Kč|EUR|USD|€)(?!\p{L}))/gu,
    NBSP,
  ],
  [/(?<=(?<![\p{N}.,])\p{N}{1,2}\.) (?=\p{N}{1,2}\.)/gu, NBSP],
  [
    /(?<=(?<![\p{N}.,])\p{N}{1,2}\.[ \u00A0]\p{N}{1,2}\.) (?=\p{N}{4}(?!\p{N}))/gu,
    NBSP,
  ],
  [
    /(?<=(?:^|[^\p{N}.,])\p{N}{1,3}(?:[\u00A0 ]\p{N}{3})*) (?=\p{N}{3}(?!\p{N}))/gu,
    NBSP,
  ],
  [
    new RegExp(
      `(?<=\\p{N}) (?=(?:${TABLE_NUMBER_UNITS})(?![\\p{L}\\p{N}]))`,
      "gu",
    ),
    NBSP,
  ],
  [/(?<=(?:^|[^\p{L}\p{N}])[A-Z]) (?=%)/gu, NBSP],
];

export function czechTableNbsp(text: string): string {
  let out = czechDash(text);
  if (!out.includes(" ")) return out;
  for (const [pattern, replacement] of TABLE_RULES) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const CELL_TAGS = new Set(["td", "th"]);

function isSkipped(node: Element): boolean {
  if (SKIP_TAGS.has(node.tagName)) return true;
  const className = node.properties?.className;
  return (
    Array.isArray(className) &&
    className.some((cls) => typeof cls === "string" && cls.startsWith("katex"))
  );
}

/**
 * Rehype plugin: applies `czechNbsp` to text nodes only, skipping code, math
 * (KaTeX and MathML), SVG, scripts and styles; table cells get `czechTableNbsp`
 * (dashes plus short numeric bindings without one-letter prepositions).
 */
export function rehypeCzechNbsp() {
  return (tree: Root) => {
    const walk = (node: Root | Element, inCell: boolean) => {
      for (const child of node.children) {
        if (child.type === "text") {
          child.value = inCell
            ? czechTableNbsp(child.value)
            : czechNbsp(child.value);
        } else if (child.type === "element" && !isSkipped(child)) {
          walk(child, inCell || CELL_TAGS.has(child.tagName));
        }
      }
    };
    walk(tree, false);
  };
}

/**
 * Rehype plugin: wraps hyphenated words in .ds-nowrap (see `hyphenWordParts`).
 * Runs after the English-quote pass, which needs whole text nodes, and skips
 * English parts (the rule is Czech), table cells, code, math and SVG.
 */
export function rehypeHyphenNowrap() {
  return (tree: Root) => {
    const walk = (node: Root | Element) => {
      const children: RootContent[] = [];
      for (const child of node.children) {
        if (child.type === "text") {
          for (const part of hyphenWordParts(child.value)) {
            children.push(
              typeof part === "string"
                ? { type: "text", value: part }
                : {
                    type: "element",
                    tagName: "span",
                    properties: { className: [part.className] },
                    children: [{ type: "text", value: part.word }],
                  },
            );
          }
          continue;
        }
        if (
          child.type === "element" &&
          !isSkipped(child) &&
          !CELL_TAGS.has(child.tagName) &&
          !String(child.properties?.lang ?? "cs").startsWith("en")
        ) {
          walk(child);
        }
        children.push(child);
      }
      node.children = children as typeof node.children;
    };
    walk(tree);
  };
}
