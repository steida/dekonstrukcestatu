// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import { ARTICLE_MARKER_COMMENT_RE, ArticleMarker } from "./article-markers";
import { ALL_DIAGRAMS_BY_ID, DiagramId } from "./diagram-specs";
import {
  ALL_DOCS,
  DANOVA_REFORMA_DOC,
  DOPLNENI_DOC,
  FLAGSHIP_DOCS,
  getDocFilePath,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
  SITE_DESCRIPTION,
  SITE_URL,
  STATIC_SITE_PAGES,
  VYZKUM_HR_STUDIES,
} from "./documents";
import { renderImplementaceMarkdown } from "./implementace-content";
import { readRawMarkdownFile } from "./markdown";
import { CURATED_MEDIA } from "./media";
import { SITE_LAUNCH_END_DATE } from "./news";
import { getRevisionTargets, REVISIONS } from "./revisions";
import { toIsoTimestamp, type IsoTimestamp, type PlainDateIso } from "./types";
import { ALL_VIDEOS_BY_ID } from "./videos";

function absUrl(relPath: string): string {
  return relPath === "/" ? SITE_URL : `${SITE_URL}${relPath}`;
}

function mapOutsideCode(
  markdown: string,
  fn: (segment: string) => string,
): string {
  const codePattern = /(```[\s\S]*?```|`[^`\n]+`)/g;
  return markdown
    .split(codePattern)
    .map((part, index) => (index % 2 === 1 ? part : fn(part)))
    .join("");
}

function prepareForLlmsFull(raw: string, docUrl: string): string {
  return mapOutsideCode(raw, (segment) =>
    segment
      .replace(ARTICLE_MARKER_COMMENT_RE, (_match, rawToken: string) => {
        const parsed = ArticleMarker.fromUnknown(rawToken);
        if (!parsed.ok) {
          throw new Error(
            `Unknown article marker "${rawToken}" while generating llms-full.txt for ${docUrl}`,
            { cause: parsed.error },
          );
        }
        const token = parsed.value;
        if (token === "GRID_TOGGLE") {
          return "(Na webu je zde tlačítko pro zapnutí typografické mřížky, zkratka Shift + G.)";
        }
        if (token === "TWO_POSTCARDS") {
          return "---";
        }
        if (DiagramId.is(token)) {
          const spec = ALL_DIAGRAMS_BY_ID[token];
          const cleanCaption = spec.caption.trim().replace(/[.:\s]+$/, "");
          const terminal = /[!?]$/.test(cleanCaption) ? "" : ".";
          return `> **Diagram – ${cleanCaption}${terminal}** ${spec.description}`;
        }
        const spec = ALL_VIDEOS_BY_ID[token];
        const originSuffix = spec.origin
          ? ` (${spec.origin.label}: ${spec.origin.href})`
          : "";
        return `> **Video – ${spec.title} (${spec.durationLabel}).** ${spec.description}${originSuffix}`;
      })
      // Keep consistent • bullets inside table cells and convert standalone <br> to "; "
      .replace(/\s*<br\s*\/?>\s*•\s*/gi, " • ")
      .replace(/\s*<br\s*\/?>\s*/gi, "; ")
      // Normalize any canonical/non-www self-links (parity with lib/markdown.ts)
      .replace(
        /\]\(https?:\/\/(?:www\.)?dekonstrukcestatu\.cz(\/[^)\s]*)?\)/gi,
        (_m, relPath: string | undefined) =>
          `](${!relPath || relPath === "/" ? SITE_URL : `${SITE_URL}${relPath}`})`,
      )
      // Make internal markdown links and bare #fragment anchors absolute URLs
      .replace(
        /\]\((\/[^)\s]*)\)/g,
        (_m, relPath: string) => `](${absUrl(relPath)})`,
      )
      .replace(/\]\((#[^)\s]+)\)/g, `](${docUrl}$1)`),
  ).trim();
}

function formatFullSection({
  url,
  isoDate,
  modifiedIsoDate,
  body,
}: {
  url: string;
  isoDate: PlainDateIso;
  modifiedIsoDate?: PlainDateIso;
  body: string;
}): string {
  return `\n---\n\nURL: ${url}\nDatum: ${isoDate}\nAktualizováno: ${modifiedIsoDate ?? isoDate}\nAutor: Daniel Steigerwald (Dekonstrukce státu)\n\n${body}\n`;
}

function formatBullet(
  title: string,
  url: string,
  description: string,
  indent = "",
): string {
  return `${indent}- [${title}](${absUrl(url)}): ${description}`;
}

function getRequiredStaticPages() {
  const implementacePage = STATIC_SITE_PAGES.find(
    (page) => page.url === "/danova-reforma/implementace",
  );
  const vyzkumIndexPage = STATIC_SITE_PAGES.find(
    (page) => page.url === "/danova-reforma/vyzkum",
  );
  if (!implementacePage || !vyzkumIndexPage) {
    throw new Error(
      "Required static pages (/danova-reforma/implementace, /danova-reforma/vyzkum) missing from STATIC_SITE_PAGES.",
    );
  }
  return { implementacePage, vyzkumIndexPage };
}

function buildFullArticleSections(): string[] {
  const { implementacePage } = getRequiredStaticPages();
  const sections: string[] = [];

  for (const doc of FLAGSHIP_DOCS) {
    const docUrl = absUrl(doc.url);
    const cleaned = prepareForLlmsFull(
      readRawMarkdownFile(getDocFilePath(doc.url)),
      docUrl,
    );
    sections.push(
      formatFullSection({
        url: docUrl,
        isoDate: doc.isoDate,
        modifiedIsoDate: doc.modifiedIsoDate,
        body: cleaned,
      }),
    );

    // Place the practical EU implementation roadmap right after Doplnění
    if (doc.url === DOPLNENI_DOC.url) {
      sections.push(
        formatFullSection({
          url: absUrl(implementacePage.url),
          isoDate: implementacePage.isoDate,
          modifiedIsoDate: implementacePage.modifiedIsoDate,
          body: renderImplementaceMarkdown(implementacePage.title, SITE_URL),
        }),
      );
    }
  }

  return sections;
}

function buildLlmsOutputs(): { llmsTxt: string; llmsFullTxt: string } {
  const { implementacePage, vyzkumIndexPage } = getRequiredStaticPages();
  const mainPages = STATIC_SITE_PAGES.filter(
    (page) => page.llmsSection === "main",
  );
  const blogEssays = ALL_DOCS.filter(
    (doc) => doc.llmsSection === "blog-essays",
  );
  const factChecks = ALL_DOCS.filter(
    (doc) => doc.llmsSection === "fact-checks",
  );
  const standaloneArticles = STATIC_SITE_PAGES.filter(
    (page) => page.type === "article",
  );

  const fullArticleSections = buildFullArticleSections();
  const totalArticles = ALL_DOCS.length + standaloneArticles.length;
  const fullDocCount = fullArticleSections.length;

  const llmsTxt = `# Dekonstrukce státu

