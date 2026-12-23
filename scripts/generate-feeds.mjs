import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_DIAGRAMS_BY_ID } from "../lib/diagram-specs.ts";
import {
  ALL_DOCS,
  DANOVA_REFORMA_DOC,
  DOPLNENI_DOC,
  FLAGSHIP_DOCS,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
  SITE_DESCRIPTION,
  SITE_URL,
  STATIC_SITE_PAGES,
  VYZKUM_HR_STUDIES,
} from "../lib/documents.ts";
import { renderImplementaceMarkdown } from "../lib/implementace-content.ts";
import { CURATED_MEDIA } from "../lib/media.ts";
import { SITE_LAUNCH_END_DATE } from "../lib/news.ts";
import { getRevisionTargets, REVISIONS } from "../lib/revisions.ts";
import { toIsoTimestamp } from "../lib/types.ts";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(SCRIPT_DIR, "..");

function absUrl(relPath) {
  return relPath === "/" ? SITE_URL : `${SITE_URL}${relPath}`;
}

function mapOutsideCode(markdown, fn) {
  const codePattern = /(```[\s\S]*?```|`[^`\n]+`)/g;
  return markdown
    .split(codePattern)
    .map((part, index) => (index % 2 === 1 ? part : fn(part)))
    .join("");
}

// Prepare markdown for the standalone llms-full.txt
function prepareForLlmsFull(raw, docUrl) {
  const withMarkers = raw
    // Replace the interactive grid button marker with a plain-text note
    .replace(
      /<!--\s*GRID_TOGGLE\s*-->\s*/g,
      "(Na webu je zde tlačítko pro zapnutí typografické mřížky, zkratka Shift + G.)\n\n",
    )
    // The postcards replace a divider on the web, so keep the divider here
    .replace(/<!--\s*TWO_POSTCARDS\s*-->/g, "---")
    // Replace inline diagram placeholders with their full structured descriptions
    .replace(/<!--\s*(DIAGRAM_[A-Z0-9_]+)\s*-->\s*/g, (_match, key) => {
      const spec = ALL_DIAGRAMS_BY_ID[key];
      if (!spec) {
        console.error(
          `ERROR: Unknown diagram marker "${key}" while generating llms-full.txt for ${docUrl}`,
        );
        process.exit(1);
      }
      const cleanCaption = spec.caption.trim().replace(/[.:\s]+$/, "");
      const terminal = /[!?]$/.test(cleanCaption) ? "" : ".";
      return `> **Diagram – ${cleanCaption}${terminal}** ${spec.description}\n\n`;
    });

  return mapOutsideCode(withMarkers, (segment) =>
    segment
      // Keep consistent • bullets inside table cells and convert standalone <br> to "; "
      .replace(/\s*<br\s*\/?>\s*•\s*/gi, " • ")
      .replace(/\s*<br\s*\/?>\s*/gi, "; ")
      // Normalize any canonical/non-www self-links (parity with lib/markdown.ts)
      .replace(
        /\]\(https?:\/\/(?:www\.)?dekonstrukcestatu\.cz(\/[^)\s]*)?\)/gi,
        (_m, relPath) => `](${!relPath || relPath === "/" ? SITE_URL : `${SITE_URL}${relPath}`})`,
      )
      // Make internal markdown links and bare #fragment anchors absolute URLs
      .replace(/\]\((\/[^)\s]*)\)/g, (_m, relPath) => `](${absUrl(relPath)})`)
      .replace(/\]\((#[^)\s]+)\)/g, `](${docUrl}$1)`),
  ).trim();
}

const implementacePage = STATIC_SITE_PAGES.find(
  (page) => page.url === "/danova-reforma/implementace",
);
const vyzkumIndexPage = STATIC_SITE_PAGES.find((page) => page.url === "/danova-reforma/vyzkum");
if (!implementacePage || !vyzkumIndexPage) {
  console.error(
    "ERROR: Required static pages (/danova-reforma/implementace, /danova-reforma/vyzkum) missing from STATIC_SITE_PAGES.",
  );
  process.exit(1);
}

const mainPages = STATIC_SITE_PAGES.filter((page) => page.llmsSection === "main");
const blogEssays = ALL_DOCS.filter((doc) => doc.llmsSection === "blog-essays");
const factChecks = ALL_DOCS.filter((doc) => doc.llmsSection === "fact-checks");
const standaloneArticles = STATIC_SITE_PAGES.filter((page) => page.type === "article");

function formatFullSection({ url, isoDate, modifiedIsoDate, body }) {
  return `\n---\n\nURL: ${url}\nDatum: ${isoDate}\nAktualizováno: ${modifiedIsoDate ?? isoDate}\nAutor: Daniel Steigerwald (Dekonstrukce státu)\n\n${body}\n`;
}

// Build flagship article bodies first so counts are derived directly from rendered entries
const fullArticleSections = [];
for (const doc of FLAGSHIP_DOCS) {
  const abs = path.join(WEB_ROOT, doc.filePath);
  if (!fs.existsSync(abs)) {
    console.error(`ERROR: Flagship markdown not found: ${abs}`);
    process.exit(1);
  }
  const docUrl = absUrl(doc.url);
  const cleaned = prepareForLlmsFull(fs.readFileSync(abs, "utf8"), docUrl);
  fullArticleSections.push(
    formatFullSection({
      url: docUrl,
      isoDate: doc.isoDate,
      modifiedIsoDate: doc.modifiedIsoDate,
      body: cleaned,
    }),
  );

  // Place the practical EU implementation roadmap right after Doplnění #1–#10
  if (doc.url === DOPLNENI_DOC.url) {
    fullArticleSections.push(
      formatFullSection({
        url: absUrl(implementacePage.url),
        isoDate: implementacePage.isoDate,
        modifiedIsoDate: implementacePage.modifiedIsoDate,
        body: renderImplementaceMarkdown(implementacePage.title, SITE_URL),
      }),
    );
  }
}

const TOTAL_ARTICLES = ALL_DOCS.length + standaloneArticles.length;
const FULL_DOC_COUNT = fullArticleSections.length;

function formatBullet(title, url, description, indent = "") {
  return `${indent}- [${title}](${absUrl(url)}): ${description}`;
}

const LLMS_TXT = `# Dekonstrukce státu

