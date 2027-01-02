import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync as parseBabel } from "@babel/core";
import rehypeRaw from "rehype-raw";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { findArticleMarkers } from "../lib/article-markers.ts";
import { BLOG_FEED } from "../lib/blog-feed.ts";
import { CINEMA_PATH } from "../lib/cinema.ts";
import {
  ALL_DOCS,
  FLAGSHIP_DOCS,
  SITE_URL,
  STATIC_SITE_PAGES,
} from "../lib/documents.ts";
import { DOPLNENI_COUNT } from "../lib/doplneni.ts";
import { IMPLEMENTACE_CONTENT } from "../lib/implementace-content.ts";
import { CURATED_MEDIA } from "../lib/media.ts";
import { getNewsFeed, SITE_LAUNCH_END_DATE } from "../lib/news.ts";
import { paymentQrSvg } from "../lib/payment.ts";
import {
  getRevisionTargets,
  REVISIONS,
  REVISIONS_LAUNCH_DATE,
} from "../lib/revisions.ts";
import {
  BALANCE_NEUTRAL_BAND_MLD,
  CANONICAL_HOUSEHOLDS,
  DEFAULT_PETADVACITKY_CONFIG,
  LAW_2026,
  MACRO_2026,
  POLITICIAN_GUIDE_SCENARIOS,
  estimateXExhaustion,
  evaluateCustomProfile,
  evaluateMacroBudget,
  formatConfigToQuery,
  parseConfigFromQuery,
  runTaxReformCalculator,
} from "../lib/tax-reform-model/index.ts";
import { toIsoTimestamp } from "../lib/types.ts";
import { ALL_VIDEOS_BY_ID, videoSubtitlePath } from "../lib/videos.ts";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(SCRIPT_DIR, "..");
const OUT_DIR = path.join(WEB_ROOT, "out");

function urlToHtmlRel(url) {
  return url === "/" ? "index.html" : `${url.replace(/^\/+/, "")}.html`;
}

const EXPECTED_HTML_FILES = [
  ...STATIC_SITE_PAGES.map((page) => urlToHtmlRel(page.url)),
  ...ALL_DOCS.map((doc) => urlToHtmlRel(doc.url)),
];

/** Local OG images only, the video pages keep theirs on the media host. */
const EXPECTED_OG_IMAGES = new Set(
  [...STATIC_SITE_PAGES, ...ALL_DOCS]
    .map((page) => page.ogImage)
    .filter((image) => image?.startsWith("/"))
    .map((image) => image.slice(1)),
);

/** Local same-origin WebVTT subtitles referenced by lib/videos.ts. */
const EXPECTED_SUBTITLE_FILES = Object.values(ALL_VIDEOS_BY_ID).flatMap(
  (video) =>
    [video.captionTrack, ...(video.extraTracks ?? [])].map((track) =>
      videoSubtitlePath(video.slug, track.file).slice(1),
    ),
);

function normalizeUrl(url) {
  return url.replace(/\/+$/, "");
}

function expectedCanonicalForRel(rel) {
  const posixRel = rel.split(path.sep).join("/");
  if (posixRel === "index.html") return SITE_URL;
  if (posixRel.endsWith("/index.html")) {
    return `${SITE_URL}/${posixRel.slice(0, -"/index.html".length)}`;
  }
  return `${SITE_URL}/${posixRel.replace(/\.html$/, "")}`;
}

function hasNoindexMeta(html) {
  return /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bcontent="[^"]*noindex)[^>]*>/i.test(
    html,
  );
}

function isErrorHtmlRel(rel) {
  const posixRel = rel.split(path.sep).join("/");
  return (
    posixRel === "404.html" ||
    posixRel === "_not-found.html" ||
    posixRel === "_not-found/index.html"
  );
}

const expectedIndexableUrls = new Set(
  EXPECTED_HTML_FILES.map((rel) => normalizeUrl(expectedCanonicalForRel(rel))),
);

const EXPECTED_FILES = [
  ...EXPECTED_HTML_FILES,
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "rss.xml",
  "llms.txt",
  "llms-full.txt",
  ...EXPECTED_OG_IMAGES,
  ...EXPECTED_SUBTITLE_FILES,
  "images/logo.png",
  "images/rss-icon-144.png",
  "images/danova-reforma-header.webp",
  "images/daniel-steigerwald.jpg",
  "images/daniel-steigerwald.webp",
  "images/daniel-steigerwald-180.webp",
  "images/daniel-steigerwald-hero-light.webp",
  "images/daniel-steigerwald-hero-light-1x.webp",
  "images/daniel-steigerwald-hero-light-125x.webp",
  "images/daniel-steigerwald-hero-light-15x.webp",
  "images/daniel-steigerwald-hero-dark.webp",
  "images/daniel-steigerwald-hero-dark-1x.webp",
  "images/daniel-steigerwald-hero-dark-125x.webp",
  "images/daniel-steigerwald-hero-dark-15x.webp",
  "images/daniel-steigerwald-avatar-light.webp",
  "images/daniel-steigerwald-avatar-dark.webp",
  "images/daniel-steigerwald-press.jpg",
  "images/daniel-triptych-1.webp",
  "images/daniel-triptych-2.webp",
  "images/daniel-triptych-3.webp",
  "kniha.webp",
  "apple-icon.png",
  "favicon.ico",
  "icon.svg",
  "danova-reforma/implementace/model-source/engine.json",
  "danova-reforma/implementace/model-source/data.json",
  "_headers",
  "_redirects",
];

const FORBIDDEN_INTERNAL_TOKENS = [
  // Legacy blog URL slugs
  "/blog/pitva-paq",
  "/blog/daniel-prokop-na-irozhlasu",
  // Retired personal contact email
  "steigerwald.cz",
  // Local filesystem / dev server URLs
  "file://",
  "/Users/",
  "http://localhost",
  "http://127.0.0.1",
  // Broken curly-quote URL encoding
  "%E2%80%9C",
  "%E2%80%9D",
  // Author's private reminders accidentally left in prose
  "poznámka pro mě",
];

// Public .txt files that may be named in the export; any other *.txt or any
// *.md filename in out/ is a leaked source/working file name.
const PUBLIC_TXT_FILES = new Set(["llms.txt", "llms-full.txt", "robots.txt"]);

// Czech typography inserts U+00A0 (no-break space); compare text with plain spaces.
function normalizeSpaces(text) {
  return text.replace(/\u00A0|&nbsp;|&#160;|&#x[aA]0;/g, " ");
}

function readText(filePath) {
  return normalizeSpaces(fs.readFileSync(filePath, "utf8"));
}

function stripMarkdownCode(markdown) {
  return markdown.replace(/```[\s\S]*?```|`[^`\n]+`/g, "");
}

const errors = [];

if (!fs.existsSync(OUT_DIR)) {
  console.error(`ERROR: Output directory does not exist: ${OUT_DIR}`);
  process.exit(1);
}

// 1. Check all expected files exist
for (const rel of EXPECTED_FILES) {
  const full = path.join(OUT_DIR, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing expected output file: out/${rel}`);
  }
}

// Collect all HTML and text/xml files recursively in out/
function walkFiles(dir, extensions) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extensions));
    } else if (
      entry.isFile() &&
      extensions.some((ext) => entry.name.endsWith(ext))
    ) {
      results.push(full);
    }
  }
  return results;
}

function isExistingFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

const NAMED_HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function decodeHtmlEntities(str) {
  return str.replace(
    /&(?:(amp|lt|gt|quot|apos)|#(\d+)|#[xX]([0-9a-fA-F]+));/g,
    (match, named, dec, hex) => {
      if (named) return NAMED_HTML_ENTITIES[named];
      const codePoint = dec
        ? Number.parseInt(dec, 10)
        : Number.parseInt(hex, 16);
      if (
        !Number.isInteger(codePoint) ||
        codePoint <= 0 ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
      ) {
        return match;
      }
      return String.fromCodePoint(codePoint);
    },
  );
}

function resolveInternalFile(href) {
  let pathname;
  try {
    const parsed = new URL(href, `${SITE_URL}/`);
    if (parsed.origin !== SITE_URL) return null;
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    return null;
  }
  if (pathname === "" || pathname === "/") {
    const idx = path.join(OUT_DIR, "index.html");
    return isExistingFile(idx) ? idx : null;
  }
  const rel = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  const outPrefix = OUT_DIR.endsWith(path.sep)
    ? OUT_DIR
    : `${OUT_DIR}${path.sep}`;
  const candidates = [
    path.resolve(OUT_DIR, rel),
    path.resolve(OUT_DIR, `${rel}.html`),
    path.resolve(OUT_DIR, rel, "index.html"),
  ];
  for (const c of candidates) {
    if (!c.startsWith(outPrefix)) continue;
    if (isExistingFile(c)) return c;
  }
  return null;
}

function verifyFragment(rawFrag, targetIds, contextLabel, targetFileLabel) {
  if (rawFrag.includes("=")) {
    // Query-style state fragment (e.g. calculator preset #y=30&dph=19) — not a DOM id.
    if (/[^a-zA-Z0-9_=&.-]/.test(rawFrag)) {
      errors.push(
        `Invalid state fragment in ${contextLabel} (must match [A-Za-z0-9_=&.-])`,
      );
    }
    return;
  }
  if (/[^a-zA-Z0-9_-]/.test(rawFrag) || rawFrag.includes("--")) {
    errors.push(
      `Invalid fragment in ${contextLabel} (must match [A-Za-z0-9_-] without '--')`,
    );
  }
  let frag;
  try {
    frag = decodeURIComponent(rawFrag);
  } catch {
    errors.push(`Malformed percent-encoded fragment in ${contextLabel}`);
    return;
  }
  if (!targetIds || !targetIds.has(frag)) {
    const missingDetail = targetFileLabel
      ? ` (missing id="${frag}" in ${targetFileLabel})`
      : "";
    errors.push(`Broken fragment in ${contextLabel}${missingDetail}`);
  }
}

/**
 * Extract full inner HTML of every prose wrapper (`<div data-grid="prose"...>...</div>`)
 * using balanced div depth counting so nested table or code divs never truncate the scan.
 */
function extractProseBlocks(html) {
  const blocks = [];
  const openRe = /<div\b[^>]*\bdata-grid="(?:[^"]* )?prose(?: [^"]*)?"[^>]*>/g;
  const tagRe = /<\/?div\b[^>]*>/gi;
  let openMatch;
  while ((openMatch = openRe.exec(html)) !== null) {
    const start = openMatch.index + openMatch[0].length;
    tagRe.lastIndex = start;
    let depth = 1;
    let end = html.length;
    let tagMatch;
    while ((tagMatch = tagRe.exec(html)) !== null) {
      if (tagMatch[0].startsWith("</")) {
        depth--;
        if (depth === 0) {
          end = tagMatch.index;
          break;
        }
      } else if (!tagMatch[0].endsWith("/>")) {
        depth++;
      }
    }
    blocks.push(html.slice(start, end));
    openRe.lastIndex = end;
  }
  return blocks;
}

function collectJsonLdNodes(value, out = []) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) {
    for (const item of value) collectJsonLdNodes(item, out);
    return out;
  }
  out.push(value);
  for (const child of Object.values(value)) collectJsonLdNodes(child, out);
  return out;
}

const ORG_LD_ID = `${SITE_URL}/#organization`;
const PERSON_LD_ID = `${SITE_URL}/o-autorovi#daniel-steigerwald`;

const htmlFiles = walkFiles(OUT_DIR, [".html"]);
const textFiles = walkFiles(OUT_DIR, [".html", ".txt", ".xml"]);
const nextStaticDir = path.join(OUT_DIR, "_next", "static");
const jsFiles = fs.existsSync(nextStaticDir)
  ? walkFiles(nextStaticDir, [".js"])
  : [];
const cssFiles = fs.existsSync(nextStaticDir)
  ? walkFiles(nextStaticDir, [".css"])
  : [];
// StyleX gives every declaration its own class: the one that clips marks visually hidden text.
const hiddenClass = cssFiles
  .map((filePath) =>
    fs
      .readFileSync(filePath, "utf8")
      .match(/\.([\w-]+)\{clip:rect\(0,0,0,0\)\}/),
  )
  .find(Boolean)?.[1];
if (!hiddenClass)
  errors.push("Class of visually hidden text not found in the exported CSS");
const hiddenSpanRe = new RegExp(
  `<span\\b[^>]*\\bclass="[^"]*\\b${hiddenClass}\\b[^"]*"[^>]*>[\\s\\S]*?<\\/span>`,
  "gi",
);
let checkedLinkCount = 0;
let checkedFragmentCount = 0;
let checkedLlmsFullFragmentCount = 0;
let checkedJsonLdCount = 0;
let checkedOrgLdCount = 0;
let checkedPersonLdCount = 0;

