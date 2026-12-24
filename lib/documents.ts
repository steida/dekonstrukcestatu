// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import {
  Boolean,
  NonEmptyTrimmedString100,
  array,
  brand,
  err,
  literal,
  nonEmptyArray,
  object,
  ok,
  optional,
  union,
  type TypeError,
} from "@evolu/common";
import { CINEMA_ASSETS, CINEMA_PATH } from "./cinema.ts";
import {
  HttpsUrl,
  IsoPartialDate,
  IsoTimestamp,
  NonEmptyTrimmedString160,
  NonEmptyTrimmedString300,
  OgImageUrl,
  PlainDateIso,
  RelFilePath,
  SiteAssetPath,
  SitePath,
  SitemapPriority,
  Slug,
  parseOrThrow,
} from "./types.ts";

export const SchemaAffiliation = object({
  "@type": literal("Organization"),
  name: NonEmptyTrimmedString160,
  url: optional(HttpsUrl),
});
export type SchemaAffiliation = typeof SchemaAffiliation.Output;

export const SchemaEntityRef = object({
  "@type": union("Thing", "Organization", "Person", "CreativeWork", "Report"),
  "@id": optional(HttpsUrl),
  name: NonEmptyTrimmedString160,
  jobTitle: optional(NonEmptyTrimmedString160),
  affiliation: optional(SchemaAffiliation),
  url: optional(HttpsUrl),
  sameAs: optional(union(HttpsUrl, nonEmptyArray(array(HttpsUrl)))),
});
export type SchemaEntityRef = typeof SchemaEntityRef.Output;

export const SchemaCitationAuthor = object({
  "@type": union("Organization", "Person"),
  name: NonEmptyTrimmedString160,
  url: optional(HttpsUrl),
});
export type SchemaCitationAuthor = typeof SchemaCitationAuthor.Output;

export const SchemaCitation = object({
  "@type": union("CreativeWork", "Report", "Article", "NewsArticle", "ScholarlyArticle"),
  "@id": optional(HttpsUrl),
  name: NonEmptyTrimmedString160,
  author: optional(nonEmptyArray(array(SchemaCitationAuthor))),
  datePublished: optional(IsoPartialDate),
  url: HttpsUrl,
});
export type SchemaCitation = typeof SchemaCitation.Output;

export const SchemaPartOf = object({
  name: NonEmptyTrimmedString160,
  url: SitePath,
});
export type SchemaPartOf = typeof SchemaPartOf.Output;

export const LlmsSection = union(
  "main",
  "blog-essays",
  "fact-checks",
  "pitva-paq",
  "danova-reforma",
);
export type LlmsSection = typeof LlmsSection.Output;

export const DocLlmsSection = union("blog-essays", "fact-checks", "pitva-paq", "danova-reforma");
export type DocLlmsSection = typeof DocLlmsSection.Output;

export const SitemapHub = union("publikace", "blog", "vyzkum");
export type SitemapHub = typeof SitemapHub.Output;

export const StaticPageType = union("website", "article");
export type StaticPageType = typeof StaticPageType.Output;

const DocMetaFields = object({
  slug: Slug,
  code: optional(NonEmptyTrimmedString100),
  shortTitle: NonEmptyTrimmedString100,
  title: NonEmptyTrimmedString160,
  seoTitle: optional(NonEmptyTrimmedString100),
  description: NonEmptyTrimmedString300,
  cardDescription: optional(NonEmptyTrimmedString300),
  filePath: RelFilePath,
  url: SitePath,
  isoDate: PlainDateIso,
  publishedTime: optional(IsoTimestamp),
  /** Datum věcné aktualizace obsahu (`YYYY-MM-DD`, ostře novější než `isoDate`; odpovídá poslední revizi v `lib/revisions.ts`). */
  modifiedIsoDate: optional(PlainDateIso),
  pages: optional(NonEmptyTrimmedString100),
  ogImage: optional(OgImageUrl),
  ogImageAlt: optional(NonEmptyTrimmedString300),
  category: NonEmptyTrimmedString100,
  llmsSection: DocLlmsSection,
  sitemapHub: SitemapHub,
  isFlagship: optional(Boolean),
  sitemapPriority: SitemapPriority,
  rssGuid: optional(HttpsUrl),
  about: optional(nonEmptyArray(array(SchemaEntityRef))),
  citation: optional(nonEmptyArray(array(SchemaCitation))),
  isPartOf: optional(SchemaPartOf),
});

export interface DocMetaError extends TypeError<"DocMeta"> {
  readonly url: SitePath;
  readonly reason: "PublishedTimeDateMismatch" | "ModifiedNotAfterPublished" | "UrlSlugMismatch";
}

export const DocMeta = brand(
  "DocMeta",
  DocMetaFields,
  (doc) => {
    if (doc.publishedTime !== undefined && !doc.publishedTime.startsWith(`${doc.isoDate}T`)) {
      return err<DocMetaError>({
        type: "DocMeta",
        url: doc.url,
        reason: "PublishedTimeDateMismatch",
      });
    }
    if (doc.modifiedIsoDate !== undefined && doc.modifiedIsoDate <= doc.isoDate) {
      return err<DocMetaError>({
        type: "DocMeta",
        url: doc.url,
        reason: "ModifiedNotAfterPublished",
      });
    }
    if (!doc.url.endsWith(`/${doc.slug}`)) {
      return err<DocMetaError>({
        type: "DocMeta",
        url: doc.url,
        reason: "UrlSlugMismatch",
      });
    }
    return ok();
  },
  (error) => {
    switch (error.reason) {
      case "PublishedTimeDateMismatch":
        return `Dokument "${error.url}" má publishedTime s jiným datem než isoDate.`;
      case "ModifiedNotAfterPublished":
        return `Dokument "${error.url}" má modifiedIsoDate, které není ostře novější než isoDate.`;
      case "UrlSlugMismatch":
        return `Dokument "${error.url}" nekončí vlastním slugem.`;
    }
  },
);
export type DocMeta = typeof DocMeta.Output;

const StaticSitePageMetaFields = object({
  url: SitePath,
  title: NonEmptyTrimmedString160,
  seoTitle: optional(NonEmptyTrimmedString100),
  absoluteTitle: optional(NonEmptyTrimmedString100),
  description: NonEmptyTrimmedString300,
  type: optional(StaticPageType),
  ogImage: OgImageUrl,
  ogImageAlt: NonEmptyTrimmedString300,
  isoDate: PlainDateIso,
  publishedTime: optional(IsoTimestamp),
  /** Datum věcné aktualizace obsahu (`YYYY-MM-DD`, ostře novější než `isoDate`). */
  modifiedIsoDate: optional(PlainDateIso),
  sitemapPriority: SitemapPriority,
  sitemapHub: optional(SitemapHub),
  llmsSection: LlmsSection,
  includeInRss: optional(Boolean),
  rssGuid: optional(HttpsUrl),
  category: optional(NonEmptyTrimmedString100),
});

