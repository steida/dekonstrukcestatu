import type { Element, Root } from "hast";

/**
 * Czech non-breaking spaces ("vlna"): keeps one-letter prepositions and
 * conjunctions with the next word, numbers with their units, thousands groups,
 * dates, legal abbreviations with their numbers, and stops a dash from
 * starting a line. Only ordinary spaces (U+0020) are replaced, one for one.
 */

const NBSP = " ";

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
  // b) An abbreviated amount and its currency: "5 mld. Kč".
  [/(?<=(?<!\p{L})(?:tis|mil|mld|bil)\.) (?=(?:Kč|EUR|USD|€)(?!\p{L}))/gu, NBSP],
  // e) "písm. a"
  [/(?<=(?:^|[^\p{L}\p{N}])písm\.) (?=\p{Ll}(?!\p{L}))/gu, NBSP],
  // d) A day and a month name: "4. července".
  [
    /(?<=(?<![\p{N}.,])\p{N}{1,2}\.) (?=(?:ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince)(?!\p{L}))/gu,
    NBSP,
  ],
  // d) Dates: "24. 11." and "24. 11. 2026".
  [/(?<=(?<![\p{N}.,])\p{N}{1,2}\.) (?=\p{N}{1,2}\.)/gu, NBSP],
  [/(?<=(?<![\p{N}.,])\p{N}{1,2}\.[  ]\p{N}{1,2}\.) (?=\p{N}{4}(?!\p{N}))/gu, NBSP],
  // c) Thousands groups: "4 371", "1 234 567" (never glue 4+ digit years or decimals).
  [
    /(?<=(?:^|[^\p{N}.,])\p{N}{1,3}(?:[\u00A0 ]\p{N}{3})*) (?=\p{N}{3}(?!\p{N}))/gu,
    NBSP,
  ],
  // b) Number and unit: "15 %", "4 371 Kč", "3 p. b.".
  [new RegExp(`(?<=\\p{N}) (?=(?:${NUMBER_UNITS})(?![\\p{L}\\p{N}]))`, "gu"), NBSP],
  // b) A variable letter before a percent sign: "Y %".
  [/(?<=(?:^|[^\p{L}\p{N}])[A-Z]) (?=%)/gu, NBSP],
  // f) A punctuation dash never starts a line: "text — text".
  [/(?<=\S|^) (?=[—–](?:\s|$))/g, NBSP],
];

export function czechNbsp(text: string): string {
  if (!text.includes(" ")) return text;
  let out = text;
  for (const [pattern, replacement] of RULES) {
    out = out.replace(pattern, replacement);
  }
  return out;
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
  // Narrow table columns would grow or scroll if their numbers could not wrap
  "td",
  "th",
]);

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
 * (KaTeX and MathML), SVG, scripts and styles.
 */
export function rehypeCzechNbsp() {
  return (tree: Root) => {
    const walk = (node: Root | Element) => {
      for (const child of node.children) {
        if (child.type === "text") {
          child.value = czechNbsp(child.value);
        } else if (child.type === "element" && !isSkipped(child)) {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}