// Pre-index all element IDs per HTML file for fragment anchor validation
const htmlContents = new Map();
const htmlIds = new Map();
for (const filePath of htmlFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = readText(filePath);
  htmlContents.set(filePath, content);
  // Markdown comments in capitals mark where a page inserts a component.
  for (const [marker] of content.matchAll(/<!--\s*[A-Z][A-Z0-9_]*\s*-->/g)) {
    errors.push(`${marker} in out/${rel} was not replaced by its page`);
  }
  const ids = new Set();
  const duplicateIds = new Set();
  // Strip script/style bodies (keeping opening tags such as <script id="_R_">)
  // and HTML comments so prose, code text, and RSC payloads are never parsed as tags.
  const tagsSource = content
    .replace(
      /(<(script|style)\b(?:[^>"']|"[^"]*"|'[^']*')*>)[\s\S]*?<\/\2>/gi,
      "$1",
    )
    .replace(/<!--[\s\S]*?-->/g, "");
  const tagRe = /<[a-zA-Z][a-zA-Z0-9:-]*\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  const attrRe =
    /\s+([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`/]+)))?/g;
  let tagMatch;
  while ((tagMatch = tagRe.exec(tagsSource)) !== null) {
    const attrs = tagMatch[1].replace(/\/$/, "");
    attrRe.lastIndex = 0;
    let attrMatch;
    while ((attrMatch = attrRe.exec(attrs)) !== null) {
      if (attrMatch[1].toLowerCase() !== "id") continue;
      const id = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
      if (!id) continue;
      if (ids.has(id)) {
        if (!duplicateIds.has(id)) {
          duplicateIds.add(id);
          errors.push(`Duplicate id="${id}" in out/${rel}`);
        }
      } else {
        ids.add(id);
        if (/[^a-zA-Z0-9_-]/.test(id) || id.includes("--")) {
          errors.push(
            `Invalid id="${id}" in out/${rel} (must match [A-Za-z0-9_-] without '--')`,
          );
        }
      }
    }
  }
  htmlIds.set(filePath, ids);
}

// 2. Zero internal leaks across ALL HTML + TXT + XML files in out/
for (const filePath of textFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = htmlContents.get(filePath) ?? readText(filePath);
  const contentLower = content.toLowerCase();

  for (const token of FORBIDDEN_INTERNAL_TOKENS) {
    if (contentLower.includes(token.toLowerCase())) {
      errors.push(`Forbidden internal token "${token}" leaked into out/${rel}`);
    }
  }

  // Generic guard: zero local/relative .md link targets in rendered HTML/TXT/XML.
  // Explicit GitHub commit-history URLs for this repo's source Markdown files are allowed.
  if (
    /(?:href="(?!https:\/\/github\.com\/steida\/dekonstrukcestatu\/commits\/)[^"]*\.md(?:#[^"]*)?"|\]\((?!https:\/\/github\.com\/steida\/dekonstrukcestatu\/commits\/)[^)\s]*\.md(?:#[^)\s]*)?\))/i.test(
      content,
    )
  ) {
    errors.push(`Raw .md link leaked into out/${rel}`);
  }

  // Generic guard: zero source/working file names (*.md, non-public *.txt).
  // Absolute external URLs (e.g. a GitHub README.md link) are allowed.
  const leakedNames = new Set();
  const withoutExternalUrls = content.replace(/https?:\/\/[^\s"'<>)]+/g, "");
  for (const m of withoutExternalUrls.matchAll(
    /(?<![\p{L}\p{N}_.-])([\p{L}\p{N}_.-]+\.(?:md|txt))(?![\p{L}\p{N}_])/giu,
  )) {
    if (!PUBLIC_TXT_FILES.has(m[1].toLowerCase())) leakedNames.add(m[1]);
  }
  if (leakedNames.size > 0) {
    errors.push(
      `Source file name(s) ${[...leakedNames].join(", ")} leaked into out/${rel}`,
    );
  }
}

// 2b. Zero forbidden internal tokens across client JS bundles in out/_next/static/
for (const filePath of jsFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const contentLower = fs.readFileSync(filePath, "utf8").toLowerCase();
  // Next.js's Turbopack runtime chunk defines a generic `file:///${...}` URL helper.
  const isTurbopackRuntime = path.basename(filePath).startsWith("turbopack-");
  for (const token of FORBIDDEN_INTERNAL_TOKENS) {
    if (isTurbopackRuntime && token === "file://") continue;
    if (contentLower.includes(token.toLowerCase())) {
      errors.push(`Forbidden internal token "${token}" leaked into out/${rel}`);
    }
  }
}

// 3. Per-page link, fragment anchor, SEO metadata, JSON-LD, and KaTeX checks
for (const filePath of htmlFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = htmlContents.get(filePath);

  const contentWithoutSvgAndScript = content
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, "");
  for (const marker of findArticleMarkers(contentWithoutSvgAndScript)) {
    errors.push(`Unreplaced article marker "${marker}" leaked into out/${rel}`);
  }

  // 3a. Internal href="/..." and same-page href="#..." links + fragment verification
  const hrefRegex = /\bhref="((?:\/|#)[^"]*)"/g;
  let match;
  while ((match = hrefRegex.exec(content)) !== null) {
    const href = decodeHtmlEntities(match[1]);
    if (href.startsWith("//") || href === "#") continue;

    if (href.startsWith("#")) {
      const rawFrag = href.slice(1);
      checkedFragmentCount++;
      verifyFragment(
        rawFrag,
        htmlIds.get(filePath),
        `out/${rel}: href="${href}"`,
        null,
      );
      continue;
    }

    checkedLinkCount++;
    const resolved = resolveInternalFile(href);
    if (!resolved) {
      errors.push(`Broken internal link in out/${rel}: href="${href}"`);
      continue;
    }

    const hashIdx = href.indexOf("#");
    if (hashIdx !== -1 && resolved.endsWith(".html")) {
      const rawFrag = href.slice(hashIdx + 1);
      if (rawFrag) {
        checkedFragmentCount++;
        verifyFragment(
          rawFrag,
          htmlIds.get(resolved),
          `out/${rel}: href="${href}"`,
          `out/${path.relative(OUT_DIR, resolved)}`,
        );
      }
    }
  }

  // 3b. Zero KaTeX error spans and zero decomposed Czech diacritics in MathML
  if (content.includes("katex-error")) {
    errors.push(`KaTeX error span found in out/${rel}`);
  }
  if (content.includes('<mover accent="true"><mtext>')) {
    errors.push(
      `Decomposed KaTeX MathML accent (<mover accent="true"><mtext>) found in out/${rel}`,
    );
  }
  if (content.includes("katex-accent")) {
    errors.push(
      `Rozložená diakritika v KaTeX HTML (katex-accent) v out/${rel}`,
    );
  }
  // Only pages that import styles/katex.css have the styles of formulas.
  if (/class="katex\b/.test(content)) {
    const hasStyles = [
      ...content.matchAll(/<link rel="stylesheet" href="([^"]+)"/g),
    ].some(([, href]) =>
      fs.readFileSync(path.join(OUT_DIR, href), "utf8").includes(".katex-html"),
    );
    if (!hasStyles)
      errors.push(`Formulas without styles/katex.css in out/${rel}`);
  }

  // 3c. Validate every JSON-LD script block parses cleanly and enforces entity invariants
  const jsonLdRe =
    /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch;
  let hasOrgLd = false;
  let hasPersonLd = false;
  while ((ldMatch = jsonLdRe.exec(content)) !== null) {
    checkedJsonLdCount++;
    let parsed;
    try {
      parsed = JSON.parse(ldMatch[1]);
    } catch (err) {
      errors.push(
        `Invalid JSON-LD in out/${rel}: ${err instanceof Error ? err.message : String(err)}`,
      );
      continue;
    }
    for (const node of collectJsonLdNodes(parsed)) {
      if (node["@type"] === "Organization" && node["@id"] === ORG_LD_ID) {
        hasOrgLd = true;
        checkedOrgLdCount++;
        if (node.email !== "info@dekonstrukcestatu.cz") {
          errors.push(
            `JSON-LD Organization.email mismatch in out/${rel}: got "${String(node.email)}"`,
          );
        }
        const sameAs = Array.isArray(node.sameAs) ? node.sameAs : [];
        if (!sameAs.includes("https://x.com/dekonstrukcecz")) {
          errors.push(
            `JSON-LD Organization.sameAs missing "https://x.com/dekonstrukcecz" in out/${rel}`,
          );
        }
        if (sameAs.includes("https://x.com/steidacz")) {
          errors.push(
            `JSON-LD Organization.sameAs must not include personal "https://x.com/steidacz" in out/${rel}`,
          );
        }
      }
      if (node["@type"] === "Person" && node["@id"] === PERSON_LD_ID) {
        hasPersonLd = true;
        checkedPersonLdCount++;
        if (Object.hasOwn(node, "email")) {
          errors.push(
            `JSON-LD Person must not define an "email" property in out/${rel}`,
          );
        }
        const sameAs = Array.isArray(node.sameAs) ? node.sameAs : [];
        if (!sameAs.includes("https://x.com/steidacz")) {
          errors.push(
            `JSON-LD Person.sameAs missing "https://x.com/steidacz" in out/${rel}`,
          );
        }
        if (sameAs.includes("https://x.com/dekonstrukcecz")) {
          errors.push(
            `JSON-LD Person.sameAs must not include institutional "https://x.com/dekonstrukcecz" in out/${rel}`,
          );
        }
      }
    }
  }
  if (rel === "index.html" || rel === "o-autorovi.html") {
    if (!hasOrgLd) {
      errors.push(`Missing Organization JSON-LD (${ORG_LD_ID}) in out/${rel}`);
    }
    if (!hasPersonLd) {
      errors.push(`Missing Person JSON-LD (${PERSON_LD_ID}) in out/${rel}`);
    }
  }

  // 3d. SEO / OG / Twitter / RSS alternate / noindex metadata checks on every indexable page
  const isErrorPage = isErrorHtmlRel(rel);
  if (!isErrorPage) {
    const expectedUrl = expectedCanonicalForRel(rel);
    if (hasNoindexMeta(content)) {
      if (expectedIndexableUrls.has(normalizeUrl(expectedUrl))) {
        errors.push(
          `Unexpected noindex meta tag on indexable SSOT page out/${rel}`,
        );
      }
      continue;
    }
    const canonicalMatch = content.match(
      /<link rel="canonical" href="([^"]*)"/,
    );
    const ogUrlMatch = content.match(
      /<meta property="og:url" content="([^"]*)"/,
    );
    if (!canonicalMatch) {
      errors.push(`Missing <link rel="canonical"> in out/${rel}`);
    } else if (normalizeUrl(canonicalMatch[1]) !== normalizeUrl(expectedUrl)) {
      errors.push(
        `Canonical mismatch in out/${rel}: got "${canonicalMatch[1]}", expected "${expectedUrl}"`,
      );
    }
    if (!ogUrlMatch) {
      errors.push(`Missing <meta property="og:url"> in out/${rel}`);
    } else if (
      canonicalMatch &&
      normalizeUrl(ogUrlMatch[1]) !== normalizeUrl(canonicalMatch[1])
    ) {
      errors.push(
        `og:url (${ogUrlMatch[1]}) !== canonical (${canonicalMatch[1]}) in out/${rel}`,
      );
    }
    const rssAltMatch = content.match(
      /<link\b[^>]*rel="alternate"[^>]*type="application\/rss\+xml"[^>]*href="([^"]*)"/,
    );
    if (!rssAltMatch || rssAltMatch[1] !== `${SITE_URL}/rss.xml`) {
      errors.push(
        `Missing or invalid <link rel="alternate" type="application/rss+xml"> in out/${rel}`,
      );
    }
    if (!content.includes('<meta property="og:image"')) {
      errors.push(`Missing <meta property="og:image"> in out/${rel}`);
    }
    if (!content.includes('<meta name="twitter:image:alt"')) {
      errors.push(`Missing <meta name="twitter:image:alt"> in out/${rel}`);
    }
    if (
      !/<meta\b(?=[^>]*\bname="twitter:site")(?=[^>]*\bcontent="@dekonstrukcecz")[^>]*>/i.test(
        content,
      )
    ) {
      errors.push(
        `Missing or invalid <meta name="twitter:site" content="@dekonstrukcecz"> in out/${rel}`,
      );
    }
    if (
      !/<meta\b(?=[^>]*\bname="twitter:creator")(?=[^>]*\bcontent="@steidacz")[^>]*>/i.test(
        content,
      )
    ) {
      errors.push(
        `Missing or invalid <meta name="twitter:creator" content="@steidacz"> in out/${rel}`,
      );
    }
    const footerMatch = content.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
    if (!footerMatch) {
      errors.push(`Missing <footer> element in out/${rel}`);
    } else {
      const footerHtml = footerMatch[1];
      const footerXMatch = footerHtml.match(
        /<a\b[^>]*\bhref="https:\/\/x\.com\/dekonstrukcecz"[^>]*>([\s\S]*?)<\/a>/i,
      );
      if (!footerXMatch) {
        errors.push(
          `Missing institutional X link href="https://x.com/dekonstrukcecz" inside <footer> in out/${rel}`,
        );
      } else {
        const footerXText = footerXMatch[1]
          .replace(hiddenSpanRe, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (footerXText !== "X") {
          errors.push(
            `Institutional X footer link visible text in out/${rel} must be "X" (got "${footerXText}")`,
          );
        }
        const footerXAccessibleText = footerXMatch[1]
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (!footerXAccessibleText.includes("@dekonstrukcecz")) {
          errors.push(
            `Institutional X footer link accessible text in out/${rel} must include "@dekonstrukcecz" (got "${footerXAccessibleText}")`,
          );
        }
      }
      if (footerHtml.includes("steidacz")) {
        errors.push(
          `Unexpected personal @steidacz reference inside <footer> in out/${rel}`,
        );
      }
    }
    const twitterTitleMatch = content.match(
      /<meta name="twitter:title" content="([^"]*)"/,
    );
    const ogTitleMatch = content.match(
      /<meta property="og:title" content="([^"]*)"/,
    );
    if (!twitterTitleMatch) {
      errors.push(`Missing <meta name="twitter:title"> in out/${rel}`);
    }
    if (!ogTitleMatch) {
      errors.push(`Missing <meta property="og:title"> in out/${rel}`);
    }
    if (rel !== "index.html") {
      if (ogTitleMatch && ogTitleMatch[1] === "Dekonstrukce státu") {
        errors.push(
          `Subpage out/${rel} inherited bare homepage og:title "Dekonstrukce státu"`,
        );
      }
      if (twitterTitleMatch && twitterTitleMatch[1] === "Dekonstrukce státu") {
        errors.push(
          `Subpage out/${rel} inherited bare homepage twitter:title "Dekonstrukce státu"`,
        );
      }
    }
  }
}