export interface StaticSitePageMetaError extends TypeError<"StaticSitePageMeta"> {
  readonly url: SitePath;
  readonly reason: "PublishedTimeDateMismatch" | "ModifiedNotAfterPublished";
}

export const StaticSitePageMeta = brand(
  "StaticSitePageMeta",
  StaticSitePageMetaFields,
  (page) => {
    if (page.publishedTime !== undefined && !page.publishedTime.startsWith(`${page.isoDate}T`)) {
      return err<StaticSitePageMetaError>({
        type: "StaticSitePageMeta",
        url: page.url,
        reason: "PublishedTimeDateMismatch",
      });
    }
    if (page.modifiedIsoDate !== undefined && page.modifiedIsoDate <= page.isoDate) {
      return err<StaticSitePageMetaError>({
        type: "StaticSitePageMeta",
        url: page.url,
        reason: "ModifiedNotAfterPublished",
      });
    }
    return ok();
  },
  (error) =>
    error.reason === "PublishedTimeDateMismatch"
      ? `Stránka "${error.url}" má publishedTime s jiným datem než isoDate.`
      : `Stránka "${error.url}" má modifiedIsoDate, které není ostře novější než isoDate.`,
);
export type StaticSitePageMeta = typeof StaticSitePageMeta.Output;

/** Formátuje kalendářní datum {@link PlainDateIso} (`YYYY-MM-DD`) česky jako `"D. M. YYYY"` s nezlomitelnými mezerami. */
export function formatCzechDate(isoDate: PlainDateIso): string {
  const [year, month, day] = isoDate.split("-");
  return `${Number(day)}.\u00A0${Number(month)}.\u00A0${year}`;
}

export const SITE_URL: HttpsUrl = HttpsUrl.orThrow("https://www.dekonstrukcestatu.cz");

export const SITE_DESCRIPTION: NonEmptyTrimmedString300 = NonEmptyTrimmedString300.orThrow(
  "Nezávislý think-tank zaměřený na zjednodušování státu, daňovou reformu na dvě pohlednice, forenzní pitvy a fact-checky.",
);

export const DEFAULT_OG_IMAGE: SiteAssetPath = SiteAssetPath.orThrow("/images/og-default.png");
export const DEFAULT_OG_ALT: NonEmptyTrimmedString300 = NonEmptyTrimmedString300.orThrow(
  "Dekonstrukce státu – Nezávislý think-tank Daniela Steigerwalda",
);

const CHYTREJSI_DANE_PDF_URL: HttpsUrl = HttpsUrl.orThrow(
  "https://www.paqresearch.cz/content/files/2025/10/Chytrejsi_dane_2025-1.pdf",
);

export const ENTITY_PAQ: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Organization",
  name: "PAQ Research",
  url: "https://www.paqresearch.cz/",
});

export const ENTITY_CVF: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Organization",
  name: "Centrum veřejných financí (CVF)",
  url: "https://centrumverejnychfinanci.cz/",
});

export const ENTITY_IDEA: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Organization",
  name: "IDEA při CERGE-EI",
  url: "https://idea.cerge-ei.cz/",
});

export const ENTITY_PROKOP: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Person",
  name: "Daniel Prokop",
  jobTitle: "Sociolog a zakladatel PAQ Research",
  affiliation: {
    "@type": "Organization",
    name: "PAQ Research",
    url: "https://www.paqresearch.cz/",
  },
  sameAs: ["https://x.com/dan_prokop", "https://www.linkedin.com/in/daniel-prokop-819b2035/"],
});

export const ENTITY_HALL_RABUSHKA: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Thing",
  name: "Hall–Rabushka Flat Tax (rovná daň na dvě pohlednice)",
});

export const ENTITY_CHYTREJSI_DANE: SchemaEntityRef = SchemaEntityRef.orThrow({
  "@type": "Report",
  "@id": CHYTREJSI_DANE_PDF_URL,
  name: "Chytřejší daně: Návrh reformy pro odolné a prosperující Česko",
  url: CHYTREJSI_DANE_PDF_URL,
});

export const CITATION_HALL_RABUSHKA: SchemaCitation = SchemaCitation.orThrow({
  "@type": "CreativeWork",
  name: "The Flat Tax (Silver Anniversary Edition)",
  author: [
    { "@type": "Person", name: "Robert E. Hall" },
    { "@type": "Person", name: "Alvin Rabushka" },
  ],
  datePublished: "2007",
  url: "https://www.hoover.org/sites/default/files/flat_tax_silver_anniversary.pdf",
});

export const CITATION_CHYTREJSI_DANE: SchemaCitation = SchemaCitation.orThrow({
  "@type": "Report",
  "@id": CHYTREJSI_DANE_PDF_URL,
  name: "Chytřejší daně: Návrh reformy pro odolné a prosperující Česko",
  author: [
    {
      "@type": "Organization",
      name: "PAQ Research",
      url: "https://www.paqresearch.cz/",
    },
    {
      "@type": "Organization",
      name: "Centrum veřejných financí (CVF)",
      url: "https://centrumverejnychfinanci.cz/",
    },
    {
      "@type": "Organization",
      name: "IDEA při CERGE-EI",
      url: "https://idea.cerge-ei.cz/",
    },
  ],
  datePublished: "2025-09-11",
  url: CHYTREJSI_DANE_PDF_URL,
});

export const CITATION_PAQ_DANOVY_RAJ: SchemaCitation = SchemaCitation.orThrow({
  "@type": "Report",
  name: "Daňový ráj Evropy. Kapitál a majetek na rozdíl od práce takřka nedaníme",
  author: [
    {
      "@type": "Organization",
      name: "PAQ Research",
      url: "https://www.paqresearch.cz/",
    },
  ],
  datePublished: "2026-11-16",
  url: "https://www.paqresearch.cz/post/kapital-majetek/",
});

export const CITATION_EC_TAXATION_TRENDS: SchemaCitation = SchemaCitation.orThrow({
  "@type": "CreativeWork",
  name: "Data on Taxation Trends (DG TAXUD, Evropská komise)",
  author: [{ "@type": "Organization", name: "Evropská komise – DG TAXUD" }],
  datePublished: "2026",
  url: "https://taxation-customs.ec.europa.eu/taxation-1/economic-analysis-taxation/data-taxation-trends_en",
});