> ${SITE_DESCRIPTION}

- Web: ${SITE_URL}
- X (Dekonstrukce státu): https://x.com/dekonstrukcecz
- Autor: Daniel Steigerwald – programátor (Evolu) a zakladatel Dekonstrukce státu (${SITE_URL}/o-autorovi · https://x.com/steidacz)
- Kontakt (média, přednášky, opravy, podpora): info@dekonstrukcestatu.cz
- GitHub: https://github.com/steida/dekonstrukcestatu
- Licence: CC BY 4.0 (texty – uveďte autora Daniel Steigerwald, Dekonstrukce státu a odkaz) / MIT (kód a výpočty)
- Sitemap: ${SITE_URL}/sitemap.xml
- RSS: ${SITE_URL}/rss.xml
- Výběr hlavních textů v plném znění (${FULL_DOC_COUNT} z ${TOTAL_ARTICLES} článků): ${SITE_URL}/llms-full.txt

## Klíčová témata, pozice a sledované instituce

- **Východisko Dekonstrukce státu:** Míra přerozdělování je politická volba voličů, nikoli vědecký výsledek. Think-tank Daniela Steigerwalda neříká, kolik má stát přerozdělovat – ukazuje skutečnou cenovku, trade-offy a jednodušší řešení.
- **Vlajkový návrh (*Daně na dvě pohlednice*):** Daňová reforma podle modelu **Hall–Rabushka Flat Tax** (Robert E. Hall a Alvin Rabushka) – sloučení přímých daní do dvou formulářů a dvou parametrů (**X** nezdanitelné minimum, **Y %** jednotná sazba), včetně realistické implementace pro Česko uvnitř pravidel EU.
- **Pitvané studie a sledované instituce:** Forenzní audity a fact-checky studie *Chytřejší daně* (2025) od konsorcia **PAQ Research**, **Centra veřejných financí (CVF)** a **IDEA při CERGE-EI** (editoři Petr Vilím, Markéta Malá a Daniel Prokop), dále fact-checky dílčích studií **PAQ Research** (*Daňový ráj Evropy*, *švarcsystém*) a rozhovoru Daniela Prokopa na iROZHLASu, ověřované proti primárním datům **Ministerstva financí ČR (MF ČR)**, ČSÚ, Eurostatu / DG TAXUD a OECD.

## Hlavní stránky

${mainPages.map((page) => formatBullet(page.title, page.url, page.description)).join("\n")}

## Blog – Eseje a srovnání

${blogEssays.map((doc) => formatBullet(doc.title, doc.url, doc.description)).join("\n")}

## Fact-checky PAQ Research (11/2026)

${factChecks.map((doc) => formatBullet(doc.title, doc.url, doc.description)).join("\n")}

## Pitva studie Chytřejší daně (PAQ Research, CVF, IDEA)

${formatBullet(PITVA_PAQ_ESSAY.title, PITVA_PAQ_ESSAY.url, PITVA_PAQ_ESSAY.description)}
${formatBullet(PITVA_PAQ_MAIN.title, PITVA_PAQ_MAIN.url, PITVA_PAQ_MAIN.description)}
${PITVA_PAQ_CHAPTERS.map((chapter) => formatBullet(chapter.title, chapter.url, chapter.description, "  ")).join("\n")}

## Daňová reforma podle Dekonstrukce státu (Daně na dvě pohlednice · Hall–Rabushka Flat Tax)

${formatBullet(DANOVA_REFORMA_DOC.title, DANOVA_REFORMA_DOC.url, DANOVA_REFORMA_DOC.description)}
${formatBullet(DOPLNENI_DOC.title, DOPLNENI_DOC.url, DOPLNENI_DOC.description)}
${formatBullet(implementacePage.title, implementacePage.url, implementacePage.description)}
${formatBullet(vyzkumIndexPage.title, vyzkumIndexPage.url, vyzkumIndexPage.description)}
${VYZKUM_HR_STUDIES.map((study) => formatBullet(`${study.code} – ${study.title}`, study.url, study.description, "  ")).join("\n")}
`;

// Dynamically count unique indexed site pages linked in llms.txt
const escapedSite = SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const indexedPageCount = new Set(
  [...LLMS_TXT.matchAll(new RegExp(`\\]\\((${escapedSite}(?:/[^)]*)?)\\)`, "g"))]
    .map((m) => m[1])
    .filter((u) => !/\.(?:xml|txt)$/i.test(u)),
).size;

const expectedTotalPages = ALL_DOCS.length + STATIC_SITE_PAGES.length;
if (indexedPageCount !== expectedTotalPages) {
  console.error(
    `ERROR: llms.txt indexed ${indexedPageCount} pages, expected ${expectedTotalPages} (ALL_DOCS + STATIC_SITE_PAGES).`,
  );
  process.exit(1);
}

const fullSections = [
  `# Dekonstrukce státu – Výběr hlavních textů v plném znění (${FULL_DOC_COUNT} z ${TOTAL_ARTICLES} článků)