// 4. Verify USD currency values in 05-hr-mechanika are intact (not mangled into KaTeX)
const hr05Path = path.join(
  OUT_DIR,
  "danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady.html",
);
if (fs.existsSync(hr05Path)) {
  const hr05 = htmlContents.get(hr05Path);
  for (const expectedCurrency of [
    "6 200 USD",
    "16 500 USD",
    "9 500 USD",
    "25 500 USD",
  ]) {
    if (!hr05.includes(expectedCurrency)) {
      errors.push(
        `Currency value "${expectedCurrency}" missing or mangled in out/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady.html`,
      );
    }
  }
  if (!hr05.includes("katex")) {
    errors.push(
      `Expected KaTeX math rendering missing in out/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady.html`,
    );
  }
}

// 5. Verify tables, quick-jump anchor in audit.html & no legacy /pitva-paq output
if (fs.existsSync(path.join(OUT_DIR, "pitva-paq.html"))) {
  errors.push(`Legacy out/pitva-paq.html should not exist`);
}
const pitvaPath = path.join(
  OUT_DIR,
  "blog/zjednodusovaci-a-komplikatori/audit.html",
);
if (fs.existsSync(pitvaPath)) {
  const pitva = htmlContents.get(pitvaPath);
  if (!pitva.includes('data-grid="table-wrap"')) {
    errors.push(
      `Expected data-grid="table-wrap" missing in out/blog/zjednodusovaci-a-komplikatori/audit.html`,
    );
  }
  const tableCount = (pitva.match(/<table[\s>]/g) || []).length;
  const wrapCount = (pitva.match(/data-grid="table-wrap"/g) || []).length;
  if (tableCount === 0 || tableCount !== wrapCount) {
    errors.push(
      `Table wrap mismatch in out/blog/zjednodusovaci-a-komplikatori/audit.html: ${tableCount} tables vs ${wrapCount} wrappers`,
    );
  }
  if (!pitva.includes('id="katalog-12-chyb"')) {
    errors.push(
      `Missing id="katalog-12-chyb" anchor in out/blog/zjednodusovaci-a-komplikatori/audit.html`,
    );
  }
}

// 6. Verify the anchor of every Doplnění in doplneni.html
const doplneniPath = path.join(OUT_DIR, "danova-reforma/doplneni.html");
if (fs.existsSync(doplneniPath)) {
  const doplneni = htmlContents.get(doplneniPath);
  for (let n = 1; n <= DOPLNENI_COUNT; n++) {
    if (!doplneni.includes(`id="${n}"`) || !doplneni.includes(`href="#${n}"`)) {
      errors.push(
        `Missing Doplnění #${n} anchor/link in out/danova-reforma/doplneni.html`,
      );
    }
  }
  if (htmlIds.get(doplneniPath).has(String(DOPLNENI_COUNT + 1))) {
    errors.push(
      `Doplnění #${DOPLNENI_COUNT + 1} exists, raise DOPLNENI_COUNT in lib/doplneni.ts`,
    );
  }
}

// 7. Verify /blog/zjednodusovaci-a-komplikatori links, clean prose & footer contact
const paqClanekPath = path.join(
  OUT_DIR,
  "blog/zjednodusovaci-a-komplikatori.html",
);
if (fs.existsSync(paqClanekPath)) {
  const paqClanek = htmlContents.get(paqClanekPath);
  if (!paqClanek.includes('href="/blog/zjednodusovaci-a-komplikatori/audit"')) {
    errors.push(
      `Missing link to /blog/zjednodusovaci-a-komplikatori/audit in out/blog/zjednodusovaci-a-komplikatori.html`,
    );
  }
  if (!paqClanek.includes('href="/danova-reforma"')) {
    errors.push(
      `Missing link to /danova-reforma in out/blog/zjednodusovaci-a-komplikatori.html`,
    );
  }
  if (!paqClanek.includes('href="mailto:info@dekonstrukcestatu.cz"')) {
    errors.push(
      `Missing footer contact href="mailto:info@dekonstrukcestatu.cz" in out/blog/zjednodusovaci-a-komplikatori.html`,
    );
  }
}

// 7b. Verify zero raw uncleaned @handles across 100% of rendered article prose
let scannedProseBlocks = 0;
let scannedProsePages = 0;
for (const filePath of htmlFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = htmlContents.get(filePath);
  const proseBlocks = extractProseBlocks(content);
  if (proseBlocks.length > 0) {
    scannedProsePages++;
    scannedProseBlocks += proseBlocks.length;
    const proseText = proseBlocks
      .join(" ")
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, " ")
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    const rawHandles = proseText.match(
      /(?<![\w/.])@(?!steidacz\b|dekonstrukcecz\b)[A-Za-z0-9_]{3,15}\b/g,
    );
    if (rawHandles) {
      errors.push(
        `Uncleaned raw @handle(s) ${rawHandles.join(", ")} in prose of out/${rel}`,
      );
    }
  }
}

// 8. Verify contact email, no duplicate title, sitemap 1:1, llms.txt 1:1, llms-full.txt, robots.txt, RSS, _headers, _redirects
for (const contactFile of ["o-autorovi.html", "podpora.html", "media.html"]) {
  const contactPath = path.join(OUT_DIR, contactFile);
  if (fs.existsSync(contactPath)) {
    const contactHtml = htmlContents.get(contactPath);
    if (!contactHtml.includes('href="mailto:info@dekonstrukcestatu.cz"')) {
      errors.push(
        `Missing contact href="mailto:info@dekonstrukcestatu.cz" in out/${contactFile}`,
      );
    }
  }
}
const danovaPath = path.join(OUT_DIR, "danova-reforma.html");
if (fs.existsSync(danovaPath)) {
  const danovaHtml = htmlContents.get(danovaPath);
  if (
    danovaHtml.includes(
      "<title>Daňová reforma podle Dekonstrukce státu | Dekonstrukce státu</title>",
    )
  ) {
    errors.push(
      `Duplicate "Dekonstrukce státu" in <title> on out/danova-reforma.html`,
    );
  }
}

// 8.0a Cross-entry, cross-module & exported-HTML invariants for SSOT, revisions,
// media and news. Per-record format & date invariants (PlainDateIso, IsoTimestamp,
// RevisionId, SitePath, AnchorId, HttpsUrl, publishedTime/isoDate alignment,
// modifiedIsoDate > isoDate, addedTime/addedIsoDate alignment) are guaranteed by
// Evolu Type schemas in `lib/` at module import time.
const allSsotEntries = [...ALL_DOCS, ...STATIC_SITE_PAGES];
const ssotByUrl = new Map(allSsotEntries.map((entry) => [entry.url, entry]));
const trackedContentEntries = [
  ...ALL_DOCS,
  ...STATIC_SITE_PAGES.filter(
    (page) => page.type === "article" || page.url === CINEMA_PATH,
  ),
];
const trackedContentUrls = new Set(
  trackedContentEntries.map((entry) => entry.url),
);

for (const [index, { doc }] of BLOG_FEED.entries()) {
  if (index > 0) {
    const prevDoc = BLOG_FEED[index - 1].doc;
    const currentTs = Date.parse(
      toIsoTimestamp(doc.publishedTime ?? doc.isoDate),
    );
    const prevTs = Date.parse(
      toIsoTimestamp(prevDoc.publishedTime ?? prevDoc.isoDate),
    );
    if (currentTs > prevTs) {
      errors.push(
        `Blog out of newest-first order at "${doc.url}" (${doc.publishedTime ?? doc.isoDate} > ${prevDoc.publishedTime ?? prevDoc.isoDate}), move it up in ALL_DOCS in lib/documents.ts`,
      );
    }
  }
}

const novinkyHtmlPath = path.join(OUT_DIR, "novinky.html");
const novinkyIds = htmlIds.get(novinkyHtmlPath);
const seenRevisionIds = new Set();
let prevRevisionTs = Infinity;
const latestPostPublishRevisionByUrl = new Map();

for (const rev of REVISIONS) {
  if (seenRevisionIds.has(rev.id)) {
    errors.push(`Duplicate revision id "${rev.id}" in lib/revisions.ts`);
  } else {
    seenRevisionIds.add(rev.id);
  }

  const ts = Date.parse(rev.publishedTime);
  if (ts > prevRevisionTs) {
    errors.push(
      `REVISIONS out of newest-first order at "${rev.id}" (${rev.publishedTime}) in lib/revisions.ts`,
    );
  }
  prevRevisionTs = ts;

  if (
    rev.isoDate >= REVISIONS_LAUNCH_DATE &&
    rev.major === true &&
    !rev.includeInRss
  ) {
    errors.push(
      `Post-launch major ${rev.kind} "${rev.id}" (${rev.isoDate}) must set includeInRss: true`,
    );
  }
  if (novinkyIds && !novinkyIds.has(rev.id)) {
    errors.push(
      `Revision "${rev.id}" missing id="${rev.id}" in out/novinky.html`,
    );
  }

  for (const target of getRevisionTargets(rev)) {
    const entry = ssotByUrl.get(target.url);
    if (!entry) {
      errors.push(
        `Revision "${rev.id}" targets unknown URL "${target.url}" (not in lib/documents.ts)`,
      );
      continue;
    }
    if (rev.isoDate < entry.isoDate) {
      errors.push(
        `Revision "${rev.id}" (${rev.isoDate}) predates target ${target.url} isoDate (${entry.isoDate})`,
      );
    } else if (
      entry.publishedTime !== undefined &&
      Date.parse(rev.publishedTime) < Date.parse(entry.publishedTime)
    ) {
      errors.push(
        `Revision "${rev.id}" (${rev.publishedTime}) predates target ${target.url} publishedTime (${entry.publishedTime})`,
      );
    } else if (rev.isoDate > entry.isoDate) {
      const current = latestPostPublishRevisionByUrl.get(target.url);
      if (!current || rev.isoDate > current) {
        latestPostPublishRevisionByUrl.set(target.url, rev.isoDate);
      }
    }
    const targetHtmlPath = resolveInternalFile(target.url);
    if (!targetHtmlPath) {
      errors.push(
        `Revision "${rev.id}" target HTML missing for "${target.url}"`,
      );
    } else {
      const targetIds = htmlIds.get(targetHtmlPath);
      if (
        trackedContentUrls.has(target.url) &&
        target.url !== CINEMA_PATH &&
        (!targetIds || !targetIds.has("zmeny"))
      ) {
        errors.push(
          `Revision "${rev.id}" targets ${target.url}, which did not render id="zmeny" (<DocRevisions />)`,
        );
      }
      if (target.anchor) {
        verifyFragment(
          target.anchor,
          targetIds,
          `lib/revisions.ts "${rev.id}" (${target.url}#${target.anchor})`,
          `out/${path.relative(OUT_DIR, targetHtmlPath)}`,
        );
      }
    }
  }
}