export const CITATION_IROZHLAS_PROKOP: SchemaCitation = SchemaCitation.orThrow({
  "@type": "NewsArticle",
  name: "Daníme práci, ale majetek téměř vůbec. Česko je v tom výjimečné, říká sociolog Prokop",
  author: [{ "@type": "Organization", name: "iROZHLAS.cz (Český rozhlas)" }],
  datePublished: "2026-11-25",
  url: "https://www.irozhlas.cz/ekonomika/danime-praci-ale-majetek-temer-vubec-cesko-je-v-tom-vyjimecne-rika-sociolog_2611251700_mst",
});

export const CITATION_PAQ_SVARCSYSTEM: SchemaCitation = SchemaCitation.orThrow({
  "@type": "Report",
  name: "Vláda chystá legalizaci více než 70 % švarcsystému. Zavádí jednu z nejděravějších definic v EU",
  author: [
    {
      "@type": "Organization",
      name: "PAQ Research",
      url: "https://www.paqresearch.cz/",
    },
  ],
  datePublished: "2026-09-15",
  url: "https://www.paqresearch.cz/post/vlada-chysta-legalizaci-vice-nez-70-svarcsystemu-zavadi-jednu-z-nejderavejsi-definic-v-eu/",
});

export const CITATION_PAQ_OSVC: SchemaCitation = SchemaCitation.orThrow({
  "@type": "Report",
  name: "Rovnější zdanění OSVČ",
  author: [
    {
      "@type": "Organization",
      name: "PAQ Research",
      url: "https://www.paqresearch.cz/",
    },
  ],
  datePublished: "2025-06",
  url: "https://www.paqresearch.cz/content/files/2025/06/PAQ_OSVC_Studie-3.pdf",
});

const OG_ALT_DANOVA_REFORMA: NonEmptyTrimmedString300 = NonEmptyTrimmedString300.orThrow(
  "Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici (Hall–Rabushka)",
);
const OG_ALT_PITVA_PAQ: NonEmptyTrimmedString300 = NonEmptyTrimmedString300.orThrow(
  "Forenzní audit studie Chytřejší daně (PAQ Research, CVF a IDEA)",
);

const PITVA_PAQ_ABOUT: readonly SchemaEntityRef[] = [
  ENTITY_CHYTREJSI_DANE,
  ENTITY_PAQ,
  ENTITY_CVF,
  ENTITY_IDEA,
];

const PITVA_PAQ_CHAPTER_PARENT: SchemaPartOf = SchemaPartOf.orThrow({
  name: "Komplikátoři v praxi: šestikapitolová pitva studie Chytřejší daně",
  url: "/blog/zjednodusovaci-a-komplikatori/audit",
});

const VYZKUM_HR_PARENT: SchemaPartOf = SchemaPartOf.orThrow({
  name: "Hloubkový výzkum Hall–Rabushka Flat Tax",
  url: "/danova-reforma/vyzkum",
});

export const DANOVA_REFORMA_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "danova-reforma",
    shortTitle: "Daňová reforma",
    title: "Daňová reforma podle Dekonstrukce státu",
    seoTitle: "Daňová reforma: Daně na dvě pohlednice",
    description:
      "Čistý daňový model od nuly: dvě pohlednice a dva parametry (X a Y %) pro levici i pravici. Každá koruna daněná jednou a jednotně.",
    cardDescription:
      "Čistý daňový model od nuly: dvě pohlednice a dva parametry (X a Y %) pro levici i pravici. Každá koruna daněná jednou a jednotně.",
    filePath: "content/danova-reforma/index.md",
    url: "/danova-reforma",
    isoDate: "2026-11-24",
    publishedTime: "2026-11-24T14:00:00+01:00",
    ogImage: "/images/og-danova-reforma.png",
    ogImageAlt: OG_ALT_DANOVA_REFORMA,
    category: "Publikace",
    llmsSection: "danova-reforma",
    sitemapHub: "publikace",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_HALL_RABUSHKA],
    citation: [CITATION_HALL_RABUSHKA, CITATION_CHYTREJSI_DANE],
  },
  "DANOVA_REFORMA_DOC",
);

export const DOPLNENI_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "doplneni",
    shortTitle: "Doplnění #1–#10",
    title: "Doplnění k článku „Daňová reforma podle Dekonstrukce státu“",
    seoTitle: "Doplnění #1–#10 k Daňové reformě",
    description:
      "Odpovědi na námitky z diskuse: ztráty, OSVČ, dvě pohlednice, dividendy, jednotná DPH v EU, pojišťovny, 0 % z kapitálových výnosů, děti i progresivní křivka.",
    filePath: "content/danova-reforma/doplneni.md",
    url: "/danova-reforma/doplneni",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T10:00:00+01:00",
    ogImage: "/images/og-doplneni.png",
    ogImageAlt: "Doplnění k Daním na dvě pohlednice – odpovědi na klíčové námitky",
    category: "Publikace",
    llmsSection: "danova-reforma",
    sitemapHub: "publikace",
    isFlagship: true,
    sitemapPriority: 0.9,
    about: [ENTITY_HALL_RABUSHKA],
    citation: [CITATION_HALL_RABUSHKA],
    isPartOf: {
      name: DANOVA_REFORMA_DOC.title,
      url: DANOVA_REFORMA_DOC.url,
    },
  },
  "DOPLNENI_DOC",
);

export const SPRAVEDLIVE_DANE_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "spravedlive-dane",
    shortTitle: "„Spravedlivé“ daně",
    title: "„Spravedlivé“ daně",
    seoTitle: "„Spravedlivé“ daně: kronika jedné floskule (1919–2026)",
    description:
      "Kronika hesla „spravedlivé daně“ (1919–2026): rovná daň ODS, cigarety ve Sněmovně, EET, kalkulačka ČSSD, Piráti, recyklace STAN i Kalousek.",
    filePath: "content/blog/spravedlive-dane.md",
    url: "/blog/spravedlive-dane",
    isoDate: "2026-12-23",
    publishedTime: "2026-12-23T10:30:00+01:00",
    ogImage: "/images/og-spravedlive-dane.png",
    ogImageAlt:
      "„Spravedlivé“ daně – kronika jedné politické floskule (1919–2026): rovná daň ODS, cigarety ve Sněmovně, EET, kalkulačka ČSSD, Piráti, STAN i Kalousek",
    category: "Esej",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [
      { "@type": "Thing", name: "Daňová politika v České republice" },
      { "@type": "Thing", name: "Spravedlivé daně" },
      ENTITY_CHYTREJSI_DANE,
    ],
    citation: [CITATION_CHYTREJSI_DANE],
  },
  "SPRAVEDLIVE_DANE_DOC",
);