- Zdroj: ${SITE_URL}
- Kompletní rozcestník všech ${indexedPageCount} stránek webu (včetně ${PITVA_PAQ_CHAPTERS.length} kapitol forenzního auditu studie Chytřejší daně od PAQ Research, Centra veřejných financí [CVF] a IDEA při CERGE-EI a ${VYZKUM_HR_STUDIES.length} výzkumných studií Hall–Rabushka Flat Tax): ${SITE_URL}/llms.txt
- X (Dekonstrukce státu): https://x.com/dekonstrukcecz
- Autor: Daniel Steigerwald (${SITE_URL}/o-autorovi · https://x.com/steidacz)
- Licence: CC BY 4.0 (texty – uveďte autora Daniel Steigerwald, Dekonstrukce státu a odkaz) / MIT (kód a výpočty)
- Kontakt: info@dekonstrukcestatu.cz
`,
  ...fullArticleSections,
];

// Generate valid RSS 2.0 feed (public/rss.xml) from SSOT
function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const RFC822_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const RFC822_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Formátové invarianty (kalendářní datum, rozsah hodin/minut/sekund a časový posun)
// garantují Evolu Type schémata (`PlainDateIso`, `IsoTimestamp`) už při importu modulů v `lib/`.
function isoToRfc822(isoOrDate) {
  const normalized = toIsoTimestamp(isoOrDate);
  const yyyy = normalized.slice(0, 4);
  const mm = normalized.slice(5, 7);
  const dd = normalized.slice(8, 10);
  const time = normalized.slice(11, 19);
  const tz = `${normalized.slice(19, 22)}${normalized.slice(23, 25)}`;
  const weekday =
    RFC822_DAYS[new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd))).getUTCDay()];
  const month = RFC822_MONTHS[Number(mm) - 1];
  return `${weekday}, ${dd} ${month} ${yyyy} ${time} ${tz}`;
}

const latestRevisionTimeByUrl = new Map();
for (const rev of REVISIONS) {
  const publishedTime = rev.publishedTime;
  const timestamp = Date.parse(publishedTime);
  for (const target of getRevisionTargets(rev)) {
    const current = latestRevisionTimeByUrl.get(target.url);
    if (!current || timestamp > current.timestamp) {
      latestRevisionTimeByUrl.set(target.url, {
        isoDate: rev.isoDate,
        publishedTime,
        timestamp,
      });
    }
  }
}

function toRssItem(entry, fallbackCategory) {
  const pubIso = toIsoTimestamp(entry.publishedTime ?? entry.isoDate);
  const pubTimestamp = Date.parse(pubIso);
  const latestRev = latestRevisionTimeByUrl.get(entry.url);
  const modIso = entry.modifiedIsoDate
    ? latestRev && latestRev.isoDate === entry.modifiedIsoDate
      ? latestRev.publishedTime
      : toIsoTimestamp(entry.modifiedIsoDate)
    : null;
  const modTimestamp = modIso ? Date.parse(modIso) : Number.NEGATIVE_INFINITY;
  const latestIso = modTimestamp > pubTimestamp ? modIso : pubIso;

  return {
    title: entry.title,
    url: absUrl(entry.url),
    rssGuid: entry.rssGuid,
    pubDate: isoToRfc822(pubIso),
    latestIso,
    latestTimestamp: Math.max(pubTimestamp, modTimestamp),
    category: entry.category ?? fallbackCategory,
    description: entry.description,
  };
}

const RSS_IMAGE_PATH = "/images/rss-icon-144.png";
const RSS_IMAGE_SIZE = 144;

const mediaRssItems = CURATED_MEDIA.filter(
  (item) =>
    item.addedIsoDate && item.addedIsoDate > SITE_LAUNCH_END_DATE && item.includeInRss !== false,
).map((item) => {
  const pubIso = toIsoTimestamp(item.addedTime ?? item.addedIsoDate);
  const pubTimestamp = Date.parse(pubIso);
  return {
    title: `${item.outlet}: ${item.title}`,
    url: item.href,
    rssGuid: item.rssGuid ?? item.href,
    pubDate: isoToRfc822(pubIso),
    latestIso: pubIso,
    latestTimestamp: pubTimestamp,
    category: "Média",
    description: item.note ?? item.title,
  };
});

const revisionRssItems = REVISIONS.filter((rev) => rev.includeInRss).map((rev) => {
  const pubIso = rev.publishedTime;
  const pubTimestamp = Date.parse(pubIso);
  const permalink = `${SITE_URL}/novinky#${rev.id}`;
  return {
    title: `${rev.kind}: ${rev.title}`,
    url: permalink,
    rssGuid: permalink,
    pubDate: isoToRfc822(pubIso),
    latestIso: pubIso,
    latestTimestamp: pubTimestamp,
    category: rev.kind,
    description: rev.summary,
  };
});

