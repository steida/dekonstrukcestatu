import {
  DANE_TYPOGRAFIE_DOC,
  DANOVA_PASMA_DOC,
  type DocMeta,
  FILMOVE_POBIDKY_MUSK_PANEK_DOC,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_DANOVY_RAJ,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_IROZHLAS,
  PITVA_PAQ_MAIN,
  PITVA_PAQ_SVARCSYSTEM,
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
  SPRAVEDLIVE_DANE_DOC,
  SROVNANI_REFOREM_DOC,
} from "./documents";

export interface BlogFeedLink {
  label: string;
  href: string;
}

export type BlogFeedKind = "essay" | "series";

export interface BlogFeedEntry {
  doc: DocMeta;
  kind: BlogFeedKind;
  primaryLabel: string;
  links?: BlogFeedLink[];
  /** Optional overrides when rendered on the homepage stream (`/`). */
  home?: {
    category?: string;
    description?: string;
    links?: BlogFeedLink[];
  };
}

export const BLOG_FEED: BlogFeedEntry[] = [
  {
    doc: SPRAVEDLIVE_DANE_DOC,
    kind: "essay",
    primaryLabel: "Číst esej",
  },
  {
    doc: DANOVA_PASMA_DOC,
    kind: "essay",
    primaryLabel: "Číst esej",
  },
  {
    doc: FILMOVE_POBIDKY_MUSK_PANEK_DOC,
    kind: "essay",
    primaryLabel: "Číst esej",
  },
  {
    doc: PROC_STAT_DANI_UZ_ZDANENE_DOC,
    kind: "essay",
    primaryLabel: "Číst esej",
  },
  {
    doc: DANE_TYPOGRAFIE_DOC,
    kind: "essay",
    primaryLabel: "Číst esej",
    home: {
      description:
        "Jak čtyři konstanty v CSS, celočíselná typografická mřížka a typografické em breakpointy ukazují totéž co Daně na dvě pohlednice: proč jednoduchost a přirozené hranice porážejí složitost i direktivní přepisování reality – včetně interaktivní mřížky a kódu pod kapotou.",
    },
  },
  {
    doc: PITVA_PAQ_SVARCSYSTEM,
    kind: "series",
    primaryLabel: "Číst fact-check",
    home: {
      description:
        "Celý zákoník práce může klidně zůstat – jen ať je dobrovolný. Ověření zářijové studie PAQ Research o švarcsystému proti sněmovnímu tisku ST 300/0, Eurostatu, rozsudku NSS i datům OECD: fantom „určené pracovní doby“, 10násobná chyba u HDP a klec přes 41% daňového klínu s nejrigidnějším zákoníkem práce v OECD.",
    },
  },
  {
    doc: SROVNANI_REFOREM_DOC,
    kind: "essay",
    primaryLabel: "Číst srovnání",
  },
  {
    doc: PITVA_PAQ_IROZHLAS,
    kind: "series",
    primaryLabel: "Číst fact-check",
    home: {
      description:
        "48 záznamů Daniela Prokopa v Českém rozhlase za 12 měsíců, pravidelný týdenní pořad bez oponenta a fact-check titulku a 9 klíčových výroků z rozhovoru na iROZHLASu.",
    },
  },
  {
    doc: PITVA_PAQ_ESSAY,
    kind: "series",
    primaryLabel: "Číst esej",
    links: [{ label: "Hlavní syntéza (00)", href: PITVA_PAQ_MAIN.url }],
    home: {
      category: "Esej & audit",
      description:
        "Proč studie PAQ Research, CVF a IDEA místo přestavby starého daňového systému od základů lepí přes třicet nových záplat, kde se kapitoly perou samy se sebou – a v čem mají autoři pravdu.",
      links: [
        {
          label: `Forenzní audit (00–${String(PITVA_PAQ_CHAPTERS.length).padStart(2, "0")})`,
          href: PITVA_PAQ_MAIN.url,
        },
      ],
    },
  },
  {
    doc: PITVA_PAQ_DANOVY_RAJ,
    kind: "series",
    primaryLabel: "Číst fact-check",
    home: {
      description:
        "Ověření listopadové studie PAQ Research podle primárních dat Evropské komise, OECD a citovaných akademických studií: po započtení firemní daně (DPPO) k ukazateli PAQ (bez OSVČ) leží Česko i v přezdaněné EU přesně na mediánu (5,62 % HDP) a i bez dočasné daně z neočekávaných zisků (~5,17 %) vybírá víc než všichni sousedé (v celkovém ukazateli EK vč. OSVČ je ČR 17. z 27).",
    },
  },
];

export const BLOG_ESSAYS: DocMeta[] = BLOG_FEED.filter((entry) => entry.kind === "essay").map(
  (entry) => entry.doc,
);

export function getBlogEssayNeighbors(currentUrl: string): {
  newer?: DocMeta;
  older?: DocMeta;
} {
  const index = BLOG_ESSAYS.findIndex((doc) => doc.url === currentUrl);
  if (index === -1) {
    throw new Error(`Blog essay URL "${currentUrl}" not found in BLOG_FEED (kind: "essay")`);
  }
  return {
    newer: index > 0 ? BLOG_ESSAYS[index - 1] : undefined,
    older: index < BLOG_ESSAYS.length - 1 ? BLOG_ESSAYS[index + 1] : undefined,
  };
}