export const DANOVA_PASMA_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "milionarska-dan-chudym-nepomaha-co-tedy",
    shortTitle: "Milionářská daň chudým nepomáhá. Co tedy?",
    title: "Milionářská daň chudým nepomáhá. Co tedy?",
    seoTitle: "Milionářská daň chudým nepomáhá. Co tedy?",
    description:
      "Pásma pro bohaté, milionářská zmrzlina i kouzelný vzoreček – „Když vyloučíte nemožné, pak to, co zbude, ať je to jakkoli nepravděpodobné, musí být pravda.“",
    filePath: "content/blog/milionarska-dan-chudym-nepomaha-co-tedy.md",
    url: "/blog/milionarska-dan-chudym-nepomaha-co-tedy",
    isoDate: "2026-12-14",
    publishedTime: "2026-12-14T08:00:00+01:00",
    ogImage: "/images/og-milionarska-dan-chudym-nepomaha-co-tedy.png",
    ogImageAlt:
      "Milionářská daň chudým nepomáhá. Co tedy? – dvě pohlednice vs. dnešní Česko, tenká špička rozpočtu, bumerang a pomoc přímo dole",
    category: "Esej",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_HALL_RABUSHKA],
    citation: [CITATION_HALL_RABUSHKA],
  },
  "DANOVA_PASMA_DOC",
);

export const CITATION_INLIST_MUSK: SchemaCitation = SchemaCitation.orThrow({
  "@type": "Article",
  name: "Ano, Elon Musk je masový vrah",
  author: [
    {
      "@type": "Person",
      name: "Martin Pánek",
      url: "https://inlist.cz/",
    },
  ],
  datePublished: "2026-12-01",
  url: "https://inlist.cz/ano-elon-musk-je-masovy-vrah/",
});

export const FILMOVE_POBIDKY_MUSK_PANEK_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "filmove-pobidky-musk-a-panek",
    shortTitle: "Filmové pobídky, Musk a Pánek",
    title: "Filmové pobídky jsou kapitalismus, Musk je masový vrah a Pánek souloží s ovcí",
    seoTitle: "Filmové pobídky, Musk a Pánek: tři titulky, žádná pravda",
    description:
      "O filmových pobídkách, Elonu Muskovi, článku Inlistu i o tom, proč současný stát neumí zjistit, co občané doopravdy chtějí.",
    filePath: "content/blog/filmove-pobidky-musk-a-panek.md",
    url: "/blog/filmove-pobidky-musk-a-panek",
    isoDate: "2026-12-07",
    publishedTime: "2026-12-07T18:48:00+01:00",
    ogImage: "/images/og-filmove-pobidky-musk-a-panek.png",
    ogImageAlt:
      "Filmové pobídky jsou kapitalismus, Musk je masový vrah a Pánek souloží s ovcí – přitom pravda není ani jedno.",
    category: "Esej",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [
      { "@type": "Thing", name: "Filmové pobídky v České republice" },
      {
        "@type": "Organization",
        name: "Státní fond audiovize",
        url: "https://sfa.gov.cz/",
      },
      { "@type": "Organization", name: "USAID" },
      {
        "@type": "Organization",
        name: "Institut liberálních studií",
        url: "https://inlist.cz/",
      },
    ],
    citation: [CITATION_INLIST_MUSK],
  },
  "FILMOVE_POBIDKY_MUSK_PANEK_DOC",
);

export const PROC_STAT_DANI_UZ_ZDANENE_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "proc-stat-dani-uz-zdanene",
    shortTitle: "Proč stát daní už zdaněné?",
    title: "Proč stát daní už zdaněné?",
    seoTitle: "Proč stát daní už zdaněné? Úspory a majetek",
    description:
      "Od výplaty, úspor, nemovitostí a akcií po exit tax a smrt. Jak vzniká fiskální mlha a proč Dekonstrukce státu neříká, kolik danit, jen jak je zjednodušit.",
    filePath: "content/blog/proc-stat-dani-uz-zdanene.md",
    url: "/blog/proc-stat-dani-uz-zdanene",
    isoDate: "2026-11-29",
    publishedTime: "2026-11-29T09:00:00+01:00",
    modifiedIsoDate: "2026-12-24",
    ogImage: "/images/og-proc-stat-dani-uz-zdanene.png",
    ogImageAlt:
      "Proč stát daní už zdaněné? – fiskální mlha, střet dvou modelů a Daně na dvě pohlednice",
    category: "Esej",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_HALL_RABUSHKA, ENTITY_CHYTREJSI_DANE],
    citation: [CITATION_CHYTREJSI_DANE],
  },
  "PROC_STAT_DANI_UZ_ZDANENE_DOC",
);

export const DANE_TYPOGRAFIE_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "dane-typografie-a-maly-princ",
    shortTitle: "Jak spolu souvisí daně, typografie a Malý princ?",
    title: "Jak spolu souvisí daně, typografie a Malý princ?",
    seoTitle: "Jak souvisí daně, typografie a Malý princ?",
    description:
      "Čtyři konstanty v CSS, celočíselná typografická mřížka a breakpointy ukazují totéž co Daně na dvě pohlednice: proč jednoduchost poráží složitost.",
    filePath: "content/blog/dane-typografie-a-maly-princ.md",
    url: "/blog/dane-typografie-a-maly-princ",
    isoDate: "2026-11-28",
    publishedTime: "2026-11-28T09:00:00+01:00",
    modifiedIsoDate: "2026-12-24",
    ogImage: "/images/og-dane-typografie-a-maly-princ.png",
    ogImageAlt:
      "Jak spolu souvisí daně, typografie a Malý princ? – jednoduchost v typografii, v daních i ve státě",
    category: "Design & stát",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_HALL_RABUSHKA],
  },
  "DANE_TYPOGRAFIE_DOC",
);