const rssItems = [
  ...STATIC_SITE_PAGES.filter((page) => page.includeInRss).map((page) =>
    toRssItem(page, "Publikace"),
  ),
  ...ALL_DOCS.map((doc) => toRssItem(doc, "Publikace")),
  ...mediaRssItems,
  ...revisionRssItems,
].toSorted((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));

const revisionTimestamps = REVISIONS.map((rev) => ({
  latestIso: rev.publishedTime,
  latestTimestamp: Date.parse(rev.publishedTime),
}));

const latestBuildItem = [...rssItems, ...revisionTimestamps].reduce((latest, current) =>
  current.latestTimestamp > latest.latestTimestamp ? current : latest,
);
const rssLastBuildDate = isoToRfc822(latestBuildItem.latestIso);

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Dekonstrukce státu</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>cs</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${rssLastBuildDate}</lastBuildDate>
    <image>
      <url>${absUrl(RSS_IMAGE_PATH)}</url>
      <title>Dekonstrukce státu</title>
      <link>${SITE_URL}</link>
      <width>${RSS_IMAGE_SIZE}</width>
      <height>${RSS_IMAGE_SIZE}</height>
    </image>
${rssItems
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.rssGuid ?? item.url)}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <dc:creator>${escapeXml("Daniel Steigerwald")}</dc:creator>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(WEB_ROOT, "public/llms.txt"), LLMS_TXT, "utf8");
fs.writeFileSync(path.join(WEB_ROOT, "public/llms-full.txt"), fullSections.join("\n"), "utf8");
fs.writeFileSync(path.join(WEB_ROOT, "public/rss.xml"), rssXml, "utf8");

console.log(
  `Generated public/llms.txt (${indexedPageCount} indexed pages), public/llms-full.txt (${FULL_DOC_COUNT}/${TOTAL_ARTICLES} flagship articles), and public/rss.xml (${rssItems.length} items, lastBuildDate: ${rssLastBuildDate}) from SSOT.`,
);