for (const [url, latestRevDate] of latestPostPublishRevisionByUrl) {
  const entry = ssotByUrl.get(url);
  if (!entry) continue;
  if (trackedContentUrls.has(url)) {
    if (entry.modifiedIsoDate !== latestRevDate) {
      errors.push(
        `modifiedIsoDate mismatch for ${url}: lib/documents.ts has "${String(entry.modifiedIsoDate)}", expected "${latestRevDate}" from latest revision in lib/revisions.ts`,
      );
    }
  } else if (!entry.modifiedIsoDate || entry.modifiedIsoDate < latestRevDate) {
    errors.push(
      `modifiedIsoDate mismatch for hub page ${url}: lib/documents.ts has "${String(entry.modifiedIsoDate)}", expected >= "${latestRevDate}" from latest revision in lib/revisions.ts`,
    );
  }
}

// Reverse check: every tracked content page's modifiedIsoDate must match its
// latest post-publish revision in lib/revisions.ts (1:1 without exceptions).
for (const entry of trackedContentEntries) {
  if (entry.modifiedIsoDate !== undefined) {
    const latestRevDate = latestPostPublishRevisionByUrl.get(entry.url);
    if (latestRevDate !== entry.modifiedIsoDate) {
      errors.push(
        `Content page ${entry.url} has modifiedIsoDate "${entry.modifiedIsoDate}" without a matching revision in lib/revisions.ts (latest revision: "${String(latestRevDate)}")`,
      );
    }
  }
}

for (const item of CURATED_MEDIA) {
  if (
    item.addedIsoDate !== undefined &&
    item.addedIsoDate <= SITE_LAUNCH_END_DATE
  ) {
    errors.push(
      `addedIsoDate "${item.addedIsoDate}" in lib/media.ts for ${item.outlet} must be after SITE_LAUNCH_END_DATE (${SITE_LAUNCH_END_DATE})`,
    );
  }
}

const seenNewsIds = new Set();
for (const newsItem of getNewsFeed()) {
  if (seenNewsIds.has(newsItem.id)) {
    errors.push(`Duplicate news item id "${newsItem.id}" from lib/news.ts`);
  } else {
    seenNewsIds.add(newsItem.id);
  }
  if (novinkyIds && !novinkyIds.has(newsItem.id)) {
    errors.push(
      `News item "${newsItem.id}" missing id="${newsItem.id}" in out/novinky.html`,
    );
  }
}

// 8.0 Real FS tree check (non-tautological): every exported indexable out/**/*.html
// must match SSOT expectedIndexableUrls 1:1 (excluding 404/_not-found/noindex pages).
const exportedIndexableUrls = new Set();
for (const filePath of htmlFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = htmlContents.get(filePath);
  if (isErrorHtmlRel(rel) || hasNoindexMeta(content)) continue;
  exportedIndexableUrls.add(normalizeUrl(expectedCanonicalForRel(rel)));
}
for (const exportedUrl of exportedIndexableUrls) {
  if (!expectedIndexableUrls.has(exportedUrl)) {
    errors.push(
      `Exported indexable HTML not registered in SSOT (lib/documents.ts): ${exportedUrl}`,
    );
  }
}
for (const expectedUrl of expectedIndexableUrls) {
  if (!exportedIndexableUrls.has(expectedUrl)) {
    errors.push(
      `SSOT URL missing from exported indexable HTML in out/: ${expectedUrl}`,
    );
  }
}

// 8a. sitemap.xml 1:1 with all exported indexable pages
const sitemapPath = path.join(OUT_DIR, "sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = readText(sitemapPath);
  const sitemapUrls = new Set(
    [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
      normalizeUrl(m[1].trim()),
    ),
  );
  for (const expectedUrl of exportedIndexableUrls) {
    if (!sitemapUrls.has(expectedUrl)) {
      errors.push(`Missing URL in out/sitemap.xml: ${expectedUrl}`);
    }
  }
  for (const actualUrl of sitemapUrls) {
    if (!exportedIndexableUrls.has(actualUrl)) {
      errors.push(`Unexpected extra URL in out/sitemap.xml: ${actualUrl}`);
    }
  }
}

function stripSingleLineQuotes(text) {
  return text.replace(/„[^“\n]*“|"[^"\n]*"/g, "");
}

// Czech typography also turns the em dash into an en dash on the page.
function normalizeWhitespace(text) {
  return normalizeSpaces(text).replace(/—/g, "–").replace(/\s+/g, " ").trim();
}

function inlineNodesToPlainText(nodes) {
  return normalizeWhitespace(
    nodes.map((node) => (typeof node === "string" ? node : node.text)).join(""),
  );
}

function htmlToPlainText(html) {
  return normalizeWhitespace(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<\/?(?:strong|em|a|span|code|b|i)\b[^>]*>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;|&apos;/g, "'"),
  );
}

function markdownToPlainText(markdown) {
  return normalizeWhitespace(
    markdown
      .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
      .replace(/\*\*([^*\n]+)\*\*/g, "$1")
      .replace(/\*([^*\n]+)\*/g, "$1"),
  );
}

// 8b. llms.txt 1:1 completeness against exported indexable pages, structure, and newspeak guard
const llmsPath = path.join(OUT_DIR, "llms.txt");
if (fs.existsSync(llmsPath)) {
  const llmsTxt = readText(llmsPath);
  const escapedSite = SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const llmsUrls = new Set(
    [
      ...llmsTxt.matchAll(
        new RegExp(`\\]\\((${escapedSite}(?:/[^)]*)?)\\)`, "g"),
      ),
    ]
      .map((m) => normalizeUrl(m[1]))
      .filter((u) => !/\.(?:xml|txt)$/i.test(u)),
  );
  for (const expectedUrl of exportedIndexableUrls) {
    if (!llmsUrls.has(expectedUrl)) {
      errors.push(`Missing URL in out/llms.txt: ${expectedUrl}`);
    }
  }
  for (const actualUrl of llmsUrls) {
    if (!exportedIndexableUrls.has(actualUrl)) {
      errors.push(`Unexpected extra URL in out/llms.txt: ${actualUrl}`);
    }
  }
  if (!/^# Dekonstrukce státu\s*$/m.test(llmsTxt)) {
    errors.push(`Missing H1 heading "# Dekonstrukce státu" in out/llms.txt`);
  }
  if (!/^> .+/m.test(llmsTxt)) {
    errors.push(`Missing summary blockquote "> ..." in out/llms.txt`);
  }
  for (const required of [
    "info@dekonstrukcestatu.cz",
    "https://x.com/dekonstrukcecz",
    "https://x.com/steidacz",
    `${SITE_URL}/sitemap.xml`,
    `${SITE_URL}/rss.xml`,
    `${SITE_URL}/llms-full.txt`,
  ]) {
    if (!llmsTxt.includes(required)) {
      errors.push(`Missing "${required}" in out/llms.txt`);
    }
  }
  // Newspeak guard outside single-line citations/quotes
  if (/pojistn/i.test(stripSingleLineQuotes(llmsTxt))) {
    errors.push(
      `Newspeak token "pojistn*" found outside quotes in out/llms.txt`,
    );
  }
}