export const SROVNANI_REFOREM_DOC: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "dekonstrukce-statu-vs-chytrejsi-dane",
    shortTitle: "Srovnání: dvě pohlednice vs. Chytřejší daně",
    title: "Dekonstrukce státu vs. Chytřejší daně: srovnání za tři minuty",
    seoTitle: "Srovnání: dvě pohlednice vs. Chytřejší daně",
    description:
      "Tříminutové srovnání dvou pohlednic a 224 stran Chytřejších daní (PAQ Research, CVF a IDEA): přehled v 7 oblastech, shody i rozdíly.",
    filePath: "content/blog/dekonstrukce-statu-vs-chytrejsi-dane.md",
    url: "/blog/dekonstrukce-statu-vs-chytrejsi-dane",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T23:00:00+01:00",
    ogImage: "/images/og-srovnani-reforem.png",
    ogImageAlt: "Dekonstrukce státu vs. Chytřejší daně: srovnání za tři minuty",
    category: "Srovnání",
    llmsSection: "blog-essays",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_HALL_RABUSHKA, ...PITVA_PAQ_ABOUT],
    citation: [CITATION_CHYTREJSI_DANE, CITATION_HALL_RABUSHKA],
  },
  "SROVNANI_REFOREM_DOC",
);

export const PITVA_PAQ_ESSAY: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "zjednodusovaci-a-komplikatori",
    code: "Esej",
    shortTitle: "Zjednodušovači a komplikátoři",
    title: "Zjednodušovači, komplikátoři a 224 stran Chytřejších daní",
    seoTitle: "Komplikátoři a 224 stran Chytřejších daní",
    description:
      "Proč 224stránková studie PAQ Research, CVF a IDEA při CERGE-EI místo zjednodušení lepí přes 30 záplat, kde si protiřečí a v čem mají autoři pravdu.",
    filePath: "content/blog/zjednodusovaci-a-komplikatori/index.md",
    url: "/blog/zjednodusovaci-a-komplikatori",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T14:00:00+01:00",
    ogImage: "/images/og-pitva-paq.png",
    ogImageAlt: OG_ALT_PITVA_PAQ,
    category: "Esej & forenzní audit",
    llmsSection: "pitva-paq",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: PITVA_PAQ_ABOUT,
    citation: [CITATION_CHYTREJSI_DANE],
  },
  "PITVA_PAQ_ESSAY",
);

export const PITVA_PAQ_MAIN: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "audit",
    code: "00",
    shortTitle: "Hlavní syntéza",
    title:
      "Komplikátoři v praxi: šestikapitolová pitva studie Chytřejší daně (PAQ Research, CVF a IDEA)",
    seoTitle: "Pitva Chytřejších daní (PAQ, CVF, IDEA)",
    description:
      "Forenzní audit 224 stran Chytřejších daní (PAQ Research, CVF, IDEA při CERGE-EI): výpočty, katalog 12 chyb, citace a srovnání se dvěma pohlednicemi.",
    filePath: "content/blog/zjednodusovaci-a-komplikatori/audit.md",
    url: "/blog/zjednodusovaci-a-komplikatori/audit",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T12:00:00+01:00",
    pages: "224 stran studie",
    ogImage: "/images/og-audit-chytrejsi-dane.png",
    ogImageAlt:
      "Forenzní audit studie Chytřejší daně (224 stran) – šestikapitolová pitva návrhu PAQ Research, CVF a IDEA",
    category: "Forenzní audit",
    llmsSection: "pitva-paq",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: PITVA_PAQ_ABOUT,
    citation: [CITATION_CHYTREJSI_DANE],
  },
  "PITVA_PAQ_MAIN",
);

export const PITVA_PAQ_CHAPTERS: readonly DocMeta[] = parseOrThrow(
  array(DocMeta),
  [
    {
      slug: "01-ramovani-a-alternativy",
      code: "01",
      shortTitle: "Rámování a alternativy",
      title: "Kapitola 1: Rámování, „komplikátorství“ a slepé uličky alternativ",
      seoTitle: "Audit Chytřejších daní · Kap. 1: Rámování",
      description:
        "Audit kap. 1 studie Chytřejší daně (str. 1–66): proč zjednodušení ani transparentnost nejsou hlavním cílem reformy, desítky mechanismů a záplaty.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/01-ramovani-a-alternativy.md",
      url: "/blog/zjednodusovaci-a-komplikatori/01-ramovani-a-alternativy",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 1–66",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
    {
      slug: "02-zdaneni-prace",
      code: "02",
      shortTitle: "Zdanění práce",
      title: "Kapitola 2: Zdanění práce",
      seoTitle: "Audit Chytřejších daní · Kap. 2: Práce",
      description:
        "Audit kap. 2 Chytřejších daní (str. 67–97): parametrické záplaty místo sloučení odvodů, přifouknutá elasticita práce a klam nominální čisté mzdy.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace.md",
      url: "/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 67–97",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
    {
      slug: "03-zdaneni-spotreby",
      code: "03",
      shortTitle: "Zdanění spotřeby",
      title: "Kapitola 3: Zdanění spotřeby",
      seoTitle: "Audit Chytřejších daní · Kap. 3: Spotřeba",
      description:
        "Audit kap. 3 Chytřejších daní (str. 98–135): regresivní daně z hříchu, výchovné sociální inženýrství, EET a inflační šok přenesený na domácnosti.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/03-zdaneni-spotreby.md",
      url: "/blog/zjednodusovaci-a-komplikatori/03-zdaneni-spotreby",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 98–135",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
    {
      slug: "04-zdaneni-majetku",
      code: "04",
      shortTitle: "Zdanění majetku",
      title: "Kapitola 4: Zdanění majetku",
      seoTitle: "Audit Chytřejších daní · Kap. 4: Majetek",
      description:
        "Audit kap. 4 Chytřejších daní (str. 136–182): daň z nemovitostí a cenové mapy pozemků, nelikvidita vlastníků, dědická daň, daň z bohatství a exit tax.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku.md",
      url: "/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 136–182",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
    {
      slug: "05-zdaneni-firem",
      code: "05",
      shortTitle: "Zdanění zisků firem",
      title: "Kapitola 5: Zdanění zisků firem",
      seoTitle: "Audit Chytřejších daní · Kap. 5: Firmy",
      description:
        "Audit kap. 5 Chytřejších daní (str. 183–202): dobrá obhajoba okamžitých odpisů zadušená byrokratickými výjimkami, stropy a vybíráním vítězů.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/05-zdaneni-firem.md",
      url: "/blog/zjednodusovaci-a-komplikatori/05-zdaneni-firem",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 183–202",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
    {
      slug: "06-metodika-a-obskurantismus",
      code: "06",
      shortTitle: "Metodika a obskurantismus",
      title: "Kapitola 6: Metodika modelování, HDP, časové testy a anatomie obskurantismu",
      seoTitle: "Audit Chytřejších daní · Kap. 6: Metodika",
      description:
        "Audit kap. 6 a příloh Chytřejších daní (str. 203–222): černá skříňka Oxford Economics, arbitrární volby, časové testy a křížové ověření čísel studie.",
      filePath: "content/blog/zjednodusovaci-a-komplikatori/06-metodika-a-obskurantismus.md",
      url: "/blog/zjednodusovaci-a-komplikatori/06-metodika-a-obskurantismus",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T12:00:00+01:00",
      pages: "str. 203–222",
      ogImage: "/images/og-pitva-paq.png",
      ogImageAlt: OG_ALT_PITVA_PAQ,
      category: "Forenzní audit",
      llmsSection: "pitva-paq",
      sitemapHub: "blog",
      sitemapPriority: 0.8,
      about: PITVA_PAQ_ABOUT,
      citation: [CITATION_CHYTREJSI_DANE],
      isPartOf: PITVA_PAQ_CHAPTER_PARENT,
    },
  ],
  "PITVA_PAQ_CHAPTERS",
);

export const PITVA_PAQ_DANOVY_RAJ: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "fact-check-danovy-raj-evropy",
    code: "07",
    shortTitle: "Daňový ráj Evropy (11/2026)",
    title: "Fact-check studie PAQ Research „Daňový ráj Evropy“ (11/2026)",
    seoTitle: "Fact-check: Daňový ráj Evropy (PAQ 2026)",
    description:
      "Po započtení firemní daně leží zdanění kapitálu a majetku v ČR na mediánu EU (bez OSVČ 5,62 % HDP; ~5,17 % bez windfall tax). Ověření podle EK a OECD.",
    filePath: "content/blog/fact-check-danovy-raj-evropy.md",
    url: "/blog/fact-check-danovy-raj-evropy",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T16:00:00+01:00",
    pages: "Studie PAQ 11/2026",
    ogImage: "/images/og-danovy-raj-evropy.png",
    ogImageAlt: "Fact-check studie PAQ Research Daňový ráj Evropy (11/2026)",
    category: "Fact-check",
    llmsSection: "fact-checks",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.9,
    about: [ENTITY_PAQ, ENTITY_PROKOP],
    citation: [CITATION_PAQ_DANOVY_RAJ, CITATION_EC_TAXATION_TRENDS],
  },
  "PITVA_PAQ_DANOVY_RAJ",
);

export const PITVA_PAQ_IROZHLAS: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "danime-praci-ale-majetek-temer-vubec",
    code: "08",
    shortTitle: "Fact-check iROZHLASu (11/2026)",
    title: "„Daníme práci, ale majetek téměř vůbec?“ (fact-check iROZHLASu)",
    seoTitle: "Fact-check: Prokop a zdanění majetku",
    description:
      "48 záznamů Daniela Prokopa v ČRo za 12 měsíců, týdenní pořad bez oponenta a fact-check titulku i 9 klíčových výroků z rozhovoru na iROZHLASu.",
    filePath: "content/blog/danime-praci-ale-majetek-temer-vubec.md",
    url: "/blog/danime-praci-ale-majetek-temer-vubec",
    isoDate: "2026-11-25",
    publishedTime: "2026-11-25T20:00:00+01:00",
    ogImage: "/images/og-irozhlas-prokop.png",
    ogImageAlt: "„Daníme práci, ale majetek téměř vůbec?“ (fact-check iROZHLASu)",
    category: "Fact-check",
    llmsSection: "fact-checks",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_PROKOP, ENTITY_PAQ],
    citation: [CITATION_IROZHLAS_PROKOP, CITATION_PAQ_DANOVY_RAJ],
  },
  "PITVA_PAQ_IROZHLAS",
);

