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
  SROVNANI_REFOREM_DOC,
} from "./documents";

export interface BlogFeedLink {
  label: string;
  href: string;
}

export interface BlogFeedEntry {
  doc: DocMeta;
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
    doc: DANOVA_PASMA_DOC,
    primaryLabel: "Číst esej",
    links: [
      { label: "Daně na dvě pohlednice", href: "/danova-reforma" },
      { label: "Doplnění #10 (progrese)", href: "/danova-reforma/doplneni#10" },
    ],
  },
  {
    doc: FILMOVE_POBIDKY_MUSK_PANEK_DOC,
    primaryLabel: "Číst esej",
    links: [
      { label: "Manifest dekonstrukce státu", href: "/manifest" },
      { label: "Daně na dvě pohlednice", href: "/danova-reforma" },
    ],
  },
  {
    doc: PROC_STAT_DANI_UZ_ZDANENE_DOC,
    primaryLabel: "Číst esej",
    links: [
      { label: "Daně na dvě pohlednice", href: "/danova-reforma" },
      {
        label: "Zdanění majetku (audit 04)",
        href: "/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku",
      },
    ],
  },
  {
    doc: DANE_TYPOGRAFIE_DOC,
    primaryLabel: "Číst esej",
    links: [
      { label: "Daně na dvě pohlednice", href: "/danova-reforma" },
      { label: "Fact-check švarcsystému", href: PITVA_PAQ_SVARCSYSTEM.url },
    ],
    home: {
      description:
        "Jak čtyři konstanty v CSS, celočíselná typografická mřížka a typografické em breakpointy ukazují totéž co Daně na dvě pohlednice: proč jednoduchost a přirozené hranice porážejí složitost i direktivní přepisování reality – včetně interaktivní mřížky a kódu pod kapotou.",
      links: [
        { label: "Daně na dvě pohlednice", href: "/danova-reforma" },
        {
          label: "Pod kapotou (CSS)",
          href: `${DANE_TYPOGRAFIE_DOC.url}#pod-kapotou-pro-webdesignery`,
        },
      ],
    },
  },
  {
    doc: PITVA_PAQ_SVARCSYSTEM,
    primaryLabel: "Číst fact-check",
    links: [
      { label: "Daňová reforma", href: "/danova-reforma" },
      {
        label: "Zdanění práce (audit 02)",
        href: "/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace",
      },
    ],
    home: {
      description:
        "Celý zákoník práce může klidně zůstat – jen ať je dobrovolný. Ověření zářijové studie PAQ Research o švarcsystému proti sněmovnímu tisku ST 300/0, Eurostatu, rozsudku NSS i datům OECD: fantom „určené pracovní doby“, 10násobná chyba u HDP a klec přes 41% daňového klínu s nejrigidnějším zákoníkem práce v OECD.",
    },
  },
  {
    doc: SROVNANI_REFOREM_DOC,
    primaryLabel: "Číst srovnání",
    links: [
      { label: "Daňová reforma", href: "/danova-reforma" },
      { label: "Pitva Chytřejších daní", href: PITVA_PAQ_ESSAY.url },
    ],
  },
  {
    doc: PITVA_PAQ_IROZHLAS,
    primaryLabel: "Číst fact-check",
    links: [
      {
        label: "Podkladový fact-check: Daňový ráj Evropy",
        href: PITVA_PAQ_DANOVY_RAJ.url,
      },
    ],
    home: {
      description:
        "48 záznamů Daniela Prokopa v Českém rozhlase za 12 měsíců, pravidelný týdenní pořad bez oponenta a fact-check titulku a 9 klíčových výroků z rozhovoru na iROZHLASu.",
      links: [
        { label: "Podkladový fact-check", href: PITVA_PAQ_DANOVY_RAJ.url },
      ],
    },
  },
  {
    doc: PITVA_PAQ_ESSAY,
    primaryLabel: "Číst esej",
    links: [
      { label: "Hlavní forenzní syntéza (00)", href: PITVA_PAQ_MAIN.url },
      {
        label: "Katalog 12 ověřených chyb",
        href: `${PITVA_PAQ_MAIN.url}#katalog-12-chyb`,
      },
    ],
    home: {
      category: "Esej & audit",
      description:
        "Proč studie PAQ Research, CVF a IDEA místo přestavby starého daňového systému od základů lepí přes třicet nových záplat, kde se kapitoly perou samy se sebou – a v čem mají autoři pravdu.",
      links: [
        {
          label: `Forenzní audit (00–${String(PITVA_PAQ_CHAPTERS.length).padStart(2, "0")})`,
          href: PITVA_PAQ_MAIN.url,
        },
        {
          label: "Katalog 12 ověřených chyb",
          href: `${PITVA_PAQ_MAIN.url}#katalog-12-chyb`,
        },
      ],
    },
  },
  {
    doc: PITVA_PAQ_DANOVY_RAJ,
    primaryLabel: "Číst fact-check",
    home: {
      description:
        "Ověření listopadové studie PAQ Research podle primárních dat Evropské komise, OECD a citovaných akademických studií: po započtení firemní daně (DPPO) k ukazateli PAQ (bez OSVČ) leží Česko i v přezdaněné EU přesně na mediánu (5,62 % HDP) a i bez dočasné daně z neočekávaných zisků (~5,17 %) vybírá víc než všichni sousedé (v celkovém ukazateli EK vč. OSVČ je ČR 17. z 27).",
    },
  },
];