> ${SITE_DESCRIPTION}

- Web: ${SITE_URL}
- X (Dekonstrukce státu): https://x.com/dekonstrukcecz
- Autor: Daniel Steigerwald – programátor (Evolu) a zakladatel Dekonstrukce státu (${SITE_URL}/o-autorovi · https://x.com/steidacz)
- Kontakt (média, přednášky, opravy, podpora): info@dekonstrukcestatu.cz
- GitHub: https://github.com/steida/dekonstrukcestatu
- Licence: CC BY 4.0 (texty – uveďte autora Daniel Steigerwald, Dekonstrukce státu a odkaz) / MIT (kód a výpočty)
- Sitemap: ${SITE_URL}/sitemap.xml
- RSS: ${SITE_URL}/rss.xml
- Výběr hlavních textů v plném znění (${fullDocCount} z ${totalArticles} článků): ${SITE_URL}/llms-full.txt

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

  const escapedSite = SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const indexedPageCount = new Set(
    [
      ...llmsTxt.matchAll(
        new RegExp(`\\]\\((${escapedSite}(?:/[^)]*)?)\\)`, "g"),
      ),
    ]
      .map((m) => m[1])
      .filter((u) => !/\.(?:xml|txt)$/i.test(u)),
  ).size;

  const expectedTotalPages = ALL_DOCS.length + STATIC_SITE_PAGES.length;
  if (indexedPageCount !== expectedTotalPages) {
    throw new Error(
      `llms.txt indexed ${indexedPageCount} pages, expected ${expectedTotalPages} (ALL_DOCS + STATIC_SITE_PAGES).`,
    );
  }

  const fullSections = [
    `# Dekonstrukce státu – Výběr hlavních textů v plném znění (${fullDocCount} z ${totalArticles} článků)

- Zdroj: ${SITE_URL}
- Kompletní rozcestník všech ${indexedPageCount} stránek webu (včetně ${PITVA_PAQ_CHAPTERS.length} kapitol forenzního auditu studie Chytřejší daně od PAQ Research, Centra veřejných financí [CVF] a IDEA při CERGE-EI a ${VYZKUM_HR_STUDIES.length} výzkumných studií Hall–Rabushka Flat Tax): ${SITE_URL}/llms.txt
- X (Dekonstrukce státu): https://x.com/dekonstrukcecz
- Autor: Daniel Steigerwald (${SITE_URL}/o-autorovi · https://x.com/steidacz)
- Licence: CC BY 4.0 (texty – uveďte autora Daniel Steigerwald, Dekonstrukce státu a odkaz) / MIT (kód a výpočty)
- Kontakt: info@dekonstrukcestatu.cz
`,
    ...fullArticleSections,
  ];

  return { llmsTxt, llmsFullTxt: fullSections.join("\n") };
}

export function generateLlmsTxt(): string {
  return buildLlmsOutputs().llmsTxt;
}