export const PITVA_PAQ_SVARCSYSTEM: DocMeta = parseOrThrow(
  DocMeta,
  {
    slug: "fact-check-svarcsystem",
    code: "09",
    shortTitle: "Fact-check: Švarcsystém (PAQ)",
    title: "Kolik andělů se vejde na špičku jehly: Fact-check studie PAQ Research o švarcsystému",
    seoTitle: "Švarcsystém: fact-check studie PAQ Research",
    description:
      "Místo aby lidé pracovali, jak chtějí, řeší stát švarcsystém a hrozí pokutami. Ověření studie PAQ Research proti zákonům, Eurostatu i datům OECD.",
    filePath: "content/blog/fact-check-svarcsystem.md",
    url: "/blog/fact-check-svarcsystem",
    isoDate: "2026-11-26",
    publishedTime: "2026-11-26T21:00:00+01:00",
    pages: "Studie PAQ 9/2026",
    ogImage: "/images/og-svarcsystem.png",
    ogImageAlt:
      "Kolik andělů se vejde na špičku jehly: Fact-check studie PAQ Research o švarcsystému",
    category: "Fact-check",
    llmsSection: "fact-checks",
    sitemapHub: "blog",
    isFlagship: true,
    sitemapPriority: 0.95,
    about: [ENTITY_PAQ, ENTITY_PROKOP],
    citation: [CITATION_PAQ_SVARCSYSTEM, CITATION_PAQ_OSVC],
  },
  "PITVA_PAQ_SVARCSYSTEM",
);

export const PITVA_PAQ_ALL: readonly DocMeta[] = [
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
  ...PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_DANOVY_RAJ,
  PITVA_PAQ_IROZHLAS,
  PITVA_PAQ_SVARCSYSTEM,
];