// 8c. llms-full.txt cleanliness, article count, metadata headers, and link/fragment validation
const llmsFullPath = path.join(OUT_DIR, "llms-full.txt");
if (fs.existsSync(llmsFullPath)) {
  const llmsFull = readText(llmsFullPath);
  const llmsFullNoCode = stripMarkdownCode(llmsFull);

  for (const required of [
    "info@dekonstrukcestatu.cz",
    "https://x.com/dekonstrukcecz",
    "https://x.com/steidacz",
  ]) {
    if (!llmsFull.includes(required)) {
      errors.push(`Missing "${required}" in out/llms-full.txt`);
    }
  }

  if (/<!--[\s\S]*?-->/.test(llmsFullNoCode)) {
    errors.push(`Raw HTML comment leaked into out/llms-full.txt`);
  }
  if (/<br\s*\/?>/i.test(llmsFullNoCode)) {
    errors.push(`Raw <br> HTML tag leaked into out/llms-full.txt`);
  }
  if (/^> \*\*Diagram [—–] [^*\n]+:\*\*/m.test(llmsFullNoCode)) {
    errors.push(
      `Diagram caption has colon collision (":**") in out/llms-full.txt`,
    );
  }

  const extraFullStaticPages = STATIC_SITE_PAGES.filter(
    (page) => page.url === "/danova-reforma/implementace",
  );
  const expectedFullArticles =
    FLAGSHIP_DOCS.length + extraFullStaticPages.length;
  const sectionBlocks = llmsFull.split(/\n---\n\nURL: /).slice(1);
  if (sectionBlocks.length !== expectedFullArticles) {
    errors.push(
      `Expected ${expectedFullArticles} articles in out/llms-full.txt, found ${sectionBlocks.length}`,
    );
  }
  let implementaceLlmsBlock = null;
  for (const block of sectionBlocks) {
    const firstNl = block.indexOf("\n");
    const url = block.slice(0, firstNl).trim();
    const headerSlice = block.slice(0, 400);
    if (
      !/^Datum:\s+\d{4}-\d{2}-\d{2}$/m.test(headerSlice) ||
      !/^Aktualizováno:\s+\d{4}-\d{2}-\d{2}$/m.test(headerSlice) ||
      !/^Autor:\s+Daniel Steigerwald \(Dekonstrukce státu\)$/m.test(headerSlice)
    ) {
      errors.push(
        `Missing Datum/Aktualizováno/Autor header in out/llms-full.txt section for ${url}`,
      );
    }
    if (url === `${SITE_URL}/danova-reforma/implementace`) {
      implementaceLlmsBlock = block;
      if (/pojistn/i.test(stripSingleLineQuotes(stripMarkdownCode(block)))) {
        errors.push(
          `Newspeak token "pojistn*" found outside quotes in out/llms-full.txt section for ${url}`,
        );
      }
    }
  }

  // Zero-drift parity check: /danova-reforma/implementace HTML vs llms-full.txt vs IMPLEMENTACE_CONTENT
  const implementaceHtmlPath = path.join(
    OUT_DIR,
    "danova-reforma/implementace.html",
  );
  const implementaceMeta = STATIC_SITE_PAGES.find(
    (page) => page.url === "/danova-reforma/implementace",
  );
  if (!implementaceLlmsBlock) {
    errors.push(
      `Missing /danova-reforma/implementace section in out/llms-full.txt`,
    );
  } else if (fs.existsSync(implementaceHtmlPath) && implementaceMeta) {
    // External links carry a hint for screen readers that the source text has not.
    const htmlPlain = htmlToPlainText(
      htmlContents.get(implementaceHtmlPath),
    ).replaceAll(" (otevře se v novém okně)", "");
    const llmsPlain = markdownToPlainText(implementaceLlmsBlock);
    const paritySegments = [
      ["title", normalizeWhitespace(implementaceMeta.title)],
      ["lead", inlineNodesToPlainText(IMPLEMENTACE_CONTENT.lead)],
      ...IMPLEMENTACE_CONTENT.leadBlocks.flatMap((block, idx) => {
        if (block.type === "p" || block.type === "h2") {
          return [
            [
              `leadBlocks[${idx}] (${block.type})`,
              inlineNodesToPlainText(block.nodes),
            ],
          ];
        }
        return block.items.map((item, itemIdx) => [
          `leadBlocks[${idx}].${block.type}[${itemIdx}]`,
          inlineNodesToPlainText(item),
        ]);
      }),
      [
        "postcardsIntro",
        inlineNodesToPlainText(IMPLEMENTACE_CONTENT.postcardsIntro),
      ],
      [
        "postcardsBridge",
        inlineNodesToPlainText(IMPLEMENTACE_CONTENT.postcardsBridge),
      ],
      [
        "politicalRealityHeading",
        normalizeWhitespace(IMPLEMENTACE_CONTENT.politicalRealityHeading),
      ],
      ...IMPLEMENTACE_CONTENT.politicalRealityParagraphs.map((para, idx) => [
        `politicalRealityParagraphs[${idx}]`,
        inlineNodesToPlainText(para),
      ]),
      ["faqHeading", normalizeWhitespace(IMPLEMENTACE_CONTENT.faqHeading)],
      ...IMPLEMENTACE_CONTENT.faqItems.flatMap((item) => [
        [`faq ${item.id} question`, normalizeWhitespace(item.question)],
        ...item.paragraphs.map((para, idx) => [
          `faq ${item.id} p[${idx}]`,
          inlineNodesToPlainText(para),
        ]),
      ]),
      [
        "roadmapHeading",
        normalizeWhitespace(IMPLEMENTACE_CONTENT.roadmapHeading),
      ],
      ...IMPLEMENTACE_CONTENT.roadmapItems.flatMap((item) => [
        [`roadmap ${item.code} title`, normalizeWhitespace(item.title)],
        ...item.paragraphs.map((para, idx) => [
          `roadmap ${item.code} p[${idx}]`,
          inlineNodesToPlainText(para),
        ]),
      ]),
    ];

    for (const [label, expectedText] of paritySegments) {
      if (!htmlPlain.includes(expectedText)) {
        errors.push(
          `Parity drift: out/danova-reforma/implementace.html missing ${label} from IMPLEMENTACE_CONTENT`,
        );
      }
      if (!llmsPlain.includes(expectedText)) {
        errors.push(
          `Parity drift: out/llms-full.txt (/danova-reforma/implementace) missing ${label} from IMPLEMENTACE_CONTENT`,
        );
      }
    }
    for (const item of IMPLEMENTACE_CONTENT.faqItems) {
      const mdHeading = `### ${item.question}`;
      if (!implementaceLlmsBlock.includes(mdHeading)) {
        errors.push(
          `Parity drift: out/llms-full.txt missing heading "${mdHeading}"`,
        );
      }
    }
    for (const item of IMPLEMENTACE_CONTENT.roadmapItems) {
      const mdHeading = `### ${item.code} – ${item.title}`;
      if (!implementaceLlmsBlock.includes(mdHeading)) {
        errors.push(
          `Parity drift: out/llms-full.txt missing heading "${mdHeading}"`,
        );
      }
    }
    const faqIds = IMPLEMENTACE_CONTENT.faqItems.map((i) => i.id);
    const faqQs = IMPLEMENTACE_CONTENT.faqItems.map((i) =>
      normalizeWhitespace(i.question),
    );
    const ls = implementaceLlmsBlock.indexOf(
      `## ${IMPLEMENTACE_CONTENT.faqHeading}\n`,
    );
    const le = implementaceLlmsBlock.indexOf("\n## ", ls + 3);
    const llmsQs = [
      ...implementaceLlmsBlock
        .slice(ls, le < 0 ? undefined : le)
        .matchAll(/^### (.+)$/gm),
    ].map((m) => normalizeWhitespace(m[1]));
    if (ls < 0 || llmsQs.join("\n") !== faqQs.join("\n")) {
      errors.push(
        `FAQ list/order drift in out/llms-full.txt: ${llmsQs.length} vs ${faqQs.length}`,
      );
    }
    const implHtmlRaw = htmlContents.get(implementaceHtmlPath) ?? "";
    const hs = implHtmlRaw.indexOf(`<h3 id="${faqIds[0]}"`);
    const he = implHtmlRaw.indexOf("<h2", hs);
    const faqHtmlIds = [
      ...implHtmlRaw
        .slice(hs, he < 0 ? undefined : he)
        .matchAll(/<h3 id="([^"]+)"/g),
    ].map((m) => m[1]);
    if (hs < 0 || faqHtmlIds.join("|") !== faqIds.join("|")) {
      errors.push(
        `FAQ list/order drift in out/danova-reforma/implementace.html: ${faqHtmlIds.join(", ")}`,
      );
    }
  }

  for (const m of llmsFullNoCode.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const href = m[2];
    if (href.startsWith("mailto:")) continue;
    if (!href.startsWith("http://") && !href.startsWith("https://")) {
      errors.push(`Relative link "${href}" left in out/llms-full.txt`);
      continue;
    }
    if (/^https?:\/\/dekonstrukcestatu\.cz(?:\/|$|#)/i.test(href)) {
      errors.push(`Non-www self-link "${href}" in out/llms-full.txt`);
      continue;
    }
    if (href.startsWith(SITE_URL)) {
      const relHref = href.slice(SITE_URL.length) || "/";
      const resolved = resolveInternalFile(relHref);
      if (!resolved) {
        errors.push(`Broken internal link "${href}" in out/llms-full.txt`);
        continue;
      }
      const hashIdx = relHref.indexOf("#");
      if (hashIdx !== -1 && resolved.endsWith(".html")) {
        const rawFrag = relHref.slice(hashIdx + 1);
        if (rawFrag) {
          checkedLlmsFullFragmentCount++;
          verifyFragment(
            rawFrag,
            htmlIds.get(resolved),
            `out/llms-full.txt: "${href}"`,
            `out/${path.relative(OUT_DIR, resolved)}`,
          );
        }
      }
    }
  }
}

// 8d. robots.txt checks (Sitemap, default allow, no site-wide Disallow: /)
const robotsPath = path.join(OUT_DIR, "robots.txt");
if (fs.existsSync(robotsPath)) {
  const robotsTxt = readText(robotsPath);
  if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    errors.push(`Missing "Sitemap: ${SITE_URL}/sitemap.xml" in out/robots.txt`);
  }
  if (!/^User-Agent:\s*\*\s*$/im.test(robotsTxt)) {
    errors.push(`Missing "User-Agent: *" rule in out/robots.txt`);
  }
  if (!/^Allow:\s*\/\s*$/im.test(robotsTxt)) {
    errors.push(`Missing "Allow: /" rule in out/robots.txt`);
  }
  if (
    /^Disallow:\s*\/(?:\*?(?:\.txt)?\s*$|_next|llms|rss|sitemap)/im.test(
      robotsTxt,
    )
  ) {
    errors.push(
      `Unexpected Disallow directive blocking site, assets, or feeds in out/robots.txt`,
    );
  }
}

// 8e. rss.xml checks (XML escaping, channel <image>, RFC 822 dates, non-increasing order, SSOT completeness)
const rssPath = path.join(OUT_DIR, "rss.xml");
if (fs.existsSync(rssPath)) {
  const rssXml = readText(rssPath);
  if (
    !rssXml.includes('<rss version="2.0"') ||
    !rssXml.includes('xmlns:atom="http://www.w3.org/2005/Atom"') ||
    !rssXml.includes('xmlns:dc="http://purl.org/dc/elements/1.1/"') ||
    !rssXml.includes("<channel>")
  ) {
    errors.push(`Invalid RSS root/namespace structure in out/rss.xml`);
  }
  if (rssXml.includes("<![CDATA[")) {
    errors.push(`Unexpected CDATA block in out/rss.xml (use XML escaping)`);
  }
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(rssXml)) {
    errors.push(`Unescaped "&" entity found in out/rss.xml`);
  }

  const imageMatch = rssXml.match(/<image>([\s\S]*?)<\/image>/);
  const expectedImageUrl = `${SITE_URL}/images/rss-icon-144.png`;
  const widthMatch = imageMatch?.[1].match(/<width>(\d+)<\/width>/);
  const heightMatch = imageMatch?.[1].match(/<height>(\d+)<\/height>/);
  const imageWidth = widthMatch ? Number(widthMatch[1]) : NaN;
  const imageHeight = heightMatch ? Number(heightMatch[1]) : NaN;
  if (
    !imageMatch ||
    !imageMatch[1].includes(`<url>${expectedImageUrl}</url>`) ||
    !/<title>[^<]+<\/title>/.test(imageMatch[1]) ||
    !imageMatch[1].includes(`<link>${SITE_URL}</link>`) ||
    !Number.isInteger(imageWidth) ||
    imageWidth <= 0 ||
    imageWidth > 144 ||
    !Number.isInteger(imageHeight) ||
    imageHeight <= 0 ||
    imageHeight > 400
  ) {
    errors.push(
      `Missing or invalid <image> element in <channel> of out/rss.xml (expected <url>${expectedImageUrl}</url> with width <= 144 and height <= 400)`,
    );
  }

  const expectedRssMediaItems = CURATED_MEDIA.filter(
    (item) =>
      item.addedIsoDate &&
      item.addedIsoDate > SITE_LAUNCH_END_DATE &&
      item.includeInRss !== false,
  );
  const expectedRssUrls = new Set([
    ...ALL_DOCS.map((doc) => normalizeUrl(`${SITE_URL}${doc.url}`)),
    ...STATIC_SITE_PAGES.filter((page) => page.includeInRss).map((page) =>
      normalizeUrl(page.url === "/" ? SITE_URL : `${SITE_URL}${page.url}`),
    ),
    ...expectedRssMediaItems.map((item) => normalizeUrl(item.href)),
    ...REVISIONS.filter((rev) => rev.includeInRss).map(
      (rev) => `${SITE_URL}/novinky#${rev.id}`,
    ),
  ]);
  const expectedRssGuids = new Set([
    ...ALL_DOCS.map((doc) => `${SITE_URL}${doc.url}`),
    ...STATIC_SITE_PAGES.filter((page) => page.includeInRss).map((page) =>
      page.url === "/" ? SITE_URL : `${SITE_URL}${page.url}`,
    ),
    ...expectedRssMediaItems.map((item) => item.href),
    ...REVISIONS.filter((rev) => rev.includeInRss).map(
      (rev) => `${SITE_URL}/novinky#${rev.id}`,
    ),
  ]);

  const rssItems = rssXml.match(/<item>[\s\S]*?<\/item>/g) || [];
  if (rssItems.length !== expectedRssUrls.size) {
    errors.push(
      `Expected ${expectedRssUrls.size} <item> entries in out/rss.xml, found ${rssItems.length}`,
    );
  }

  const RFC822_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const RFC822_MONTHS = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };
  const rfc822Re =
    /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (\d{2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4}) (\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/;

  function parseRfc822(value, label) {
    const m = value.match(rfc822Re);
    const ts = Date.parse(value);
    if (!m || Number.isNaN(ts)) {
      errors.push(`Invalid RFC 822 ${label} "${value}" in out/rss.xml`);
      return null;
    }
    const expectedDow =
      RFC822_DAYS[
        new Date(
          Date.UTC(Number(m[4]), RFC822_MONTHS[m[3]], Number(m[2])),
        ).getUTCDay()
      ];
    if (expectedDow !== m[1]) {
      errors.push(
        `Wrong weekday in ${label} "${value}" (expected ${expectedDow}) in out/rss.xml`,
      );
    }
    return ts;
  }

  const actualRssUrls = new Set();
  const actualRssGuids = new Map();
  let prevTimestamp = Infinity;
  let maxPubDateMs = -Infinity;

  for (const itemXml of rssItems) {
    for (const tag of [
      "title",
      "link",
      "guid",
      "pubDate",
      "dc:creator",
      "category",
      "description",
    ]) {
      if (!new RegExp(`<${tag}\\b[^>]*>[^<]+</${tag}>`).test(itemXml)) {
        errors.push(`Missing <${tag}> in an RSS item in out/rss.xml`);
      }
    }
    const linkMatch = itemXml.match(/<link>([^<]+)<\/link>/);
    if (linkMatch) {
      actualRssUrls.add(normalizeUrl(decodeHtmlEntities(linkMatch[1].trim())));
    }
    const guidMatch = itemXml.match(/<guid\b[^>]*>([^<]+)<\/guid>/);
    const pubDateMatch = itemXml.match(/<pubDate>([^<]+)<\/pubDate>/);
    if (guidMatch) {
      const guid = decodeHtmlEntities(guidMatch[1].trim());
      if (actualRssGuids.has(guid)) {
        errors.push(`Duplicate <guid> "${guid}" in out/rss.xml`);
      } else if (pubDateMatch) {
        actualRssGuids.set(guid, pubDateMatch[1].trim());
      }
    }
    if (pubDateMatch) {
      const pubDate = pubDateMatch[1].trim();
      const ts = parseRfc822(pubDate, "<pubDate>");
      if (ts !== null) {
        if (ts > maxPubDateMs) maxPubDateMs = ts;
        if (ts > prevTimestamp) {
          errors.push(
            `RSS items out of non-increasing chronological order at "${pubDate}" in out/rss.xml`,
          );
        }
        prevTimestamp = ts;
      }
    }
  }

  const lastBuildMatch = rssXml.match(
    /<lastBuildDate>([^<]+)<\/lastBuildDate>/,
  );
  if (!lastBuildMatch) {
    errors.push(`Missing <lastBuildDate> in out/rss.xml`);
  } else {
    const lastBuildMs = parseRfc822(
      lastBuildMatch[1].trim(),
      "<lastBuildDate>",
    );
    if (lastBuildMs !== null && lastBuildMs < maxPubDateMs) {
      errors.push(
        `<lastBuildDate> ("${lastBuildMatch[1].trim()}") is older than newest item's <pubDate> in out/rss.xml`,
      );
    }
  }
  for (const expectedUrl of expectedRssUrls) {
    if (!actualRssUrls.has(expectedUrl)) {
      errors.push(`Missing item URL in out/rss.xml: ${expectedUrl}`);
    }
  }
  for (const actualUrl of actualRssUrls) {
    if (!expectedRssUrls.has(actualUrl)) {
      errors.push(`Unexpected extra item URL in out/rss.xml: ${actualUrl}`);
    }
  }
  for (const expectedGuid of expectedRssGuids) {
    if (!actualRssGuids.has(expectedGuid)) {
      errors.push(`Missing item <guid> in out/rss.xml: ${expectedGuid}`);
    }
  }
  for (const actualGuid of actualRssGuids.keys()) {
    if (!expectedRssGuids.has(actualGuid)) {
      errors.push(`Unexpected extra item <guid> in out/rss.xml: ${actualGuid}`);
    }
  }

  // Publication-date & redirect guard against live production RSS.
  // New items are allowed automatically; if an internal published URL
  // disappears without a redirect rule in public/_redirects, or if an existing
  // GUID's pubDate changes, verify fails. Network unreachability warns locally
  // (offline-safe) and fails in CI after retries; invalid or empty production
  // XML fails always.
  const prodRssUrl = `${SITE_URL}/rss.xml`;
  const isCi = Boolean(process.env.CI);
  const maxAttempts = isCi ? 3 : 1;
  const timeoutMs = isCi ? 10_000 : 8_000;

  async function fetchProductionRss(attempt = 1) {
    let fetchError = "";
    try {
      const response = await fetch(prodRssUrl, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          Accept: "application/rss+xml, application/xml, text/xml",
          "Cache-Control": "no-cache",
          "User-Agent": "dekonstrukcestatu-verify-export",
        },
      });
      if (response.ok) {
        return { ok: true, xml: await response.text() };
      }
      fetchError = `HTTP ${response.status} ${response.statusText}`.trim();
    } catch (err) {
      fetchError = err instanceof Error ? err.message : String(err);
    }
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
      return fetchProductionRss(attempt + 1);
    }
    return { ok: false, error: fetchError };
  }

  const prodFetch = await fetchProductionRss();

  if (!prodFetch.ok) {
    if (isCi) {
      errors.push(
        `Failed to fetch production RSS (${prodRssUrl}) after ${maxAttempts} attempts: ${prodFetch.error}`,
      );
    } else {
      console.warn(
        `WARN: could not fetch production RSS (${prodRssUrl}): ${prodFetch.error} — skipping local production RSS freeze guard.`,
      );
    }
  } else {
    const trimmedProdRss = prodFetch.xml.trim();
    const prodItems = trimmedProdRss.match(/<item>[\s\S]*?<\/item>/g) || [];
    const hasValidRoot =
      trimmedProdRss.includes("<rss") &&
      trimmedProdRss.includes("</rss>") &&
      trimmedProdRss.includes("<channel>") &&
      trimmedProdRss.includes("</channel>");

    if (!trimmedProdRss || !hasValidRoot || prodItems.length === 0) {
      errors.push(
        `Invalid or empty production RSS feed from ${prodRssUrl} (expected valid <rss>/<channel> with at least 1 <item>)`,
      );
    } else {
      const prodGuids = new Map();
      let invalidProdItem = false;
      for (const prodItem of prodItems) {
        const rawGuid = prodItem
          .match(/<guid\b[^>]*>([^<]+)<\/guid>/)?.[1]
          .trim();
        const prodGuid = rawGuid ? decodeHtmlEntities(rawGuid) : null;
        const prodPubDate = prodItem
          .match(/<pubDate>([^<]+)<\/pubDate>/)?.[1]
          .trim();
        if (!prodGuid || !prodPubDate || !rfc822Re.test(prodPubDate)) {
          invalidProdItem = true;
          errors.push(
            `Invalid <item> in production RSS from ${prodRssUrl} (missing or malformed <guid>/<pubDate>)`,
          );
          break;
        }
        if (prodGuids.has(prodGuid)) {
          invalidProdItem = true;
          errors.push(
            `Duplicate <guid> "${prodGuid}" in production RSS from ${prodRssUrl}`,
          );
          break;
        }
        prodGuids.set(prodGuid, prodPubDate);
      }

      if (!invalidProdItem) {
        const redirectsFile = path.join(OUT_DIR, "_redirects");
        const redirectSources = new Set(
          fs.existsSync(redirectsFile)
            ? readText(redirectsFile)
                .split("\n")
                .map((line) => line.trim())
                .filter((line) => line && !line.startsWith("#"))
                .map((line) => line.split(/\s+/))
                .filter((parts) => parts.length >= 2)
                .map((parts) =>
                  parts[0] === "/" ? "/" : parts[0].replace(/\/+$/, ""),
                )
            : [],
        );

        for (const [prodGuid, prodPubDate] of prodGuids) {
          const currentPubDate = actualRssGuids.get(prodGuid);
          if (!currentPubDate) {
            const { origin, pathname } = new URL(prodGuid);
            if (origin === SITE_URL) {
              const normalizedPath =
                pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
              const pageExists = fs.existsSync(
                path.join(OUT_DIR, urlToHtmlRel(normalizedPath)),
              );
              if (!pageExists && !redirectSources.has(normalizedPath)) {
                errors.push(
                  `Published URL ${normalizedPath} disappeared without a redirect (add a 301 to public/_redirects)`,
                );
              }
            }
          } else if (currentPubDate !== prodPubDate) {
            errors.push(
              `Published <pubDate> changed for existing production RSS item ${prodGuid}: "${prodPubDate}" -> "${currentPubDate}" (freeze isoDate/publishedTime and log a revision in lib/revisions.ts)`,
            );
          }
        }
      }
    }
  }
}