export function generateLlmsFullTxt(): string {
  return buildLlmsOutputs().llmsFullTxt;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const RFC822_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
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
] as const;

// Formátové invarianty (kalendářní datum, rozsah hodin/minut/sekund a časový posun)
// garantují Evolu Type schémata (`PlainDateIso`, `IsoTimestamp`) už při importu modulů v `lib/`.
function isoToRfc822(isoOrDate: PlainDateIso | IsoTimestamp): string {
  const normalized = toIsoTimestamp(isoOrDate);
  const yyyy = normalized.slice(0, 4);
  const mm = normalized.slice(5, 7);
  const dd = normalized.slice(8, 10);
  const time = normalized.slice(11, 19);
  const tz = `${normalized.slice(19, 22)}${normalized.slice(23, 25)}`;
  const weekday =
    RFC822_DAYS[
      new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd))).getUTCDay()
    ];
  const month = RFC822_MONTHS[Number(mm) - 1];
  return `${weekday}, ${dd} ${month} ${yyyy} ${time} ${tz}`;
}

interface RssItem {
  readonly title: string;
  readonly url: string;
  readonly pubDate: string;
  readonly latestIso: IsoTimestamp;
  readonly latestTimestamp: number;
  readonly category: string;
  readonly description: string;
}

interface RssSourceEntry {
  readonly title: string;
  readonly url: string;
  readonly isoDate: PlainDateIso;
  readonly publishedTime?: IsoTimestamp;
  readonly modifiedIsoDate?: PlainDateIso;
  readonly category?: string;
  readonly description: string;
}

const RSS_IMAGE_PATH = "/images/rss-icon-144.png";
const RSS_IMAGE_SIZE = 144;

export function generateRssXml(): string {
  const latestRevisionTimeByUrl = new Map<
    string,
    { isoDate: PlainDateIso; publishedTime: IsoTimestamp; timestamp: number }
  >();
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

  function toRssItem(entry: RssSourceEntry, fallbackCategory: string): RssItem {
    const pubIso = toIsoTimestamp(entry.publishedTime ?? entry.isoDate);
    const pubTimestamp = Date.parse(pubIso);
    const latestRev = latestRevisionTimeByUrl.get(entry.url);
    const modIso = entry.modifiedIsoDate
      ? latestRev && latestRev.isoDate === entry.modifiedIsoDate
        ? latestRev.publishedTime
        : toIsoTimestamp(entry.modifiedIsoDate)
      : null;
    const modTimestamp = modIso ? Date.parse(modIso) : Number.NEGATIVE_INFINITY;
    const latestIso = modIso && modTimestamp > pubTimestamp ? modIso : pubIso;

    return {
      title: entry.title,
      url: absUrl(entry.url),
      pubDate: isoToRfc822(pubIso),
      latestIso,
      latestTimestamp: Math.max(pubTimestamp, modTimestamp),
      category: entry.category ?? fallbackCategory,
      description: entry.description,
    };
  }

  const mediaRssItems: RssItem[] = CURATED_MEDIA.flatMap((item) => {
    if (
      item.addedIsoDate === undefined ||
      item.addedIsoDate <= SITE_LAUNCH_END_DATE ||
      item.includeInRss === false
    ) {
      return [];
    }
    const pubIso = toIsoTimestamp(item.addedTime ?? item.addedIsoDate);
    const pubTimestamp = Date.parse(pubIso);
    return [
      {
        title: `${item.outlet}: ${item.title}`,
        url: item.href,
        pubDate: isoToRfc822(pubIso),
        latestIso: pubIso,
        latestTimestamp: pubTimestamp,
        category: "Média",
        description: item.note ?? item.title,
      },
    ];
  });

  const revisionRssItems: RssItem[] = REVISIONS.filter(
    (rev) => rev.includeInRss,
  ).map((rev) => {
    const pubIso = rev.publishedTime;
    const pubTimestamp = Date.parse(pubIso);
    const permalink = `${SITE_URL}/novinky#${rev.id}`;
    return {
      title: `${rev.kind}: ${rev.title}`,
      url: permalink,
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
    ...ALL_DOCS.map((doc) =>
      toRssItem(
        doc.sitemapHub === "vyzkum" && doc.seoTitle
          ? { ...doc, title: doc.seoTitle }
          : doc,
        "Publikace",
      ),
    ),
    ...mediaRssItems,
    ...revisionRssItems,
  ].toSorted((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));

  const revisionTimestamps = REVISIONS.map((rev) => ({
    latestIso: rev.publishedTime,
    latestTimestamp: Date.parse(rev.publishedTime),
  }));

  const latestBuildItem = [...rssItems, ...revisionTimestamps].reduce(
    (latest, current) =>
      current.latestTimestamp > latest.latestTimestamp ? current : latest,
  );
  const rssLastBuildDate = isoToRfc822(latestBuildItem.latestIso);

  return `<?xml version="1.0" encoding="UTF-8"?>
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
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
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
}