export const VYZKUM_HR_STUDIES: readonly DocMeta[] = parseOrThrow(
  array(DocMeta),
  [
    {
      slug: "05-hr-mechanika-a-okrajove-pripady",
      code: "01",
      shortTitle: "Mechanika a okrajové případy",
      title: "Hall–Rabushka Flat Tax: Přesná mechanika, okrajové případy a moderní varianty",
      seoTitle: "Hall–Rabushka 01: Mechanika a okrajové případy",
      description:
        "Design R. Halla a A. Rabushky (1981–2007), neutralita Caryho Browna, přenos ztrát s úročením, benefity, penze a srovnání s X-Tax, DBCFT a estonskou DPT.",
      filePath: "content/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady.md",
      url: "/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady",
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      category: "Výzkum Hall–Rabushka",
      llmsSection: "danova-reforma",
      sitemapHub: "vyzkum",
      sitemapPriority: 0.8,
      about: [ENTITY_HALL_RABUSHKA],
      citation: [CITATION_HALL_RABUSHKA],
      isPartOf: VYZKUM_HR_PARENT,
    },
    {
      slug: "06-hr-praxe-ve-svete-a-historie",
      code: "02",
      shortTitle: "Praxe ve světě a historie",
      title:
        "Hall–Rabushka Flat Tax a příbuzné daňové reformy v reálném světě: historie, data a empirické lekce",
      seoTitle: "Hall–Rabushka 02: Praxe ve světě a historie",
      description:
        "Slovensko 2004, Estonsko 1994–2026, Pobaltí, britské Full Expensing, Česko 2008 a empirická literatura o investicích a administrativních nákladech.",
      filePath: "content/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie.md",
      url: "/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie",
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      category: "Výzkum Hall–Rabushka",
      llmsSection: "danova-reforma",
      sitemapHub: "vyzkum",
      sitemapPriority: 0.8,
      about: [ENTITY_HALL_RABUSHKA],
      citation: [CITATION_HALL_RABUSHKA],
      isPartOf: VYZKUM_HR_PARENT,
    },
    {
      slug: "07-hr-cesko-eu-a-makro-cisla",
      code: "03",
      shortTitle: "Česko, EU a makročísla",
      title:
        "Hall–Rabushka Flat Tax v ČR a v EU: Makroekonomické propočty (2024–2026) a právní mantinely",
      seoTitle: "Hall–Rabushka 03: Česko, EU a makropropočty",
      description:
        "Makroekonomický propočet sazeb (X, Y %) pro české veřejné finance 2026, jednotná DPH, směrnice EU, OECD Pilíř 2, SZDZ, IRS Foreign Tax Credit a RUD.",
      filePath: "content/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla.md",
      url: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      category: "Výzkum Hall–Rabushka",
      llmsSection: "danova-reforma",
      sitemapHub: "vyzkum",
      sitemapPriority: 0.8,
      about: [ENTITY_HALL_RABUSHKA],
      citation: [CITATION_HALL_RABUSHKA],
      isPartOf: VYZKUM_HR_PARENT,
    },
    {
      slug: "08-hr-kritika-a-protiargumenty",
      code: "04",
      shortTitle: "Kritika a protiargumenty",
      title:
        "Hall–Rabushka Flat Tax: Oponentní rozbor, nejsilnější verze kritiky a katalog 15 nejtvrdších námitek",
      seoTitle: "Hall–Rabushka 04: Kritika a 15 námitek",
      description:
        "Nejsilnější odborné námitky z ekonomické literatury, fiskální praxe, daňového práva i rakouské školy – 5 hlavních min a 15 nejtvrdších otázek.",
      filePath: "content/danova-reforma/vyzkum/08-hr-kritika-a-protiargumenty.md",
      url: "/danova-reforma/vyzkum/08-hr-kritika-a-protiargumenty",
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      category: "Výzkum Hall–Rabushka",
      llmsSection: "danova-reforma",
      sitemapHub: "vyzkum",
      sitemapPriority: 0.8,
      about: [ENTITY_HALL_RABUSHKA],
      citation: [CITATION_HALL_RABUSHKA],
      isPartOf: VYZKUM_HR_PARENT,
    },
    {
      slug: "09-hr-dph-obchod-a-hacky",
      code: "05",
      shortTitle: "DPH, obchod a 5 hacků",
      title: "Hall–Rabushka, DPH a mezinárodní obchod: Feldstein–Krugmanův test a 5 „hacků“ na DPH",
      seoTitle: "Hall–Rabushka 05: DPH, obchod a 5 hacků",
      description:
        "Feldstein–Krugmanův test (Alza vs. Amazon, Škoda Auto), japonská lekce a audit 5 „hacků“: proč v EU projde jednotná DPH (od 15 %) s hotovostním režimem.",
      filePath: "content/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky.md",
      url: "/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky",
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      category: "Výzkum Hall–Rabushka",
      llmsSection: "danova-reforma",
      sitemapHub: "vyzkum",
      sitemapPriority: 0.8,
      about: [ENTITY_HALL_RABUSHKA],
      citation: [CITATION_HALL_RABUSHKA],
      isPartOf: VYZKUM_HR_PARENT,
    },
  ],
  "VYZKUM_HR_STUDIES",
);

/** Jediný zdroj pravdy pro všechny Markdown dokumenty na webu. */
export const ALL_DOCS: readonly DocMeta[] = parseOrThrow(
  array(DocMeta),
  [
    SPRAVEDLIVE_DANE_DOC,
    DANOVA_PASMA_DOC,
    FILMOVE_POBIDKY_MUSK_PANEK_DOC,
    PROC_STAT_DANI_UZ_ZDANENE_DOC,
    DANE_TYPOGRAFIE_DOC,
    PITVA_PAQ_SVARCSYSTEM,
    SROVNANI_REFOREM_DOC,
    PITVA_PAQ_IROZHLAS,
    PITVA_PAQ_ESSAY,
    DANOVA_REFORMA_DOC,
    DOPLNENI_DOC,
    PITVA_PAQ_MAIN,
    PITVA_PAQ_DANOVY_RAJ,
    ...PITVA_PAQ_CHAPTERS,
    ...VYZKUM_HR_STUDIES,
  ],
  "ALL_DOCS",
);

/** Vlajkové Markdown texty v plném znění v `public/llms-full.txt` (odvozené z `ALL_DOCS`). */
export const FLAGSHIP_DOCS: readonly DocMeta[] = ALL_DOCS.filter((doc) => doc.isFlagship);

const VYZKUM_RANGE = `01–${String(VYZKUM_HR_STUDIES.length).padStart(2, "0")}`;