const headersPath = path.join(OUT_DIR, "_headers");
if (fs.existsSync(headersPath)) {
  const headersTxt = readText(headersPath);
  for (const required of [
    "/llms.txt",
    "/llms-full.txt",
    "/robots.txt",
    "Content-Type: text/plain; charset=utf-8",
    "! X-Robots-Tag",
    "/subtitles/*",
    "Content-Type: text/vtt; charset=utf-8",
  ]) {
    if (!headersTxt.includes(required)) {
      errors.push(`Missing "${required}" rule in out/_headers`);
    }
  }
}

for (const rel of EXPECTED_SUBTITLE_FILES) {
  const subtitlePath = path.join(OUT_DIR, rel);
  if (fs.existsSync(subtitlePath)) {
    const vtt = fs.readFileSync(subtitlePath, "utf8");
    if (!vtt.startsWith("WEBVTT")) {
      errors.push(`Subtitle file out/${rel} does not start with WEBVTT`);
    }
  }
}

const redirectsPath = path.join(OUT_DIR, "_redirects");
if (fs.existsSync(redirectsPath)) {
  const redirectsTxt = readText(redirectsPath);
  for (const rule of [
    "/feed.xml /rss.xml 301",
    "/feed /rss.xml 301",
    "/danova-reforma/implementace-eu /danova-reforma/implementace 301",
  ]) {
    if (!redirectsTxt.includes(rule)) {
      errors.push(`Missing "${rule}" rule in out/_redirects`);
    }
  }
}

// 9. Source leak guard: generic patterns in the source files that feed the site
const SOURCE_LEAK_PATTERNS = [
  ["local file URL", /file:\/\//i],
  ["local macOS path", /\/Users\//],
  ["local Windows path", /C:\\Users/i],
  ["retired personal email", /steigerwald\.cz/i],
  [
    "editorial metadata line",
    /^\s*\*?\s*\*{0,2}(?:Zpracoval|Autor auditu)\s*:/im,
  ],
  [
    "relative .md link",
    /\]\((?![a-z][a-z\d+.-]*:|\/|#)[^)\s]*\.md(?:#[^)\s]*)?\)/i,
  ],
];
const sourceFiles = [
  ...walkFiles(path.join(WEB_ROOT, "content"), [".svg"]),
  ...walkFiles(path.join(WEB_ROOT, "app"), [".tsx", ".ts", ".md"]),
  ...walkFiles(path.join(WEB_ROOT, "components"), [".tsx", ".ts"]),
  ...walkFiles(path.join(WEB_ROOT, "lib"), [".ts"]),
  ...walkFiles(path.join(WEB_ROOT, "styles"), [".ts"]),
  ...walkFiles(path.join(WEB_ROOT, "utils"), [".ts"]),
];
for (const filePath of sourceFiles) {
  const rel = path.relative(WEB_ROOT, filePath);
  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  for (const [label, pattern] of SOURCE_LEAK_PATTERNS) {
    const lineIndex = lines.findIndex((line) => pattern.test(line));
    if (lineIndex !== -1) {
      errors.push(`Source leak (${label}) in ${rel}:${lineIndex + 1}`);
    }
  }
}

// 10. The QR Platba on /podpora is exactly the code for the IBAN in lib/payment.ts
const podporaHtmlPath = path.join(OUT_DIR, "podpora.html");
if (
  fs.existsSync(podporaHtmlPath) &&
  !fs
    .readFileSync(podporaHtmlPath, "utf8")
    .replace(/<svg class="[^"]*" /g, "<svg ")
    .includes(paymentQrSvg())
) {
  errors.push(
    "QR Platba SVG in out/podpora.html does not match lib/payment.ts",
  );
}

if (checkedOrgLdCount === 0 || checkedPersonLdCount === 0) {
  errors.push(
    `Expected JSON-LD Organization and Person entities to be verified (found ${checkedOrgLdCount} Organization, ${checkedPersonLdCount} Person)`,
  );
}

// 12. Tax-reform model invariants: balanced politician guide presets (±15 mld.), slider steps, URL round-trip, guide direction + s.r.o. investment math
{
  const D = DEFAULT_PETADVACITKY_CONFIG;
  const GRID = {
    yRate: 0.01,
    vatRate: 0.01,
    xWorkerYearly: 10_000,
    xChildYearly: 10_000,
    healthAdultMonthly: 250,
    healthChildWeight: 0.05,
    pensionTaxRate: 0.01,
  };
  const TEXT_DIRECTION = {
    levice: (c) =>
      c.vatRate < D.vatRate &&
      c.xWorkerYearly > D.xWorkerYearly &&
      c.yRate > D.yRate &&
      c.pensionTaxRate > D.pensionTaxRate,
    rodiny: (c) =>
      c.xChildYearly > D.xChildYearly &&
      c.healthChildWeight === 0 &&
      c.healthAdultMonthly > D.healthAdultMonthly &&
      c.yRate > D.yRate,
    pravice: (c) =>
      c.yRate < D.yRate &&
      c.xWorkerYearly < D.xWorkerYearly &&
      c.healthAdultMonthly > D.healthAdultMonthly &&
      c.pensionTaxRate < D.pensionTaxRate,
    vetsina: (c) => c.yRate < D.yRate && c.vatRate < D.vatRate,
    "bez-duchodu": (c) =>
      c.pensionTaxRate === 0 && Math.round((c.yRate - D.yRate) * 100) === 1,
  };

  if (formatConfigToQuery(D) !== "") {
    errors.push("Default config must serialize to an empty query string");
  }
  if (
    parseConfigFromQuery("").hasParams ||
    parseConfigFromQuery("?grid=1").hasParams
  ) {
    errors.push(
      "Empty or non-calculator query string must parse with hasParams=false",
    );
  }

  for (const scenario of POLITICIAN_GUIDE_SCENARIOS) {
    for (const [k, step] of Object.entries(GRID)) {
      const n = scenario.config[k] / step;
      if (Math.abs(n - Math.round(n)) > 1e-9) {
        errors.push(
          `Preset "${scenario.id}": ${k}=${scenario.config[k]} is off slider step ${step}`,
        );
      }
    }
    const queryStr = formatConfigToQuery(scenario.config);
    const backQuery = parseConfigFromQuery(queryStr);
    if (!queryStr.startsWith("?") || !backQuery.hasParams) {
      errors.push(
        `Preset "${scenario.id}": query share link failed to encode/parse ("${queryStr}")`,
      );
    }
    for (const k of [...Object.keys(GRID), "exciseMode"]) {
      if (backQuery.config[k] !== scenario.config[k]) {
        errors.push(
          `Preset "${scenario.id}": query share link round-trip changes ${k}`,
        );
      }
    }
    if (!TEXT_DIRECTION[scenario.id]?.(scenario.config)) {
      errors.push(
        `Preset "${scenario.id}" contradicts its politician guide text`,
      );
    }

    const res = runTaxReformCalculator(scenario.config);
    const bal = res.macro.combinedRow1Row2RealBalanceMidMld;
    if (scenario.expectBalanced && Math.abs(bal) > BALANCE_NEUTRAL_BAND_MLD) {
      errors.push(
        `Politician guide preset "${scenario.id}" drifted out of ±${BALANCE_NEUTRAL_BAND_MLD} mld. balance band: ${bal.toFixed(1)} mld. Kč`,
      );
    }
    if (["levice", "rodiny", "pravice"].includes(scenario.id)) {
      const state = res.macro.row1BalanceMidMld;
      const health = res.macro.healthcare.systemBalanceVsTodayVatAdjustedMld;
      if (
        Math.abs(state) > BALANCE_NEUTRAL_BAND_MLD ||
        Math.abs(health) > BALANCE_NEUTRAL_BAND_MLD
      ) {
        errors.push(
          `Politician guide preset "${scenario.id}" balances only by shifting money between the state (${state.toFixed(1)} mld.) and healthcare (${health.toFixed(1)} mld.)`,
        );
      }
    }
    if (scenario.id === "vetsina") {
      const greenReal = res.households.filter(
        (h) => h.diffRealMonthly !== null && Math.round(h.diffRealMonthly) > 0,
      ).length;
      if (
        bal >= -BALANCE_NEUTRAL_BAND_MLD ||
        greenReal * 2 <= res.households.length
      ) {
        errors.push(
          `Politician guide preset "vetsina" lost expected shape (bal=${bal.toFixed(1)} mld., greenReal=${greenReal}/${res.households.length})`,
        );
      }
    }
  }
}

// Golden values: profit 1.5 M/yr, investment 600k/yr, Y 25 %, DPPO 21 %, today's year-1 write-off 30 % (§ 32 ZDP: 20 % + 10 % first owner)
const defaultMacro = evaluateMacroBudget(DEFAULT_PETADVACITKY_CONFIG);
const sroInvCheck = evaluateCustomProfile(
  {
    kind: "sro_owner",
    monthlyAmount: 125_000,
    secondEarnerGrossMonthly: 0,
    realExpenseRatio: 0.2,
    statutoryExpenseRate: 0.6,
    sroRetainInFirm: true,
    sroAnnualInvestment: 600_000,
    children: 0,
  },
  DEFAULT_PETADVACITKY_CONFIG,
  defaultMacro,
);
if (
  Math.round(sroInvCheck.diffNominalMonthly ?? 0) !== -3000 ||
  Math.round(sroInvCheck.sroYear1DiffMonthly ?? 0) !== 4350
) {
  errors.push(
    `s.r.o. retained investment invariant failed: steady=${sroInvCheck.diffNominalMonthly}, year1=${sroInvCheck.sroYear1DiffMonthly} (expected -3000 and +4350)`,
  );
}

// 13. ESA 2010 live tax-to-GDP quota invariants (A3: consistent numerator + market-price GDP denominator)
{
  const expectedQuotaById = {
    default: 35.76,
    levice: 36.35,
    rodiny: 35.74,
    pravice: 34.87,
    vetsina: 31.96,
    "bez-duchodu": 27.43,
  };
  const checkQuota = (id, actual) => {
    const expected = expectedQuotaById[id];
    if (expected === undefined) {
      errors.push(
        `ESA 2010 tax-to-GDP quota: no golden value for "${id}" (${actual.toFixed(2)} %)`,
      );
    } else if (!(
      Number.isFinite(actual) && Math.abs(actual - expected) <= 0.006
    )) {
      errors.push(
        `ESA 2010 tax-to-GDP quota drifted for "${id}": ${String(actual)} % (expected ${expected.toFixed(2)} ± 0.006 %)`,
      );
    }
  };
  checkQuota("default", defaultMacro.taxToGdpEsaMidPct);
  for (const scenario of POLITICIAN_GUIDE_SCENARIOS) {
    checkQuota(
      scenario.id,
      evaluateMacroBudget(scenario.config).taxToGdpEsaMidPct,
    );
  }
  const checkedQuotaIds = new Set([
    "default",
    ...POLITICIAN_GUIDE_SCENARIOS.map((s) => s.id),
  ]);
  for (const id of Object.keys(expectedQuotaById)) {
    if (!checkedQuotaIds.has(id)) {
      errors.push(
        `ESA 2010 tax-to-GDP quota: golden preset "${id}" no longer exists`,
      );
    }
  }

  // Private-sector tax extraction indicator (net of public-purchase VAT, % of fixed 2026 GDP)
  const expectedPrivatePctById = {
    default: 31.35,
    levice: 31.35,
    rodiny: 31.06,
    pravice: 30.3,
    vetsina: 27.1,
    "bez-duchodu": 24.41,
  };
  if (!(
    Number.isFinite(MACRO_2026.todayPrivateTaxToTodayGdpPct) &&
    Math.abs(MACRO_2026.todayPrivateTaxToTodayGdpPct - 30.76) <= 0.006
  )) {
    errors.push(
      `Today private tax % of 2026 GDP drifted: ${String(MACRO_2026.todayPrivateTaxToTodayGdpPct)} % (expected 30.76 ± 0.006 %)`,
    );
  }
  const checkPrivateTax = (id, macroObj) => {
    const expected = expectedPrivatePctById[id];
    const actual = macroObj.privateTaxToTodayGdpMidPct;
    if (expected === undefined) {
      errors.push(
        `Private tax % of 2026 GDP: no golden value for "${id}" (${String(actual)} %)`,
      );
    } else if (!(
      Number.isFinite(actual) && Math.abs(actual - expected) <= 0.006
    )) {
      errors.push(
        `Private tax % of 2026 GDP drifted for "${id}": ${String(actual)} % (expected ${expected.toFixed(2)} ± 0.006 %)`,
      );
    }
    const pensionsNet =
      macroObj.oldAgePensionsTotalMld -
      macroObj.healthcare.oldAgePensionersFromRow3Mld -
      macroObj.todayRow3Mld;
    const rhs =
      pensionsNet +
      macroObj.row1VatDisabilitySocialValorizationMld +
      macroObj.row1SteadySeniorSafetyNetMld +
      macroObj.combinedRow1Row2RealBalanceMidMld;
    if (!(Math.abs(macroObj.privateTaxExtractionDeltaMidMld - rhs) <= 0.001)) {
      errors.push(
        `Private tax breakdown identity failed for "${id}": delta ${macroObj.privateTaxExtractionDeltaMidMld.toFixed(3)} vs rhs ${rhs.toFixed(3)}`,
      );
    }
  };
  checkPrivateTax("default", defaultMacro);
  for (const scenario of POLITICIAN_GUIDE_SCENARIOS) {
    checkPrivateTax(scenario.id, evaluateMacroBudget(scenario.config));
  }
}

// 14. Hard-coded numbers in the implementace FAQ must match the model (default config)
const fmtFaqInt = (n) =>
  Math.round(n).toLocaleString("cs-CZ").replace(/\s/g, " ");
const singleParentMinWage = (children, config, macro) =>
  evaluateCustomProfile(
    {
      kind: "employee",
      monthlyAmount: LAW_2026.minWageMonthly,
      secondEarnerGrossMonthly: 0,
      children,
      realExpenseRatio: 0.4,
      statutoryExpenseRate: 0.6,
      sroRetainInFirm: false,
      sroAnnualInvestment: 0,
    },
    config,
    macro,
  ).diffRealMonthly ?? 0;
{
  const faqText = (id) => {
    const item = IMPLEMENTACE_CONTENT.faqItems.find((f) => f.id === id);
    if (!item) {
      errors.push(`FAQ item #${id} missing from IMPLEMENTACE_CONTENT`);
      return "";
    }
    return item.paragraphs.map(inlineNodesToPlainText).join(" ");
  };
  const expectInFaq = (id, snippet) => {
    if (!faqText(id).includes(snippet)) {
      errors.push(`FAQ #${id} drifted from the model: expected "${snippet}"`);
    }
  };
  const bonusId = "proc-se-nevyplaci-danovy-bonus";
  const bonus2 = singleParentMinWage(
    2,
    DEFAULT_PETADVACITKY_CONFIG,
    defaultMacro,
  );
  const bonus3 = singleParentMinWage(
    3,
    DEFAULT_PETADVACITKY_CONFIG,
    defaultMacro,
  );
  if (bonus2 >= 0 || bonus3 >= 0) {
    errors.push(
      `FAQ #${bonusId}: single parent is no longer below today (${bonus2}, ${bonus3})`,
    );
  }
  expectInFaq(
    bonusId,
    `minimální mzdou (${fmtFaqInt(LAW_2026.minWageMonthly)} Kč hrubého)`,
  );
  expectInFaq(bonusId, `má o ${fmtFaqInt(-bonus2)} Kč měsíčně méně než dnes`);
  expectInFaq(bonusId, `se třemi dětmi o ${fmtFaqInt(-bonus3)} Kč`);
  const rodinyConfig = POLITICIAN_GUIDE_SCENARIOS.find(
    (s) => s.id === "rodiny",
  ).config;
  const rodiny3 = singleParentMinWage(
    3,
    rodinyConfig,
    evaluateMacroBudget(rodinyConfig),
  );
  if (rodiny3 >= 0) {
    errors.push(
      `Guide preset "rodiny" says the single parent has less than today, model gives ${rodiny3}`,
    );
  }
  const xEx = estimateXExhaustion(
    DEFAULT_PETADVACITKY_CONFIG.xWorkerYearly,
    DEFAULT_PETADVACITKY_CONFIG.xChildYearly,
  );
  const pensionLossMld =
    xEx.usedChildXMld * DEFAULT_PETADVACITKY_CONFIG.pensionTaxRate;
  const pensionNetAfter =
    (defaultMacro.pensionMonthlyGross *
      (defaultMacro.oldAgePensionsTotalMld - pensionLossMld)) /
      defaultMacro.oldAgePensionsTotalMld -
    DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;
  const pensionRateNeededPct =
    (100 * defaultMacro.oldAgePensionsTotalMld) /
    (defaultMacro.pensionTaxBaseMld - xEx.usedChildXMld);
  const pensionId = "proc-duchodova-dan-nema-odpocet-na-deti";
  expectInFaq(pensionId, `asi ${fmtFaqInt(pensionLossMld)} miliard`);
  expectInFaq(pensionId, `na ${fmtFaqInt(pensionNetAfter)} Kč`);
  expectInFaq(pensionId, `asi na ${Math.round(pensionRateNeededPct)} %`);
  const safetyNetMld = MACRO_2026.steadyStateSeniorSafetyNetMld;
  const safetyNetPct = Math.round(
    (100 * safetyNetMld) / MACRO_2026.todayRow3OldAgePensionsMld,
  );
  expectInFaq(
    "proc-duchodova-dan-k-nule",
    `záchrannou sítí ${safetyNetMld} miliard Kč – zhruba ${safetyNetPct} % dnešních starobních důchodů`,
  );
  const macroStudy = readText(
    path.join(
      WEB_ROOT,
      "app/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla/content.md",
    ),
  );
  for (const snippet of [
    `seniorské sítě \`${safetyNetMld} mld.\``,
    `\`${safetyNetMld} mld.\` seniorské sítě`,
    `záchranná síť \`${safetyNetMld} mld.\` v Řádku 1`,
    `v Řádku 1 záchranná síť \`${safetyNetMld} mld.\``,
    `záchrannou síť (\`${safetyNetMld} mld.\`)`,
  ]) {
    if (!macroStudy.includes(snippet)) {
      errors.push(`Study 07 drifted from the model: expected "${snippet}"`);
    }
  }
}

// 15. Table note claim (A12: today's effective direct tax shares, independent of sliders)
{
  const defaultRes = runTaxReformCalculator(DEFAULT_PETADVACITKY_CONFIG);
  const pct = (label) => {
    const h = defaultRes.households.find((x) => x.label === label);
    if (!h) throw new Error(`verify: household "${label}" missing`);
    return h.todayEffectivePct;
  };
  const median = pct("Mediánová mzda");
  const director = pct("Ředitel · milion měsíčně");
  const warehouse = pct("Skladník · minimální mzda");
  const pausal = Math.max(
    pct("OSVČ · paušální daň (1. pásmo)"),
    pct("OSVČ · 60% výdajový paušál"),
  );
  if (!(director < median && director < warehouse && pausal * 2 < median)) {
    errors.push(
      `Table note claim drifted: director ${director.toFixed(1)} %, warehouse ${warehouse.toFixed(1)} %, median ${median.toFixed(1)} %, flat-rate OSVČ ${pausal.toFixed(1)} %`,
    );
  }
}

// 16. Dock and KPI card must show net living pension (A13: 22 667 Kč), not gross pension (27 667 Kč)
{
  const implHtml =
    htmlContents.get(path.join(OUT_DIR, "danova-reforma/implementace.html")) ??
    "";
  const expectedNetPension = String(
    Math.round(defaultMacro.pensionerNetLivingMonthly),
  );
  const dockMatch = implHtml.match(
    /<span>Důchod<span data-calc="dock-long"[^>]*>[^<]*<\/span><\/span>(?:\s|<!-- -->)*<strong[^>]*>([^<]+)<\/strong>/,
  );
  if (!dockMatch) {
    errors.push(
      "Could not find dock pension value in out/danova-reforma/implementace.html",
    );
  } else if (dockMatch[1].replace(/\D/g, "") !== expectedNetPension) {
    errors.push(
      `Dock pension shows "${dockMatch[1]}", expected net living pension ${expectedNetPension} Kč`,
    );
  }
  const kpiMatch = implHtml.match(
    /<span data-calc="kpi-label"[^>]*>Důchod na život<\/span>(?:\s|<!-- -->)*<span data-calc="kpi-val"[^>]*>([^<]+)<\/span>/,
  );
  if (!kpiMatch) {
    errors.push(
      "Could not find 'Důchod na život' KPI card in out/danova-reforma/implementace.html",
    );
  } else if (kpiMatch[1].replace(/\D/g, "") !== expectedNetPension) {
    errors.push(
      `KPI card 'Důchod na život' shows "${kpiMatch[1]}", expected net living pension ${expectedNetPension} Kč`,
    );
  }
}

// 17. Canonical 15-household table must match "Jak to vyjde mně?" 1:1 (A20 parity invariant)
{
  for (const exciseMode of ["current", "eu_min"]) {
    const cfg = { ...DEFAULT_PETADVACITKY_CONFIG, exciseMode };
    const res = runTaxReformCalculator(cfg);
    for (let i = 0; i < CANONICAL_HOUSEHOLDS.length; i++) {
      const hh = CANONICAL_HOUSEHOLDS[i];
      const tableRow = res.households[i];
      const customInput =
        hh.group === "employee"
          ? {
              kind: "employee",
              monthlyAmount:
                hh.grossMonthlyList?.[0] ?? LAW_2026.avgWageMonthly,
              secondEarnerGrossMonthly: hh.grossMonthlyList?.[1] ?? 0,
              children: hh.children,
              realExpenseRatio: 0.2,
              statutoryExpenseRate: 0.6,
              sroRetainInFirm: false,
              sroAnnualInvestment: 0,
            }
          : hh.group === "osvc_pausal"
            ? {
                kind: "osvc_pausal",
                monthlyAmount: (hh.annualRevenueOrProfit ?? 900_000) / 12,
                secondEarnerGrossMonthly: 0,
                children: hh.children,
                realExpenseRatio: hh.realExpenseRatio ?? 0.2,
                statutoryExpenseRate: hh.pausalActivityRate ?? 0.6,
                sroRetainInFirm: false,
                sroAnnualInvestment: 0,
              }
            : hh.group === "osvc_expenses"
              ? {
                  kind: "osvc_expenses",
                  monthlyAmount: (hh.annualRevenueOrProfit ?? 1_200_000) / 12,
                  secondEarnerGrossMonthly: 0,
                  children: hh.children,
                  realExpenseRatio: hh.realExpenseRatio ?? 0.25,
                  statutoryExpenseRate:
                    hh.expenseRegime?.kind === "actual"
                      ? null
                      : (hh.expenseRegime?.rate ?? 0.6),
                  sroRetainInFirm: false,
                  sroAnnualInvestment: 0,
                }
              : hh.group === "sro_owner"
                ? {
                    kind: "sro_owner",
                    monthlyAmount: (hh.annualRevenueOrProfit ?? 1_500_000) / 12,
                    secondEarnerGrossMonthly: 0,
                    children: hh.children,
                    realExpenseRatio: 0.2,
                    statutoryExpenseRate: 0.6,
                    sroRetainInFirm: hh.sroRetainInFirm === true,
                    sroAnnualInvestment: hh.sroAnnualInvestment ?? 0,
                  }
                : {
                    kind: "pensioner",
                    monthlyAmount:
                      hh.monthlyPension ?? LAW_2026.pensionAvgOldAgeMonthly,
                    secondEarnerGrossMonthly: 0,
                    children: 0,
                    realExpenseRatio: 0.2,
                    statutoryExpenseRate: 0.6,
                    sroRetainInFirm: false,
                    sroAnnualInvestment: 0,
                  };
      const customRow = evaluateCustomProfile(customInput, cfg, res.macro);
      const dNom = Math.abs(
        (tableRow.diffNominalMonthly ?? 0) -
          (customRow.diffNominalMonthly ?? 0),
      );
      const dReal = Math.abs(
        (tableRow.diffRealMonthly ?? 0) - (customRow.diffRealMonthly ?? 0),
      );
      if (!(dNom <= 0.01 && dReal <= 0.01)) {
        errors.push(
          `A20 table/custom mismatch for "${hh.id}" (excise=${exciseMode}): nominal delta ${dNom.toFixed(2)} Kč, real delta ${dReal.toFixed(2)} Kč`,
        );
      }
    }
  }
}

// 18. Lazy-loaded Shiki model source JSON files must be valid and non-empty
for (const rel of [
  "danova-reforma/implementace/model-source/engine.json",
  "danova-reforma/implementace/model-source/data.json",
]) {
  const full = path.join(OUT_DIR, rel);
  if (fs.existsSync(full)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
      if (
        typeof parsed.html !== "string" ||
        !parsed.html.includes('class="shiki') ||
        typeof parsed.lineCount !== "number" ||
        parsed.lineCount < 100
      ) {
        errors.push(`Invalid highlighted source payload in out/${rel}`);
      }
    } catch (err) {
      errors.push(`Corrupt JSON in out/${rel}: ${String(err)}`);
    }
  }
}

// 19. Every style is used by its name. StyleX writes the CSS of unused styles too, and its
// lint rule skips exported styles. To pick a style by a variable, name them all in a map.
function stripTsComments(source, filename) {
  const ast = parseBabel(source, {
    filename,
    sourceType: "module",
    configFile: false,
    babelrc: false,
    parserOpts: {
      plugins: filename.endsWith(".tsx")
        ? ["typescript", "jsx"]
        : ["typescript"],
    },
  });
  if (!ast?.comments?.length) return source;
  let out = "";
  let pos = 0;
  for (const comment of ast.comments) {
    if (comment.start >= pos) {
      out += source.slice(pos, comment.start);
      pos = comment.end;
    }
  }
  return out + source.slice(pos);
}
const codeFiles = sourceFiles
  .filter((filePath) => /\.tsx?$/.test(filePath))
  .map((filePath) => ({
    filePath,
    code: stripTsComments(fs.readFileSync(filePath, "utf8"), filePath),
  }));
/** What a file calls the `name` it imports from `source`. */
const importedAs = ({ filePath, code }, source, name) => {
  for (const [, names, from] of code.matchAll(
    /^import \{([^}]*)\} from "([^"]+)";/gm,
  )) {
    const base = from.startsWith("@/") ? WEB_ROOT : path.dirname(filePath);
    if (
      path.resolve(base, from.replace(/^@\//, "")) !==
      source.replace(/\.tsx?$/, "")
    )
      continue;
    const match = new RegExp(
      `(?:^|[\\s,])${name}(?:\\s+as\\s+(\\w+))?\\s*(?:,|$)`,
    ).exec(names);
    if (match) return match[1] ?? name;
  }
  return null;
};
for (const file of codeFiles) {
  for (const [, group, body] of file.code.matchAll(
    /^(?:export )?const (\w+) = stylex\.create\(\{\n(.*?)^\}\);/gms,
  )) {
    const users = codeFiles
      .map((user) => ({
        code: user.code,
        local: user === file ? group : importedAs(user, file.filePath, group),
      }))
      .filter(({ local }) => local);
    const isUsed = (name) =>
      users.some(({ code, local }) =>
        new RegExp(`(?<![\\w.])${local}\\.${name}\\b`).test(code),
      );
    for (const [, name] of body.matchAll(/^ {2}(\w+)(?=[:,])/gm)) {
      if (!isUsed(name)) {
        errors.push(
          `Unused style ${group}.${name} in ${path.relative(WEB_ROOT, file.filePath)}`,
        );
      }
    }
  }
}

// 20. Exported SVG diagram typography contract (static SVGs are also enforced at build time in
// lib/diagram-styles.ts; this guards interactive TSX diagrams and the final exported HTML).
const FORBIDDEN_SVG_CSS_RE =
  /(?<![\w-])(?:(?:font(?:-(?:size|family|weight|style|variant-numeric))?|letter-spacing|text-transform)\s*:|fill\s*:\s*#)/i;
const FORBIDDEN_SVG_TEXT_PROPS = new Set([
  "fontsize",
  "fontfamily",
  "fontweight",
  "fontstyle",
  "letterspacing",
  "texttransform",
  "fontvariantnumeric",
]);
const svgHtmlProcessor = unified().use(rehypeRaw);
let checkedSvgDiagrams = 0;
let checkedSvgTexts = 0;

for (const filePath of htmlFiles) {
  const rel = path.relative(OUT_DIR, filePath);
  const content = htmlContents
    .get(filePath)
    .replace(/<(script|pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  for (const [svgMarkup] of content.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi)) {
    if (!/<(?:style|text|tspan)\b/i.test(svgMarkup)) continue;
    const tree = svgHtmlProcessor.runSync({
      type: "root",
      children: [{ type: "raw", value: svgMarkup }],
    });
    let hasText = false;
    visit(tree, "element", (node) => {
      if (node.tagName === "style") {
        const css = node.children
          .map((child) => (child.type === "text" ? child.value : ""))
          .join("")
          .replace(/\/\*[\s\S]*?\*\//g, "");
        const match = css.match(FORBIDDEN_SVG_CSS_RE);
        if (match) {
          errors.push(
            `Forbidden typography/fill CSS "${match[0]}" inside exported diagram <style> in out/${rel}`,
          );
        }
        return;
      }
      if (node.tagName !== "text" && node.tagName !== "tspan") return;
      for (const [key, value] of Object.entries(node.properties ?? {})) {
        if (value === undefined || value === null || value === false) continue;
        const norm = key.toLowerCase().replaceAll("-", "");
        const text = String(value).trim();
        if (FORBIDDEN_SVG_TEXT_PROPS.has(norm)) {
          errors.push(
            `Forbidden inline attribute "${key}" on exported <${node.tagName}> in out/${rel}`,
          );
        } else if (norm === "fill" && text.startsWith("#")) {
          errors.push(
            `Forbidden hardcoded hex fill="${text}" on exported <${node.tagName}> in out/${rel}`,
          );
        } else if (
          norm === "style" &&
          FORBIDDEN_SVG_CSS_RE.test(text.replace(/\/\*[\s\S]*?\*\//g, ""))
        ) {
          errors.push(
            `Forbidden inline typography/fill style on exported <${node.tagName}> in out/${rel}`,
          );
        }
      }
      if (node.tagName === "text") {
        hasText = true;
        checkedSvgTexts++;
        const cls = node.properties?.className;
        const hasClass = Array.isArray(cls)
          ? cls.some((c) => String(c).trim().length > 0)
          : typeof cls === "string" && cls.trim().length > 0;
        if (!hasClass) {
          errors.push(
            `Exported diagram <text> missing StyleX class in out/${rel}`,
          );
        }
      }
    });
    if (hasText) checkedSvgDiagrams++;
  }
}
if (checkedSvgDiagrams === 0 || checkedSvgTexts === 0) {
  errors.push(
    `Expected exported SVG diagrams to be verified (found ${checkedSvgDiagrams} diagrams, ${checkedSvgTexts} <text> elements)`,
  );
}

if (errors.length > 0) {
  console.error("VERIFY FAILED:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `VERIFY OK: ${EXPECTED_FILES.length} expected files present, ${exportedIndexableUrls.size}/${expectedIndexableUrls.size} exported indexable HTML pages matched SSOT 1:1 (${htmlFiles.length} total HTML + ${jsFiles.length} static JS + sitemap/robots/rss/llms/llms-full/_headers/_redirects scanned), ${checkedLinkCount} internal links & ${checkedFragmentCount} HTML + ${checkedLlmsFullFragmentCount} llms-full fragment anchors verified, ${checkedJsonLdCount} JSON-LD blocks valid (${checkedOrgLdCount} Organization + ${checkedPersonLdCount} Person invariants verified), 0 forbidden leaks, 0 KaTeX errors/accents, full prose @handle scan passed (${scannedProseBlocks} prose blocks across ${scannedProsePages} pages), ${sourceFiles.length} source files leak-free, ${POLITICIAN_GUIDE_SCENARIOS.length} guide presets + s.r.o. + A20 parity invariants checked, ${checkedSvgDiagrams} SVG diagrams (${checkedSvgTexts} <text> elements) passed Check #20.`,
);