/** Jediný zdroj pravdy pro všechny indexovatelné TSX stránky. */
export const STATIC_SITE_PAGES: readonly StaticSitePageMeta[] = parseOrThrow(
  array(StaticSitePageMeta),
  [
    {
      url: "/",
      title: "Úvod",
      absoluteTitle: "Dekonstrukce státu – Nezávislý think-tank Daniela Steigerwalda",
      description: SITE_DESCRIPTION,
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_ALT,
      isoDate: "2026-11-24",
      modifiedIsoDate: "2026-12-23",
      sitemapPriority: 1.0,
      llmsSection: "main",
    },
    {
      url: "/novinky",
      title: "Co je nového",
      seoTitle: "Co je nového – novinky, aktualizace a opravy",
      description:
        "Chronologický přehled nových textů, videí, aktualizací a věcných oprav napříč webem Dekonstrukce státu.",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_ALT,
      isoDate: "2026-12-23",
      sitemapPriority: 0.85,
      llmsSection: "main",
    },
    {
      url: "/publikace",
      title: "Publikace",
      seoTitle: "Publikace: daňová reforma, výzkum a Manifest",
      description: `Daňová reforma na dvě pohlednice, implementace a kalkulačka pro Česko, ${VYZKUM_HR_STUDIES.length} výzkumných studií a Manifest dekonstrukce státu.`,
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_ALT,
      isoDate: "2026-11-24",
      modifiedIsoDate: "2026-12-20",
      sitemapPriority: 0.9,
      llmsSection: "main",
    },
    {
      url: "/blog",
      title: "Blog",
      seoTitle: "Blog: eseje, forenzní pitvy a fact-checky",
      description:
        "Eseje, forenzní pitvy studií a fact-checky o daních, dotacích, regulacích a složitosti státu.",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_ALT,
      isoDate: "2026-11-25",
      modifiedIsoDate: "2026-12-23",
      sitemapPriority: 0.9,
      llmsSection: "main",
    },
    {
      url: "/o-autorovi",
      title: "O autorovi & Press Kit",
      seoTitle: "O autorovi & Press Kit – Daniel Steigerwald",
      description:
        "Zakladatel think-tanku Dekonstrukce státu, ekonom, programátor a tvůrce local-first platformy Evolu. Bio, kontakty a podklady pro média a debaty.",
      ogImage: "/images/og-o-autorovi.png",
      ogImageAlt: "Daniel Steigerwald – O autorovi, Press & Speaker Kit",
      isoDate: "2026-11-24",
      modifiedIsoDate: "2026-12-20",
      sitemapPriority: 0.8,
      llmsSection: "main",
    },
    {
      url: "/media",
      title: "Média, rozhovory a přednášky",
      seoTitle: "Rozhovory a přednášky – Daniel Steigerwald",
      description:
        "Debaty, rozhovory a přednášky (DVTV, BTC Prague, ChainCamp aj.) o dekonstrukci státu, daních, demonopolizaci a bitcoinu.",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_ALT,
      isoDate: "2026-11-24",
      modifiedIsoDate: "2026-12-23",
      sitemapPriority: 0.8,
      llmsSection: "main",
    },
    {
      url: CINEMA_PATH,
      title: "Daně na dvě pohlednice – filmová satira",
      description:
        "Satirický sestřih ze záběrů a hudby filmu Až přijde kocour (1963). Devět krátkých scén – kdo nakonec zaplatí daň z jachet?",
      ogImage: `${CINEMA_ASSETS}/plakat.jpg`,
      ogImageAlt: "Daně na dvě pohlednice. Diana drží kocoura v bílých brýlích.",
      isoDate: "2026-12-23",
      publishedTime: "2026-12-23T00:04:00+01:00",
      sitemapPriority: 0.7,
      llmsSection: "main",
      includeInRss: true,
      category: "Kino",
    },
    {
      url: "/podpora",
      title: "Podpora",
      seoTitle: "Podpořte nezávislý výzkum (0 Kč od státu)",
      description:
        "Bez dotací, grantů a veřejných zakázek. Práci Dekonstrukce státu můžete podpořit dobrovolným bankovním převodem nebo přes QR Platbu.",
      ogImage: "/images/og-podpora.png",
      ogImageAlt: "Podpořte Dekonstrukci státu – 0 Kč od státu, bankovní převod a QR Platba",
      isoDate: "2026-11-24",
      modifiedIsoDate: "2026-12-20",
      sitemapPriority: 0.8,
      llmsSection: "main",
    },
    {
      url: "/manifest",
      title: "Manifest dekonstrukce státu (návrh)",
      absoluteTitle: "Manifest dekonstrukce státu (návrh)",
      description:
        "První politický směr, který skutečně dá všechno všem, a je skutečně pro všechny 🙃. O problému složitosti státu a jeho dekonstrukci.",
      type: "article",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: "Manifest dekonstrukce státu (návrh) – Daniel Steigerwald",
      isoDate: "2020-09-01",
      publishedTime: "2020-09-01T12:00:00+02:00",
      sitemapPriority: 0.8,
      sitemapHub: "publikace",
      llmsSection: "main",
      includeInRss: true,
      category: "Publikace",
    },
    {
      url: "/danova-reforma/implementace",
      title: "Daňová reforma: Implementace pro Česko",
      seoTitle: "Daňová reforma: Implementace pro Česko",
      description:
        "Jak čistý model dvou pohlednic přenést do Česka: sedm čísel a kalkulačka na datech MF ČR a ČSÚ, která spočítá dopad na rozpočet, 15 domácností i váš příjem.",
      type: "article",
      ogImage: "/images/og-implementace.png",
      ogImageAlt: "Daňová reforma: Implementace pro Česko",
      isoDate: "2026-11-25",
      publishedTime: "2026-11-25T11:00:00+01:00",
      sitemapPriority: 0.85,
      sitemapHub: "publikace",
      llmsSection: "danova-reforma",
      includeInRss: true,
      rssGuid: "https://www.dekonstrukcestatu.cz/danova-reforma/implementace-eu",
      category: "Publikace",
    },
    {
      url: "/danova-reforma/vyzkum",
      title: `Hloubkový výzkum Hall–Rabushka Flat Tax (studie ${VYZKUM_RANGE})`,
      seoTitle: `Výzkum Hall–Rabushka Flat Tax (${VYZKUM_RANGE})`,
      description:
        "Pět odborných studií k dani Hall–Rabushka Flat Tax: mechanika, světová praxe, makropropočty pro Česko v EU, 15 námitek a jednotná DPH v obchodě.",
      ogImage: "/images/og-danova-reforma.png",
      ogImageAlt: OG_ALT_DANOVA_REFORMA,
      isoDate: "2026-11-24",
      publishedTime: "2026-11-24T12:00:00+01:00",
      modifiedIsoDate: "2026-12-22",
      sitemapPriority: 0.85,
      sitemapHub: "publikace",
      llmsSection: "danova-reforma",
      includeInRss: true,
      category: "Výzkum Hall–Rabushka",
    },
  ],
  "STATIC_SITE_PAGES",
);

export function getStaticPageMeta(url: string): StaticSitePageMeta {
  const page = STATIC_SITE_PAGES.find((item) => item.url === url);
  if (!page) {
    throw new Error(`Unknown static site page URL: "${url}"`);
  }
  return page;
}

export function getPitvaChapter(slug: string): DocMeta | undefined {
  return PITVA_PAQ_CHAPTERS.find((doc) => doc.slug === slug);
}

export function getVyzkumStudy(slug: string): DocMeta | undefined {
  return VYZKUM_HR_STUDIES.find((doc) => doc.slug === slug);
}

export function getPrevNext(
  list: readonly DocMeta[],
  currentUrl: SitePath,
): { prev?: DocMeta; next?: DocMeta } {
  const index = list.findIndex((item) => item.url === currentUrl);
  if (index === -1) return {};
  return {
    prev: index > 0 ? list[index - 1] : undefined,
    next: index < list.length - 1 ? list[index + 1] : undefined,
  };
}
