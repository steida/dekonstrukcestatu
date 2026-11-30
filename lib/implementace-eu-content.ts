export type InlineNode =
  | string
  | { type: "strong"; text: string; mono?: boolean }
  | { type: "em"; text: string }
  | { type: "link"; text: string; href: string };

export interface ImplementaceEuRoadmapItem {
  code: string;
  title: string;
  body: InlineNode[];
}

export interface ImplementaceEuContent {
  rubric: string;
  intro: InlineNode[];
  rateCalloutAriaLabel: string;
  rateCalloutTitle: string;
  rateCalloutBody: InlineNode[];
  roadmapHeadingSuffix: string;
  roadmapItems: readonly ImplementaceEuRoadmapItem[];
}

export const IMPLEMENTACE_EU_CONTENT: ImplementaceEuContent = {
  rubric: "Rozpracovaný návrh · Implementace v praxi",
  intro: [
    "Hlavní text ",
    {
      type: "link",
      text: "Daňová reforma podle Dekonstrukce státu",
      href: "/danova-reforma",
    },
    " nechávám záměrně čistý – ukazuje první principy a návod, jak o daních přemýšlet bez nánosu politických kompromisů. Tady naopak rozpracovávám druhou, praktickou vrstvu: jak stejný princip převést do realistického návrhu pro dnešní Česko uvnitř pravidel Evropské unie, tak aby obstál před právníky, ministry financí i politiky a v rámci mezinárodních smluv. Unijní daňovou harmonizaci (povinnou DPH, spotřební daně, ATAD či Pilíř 2) přitom beru jen jako zvenčí vnucený právní mantinel, nikoli jako obhajobu DPH – cílem je vše povinné ořezat na nejnižší legální minimum.",
  ],
  rateCalloutAriaLabel: "Orientační sazba Y v EU-hybridu",
  rateCalloutTitle:
    "Orientační sazba Y % v EU-hybridu (vedle 15% DPH a spotřebních daní)",
  rateCalloutBody: [
    "Při dnešním výběru daní a povinných odvodů (~3 bil. Kč, hotovostně 2 865 mld. Kč) vychází ",
    { type: "strong", text: "Y ≈ 44–62 %", mono: true },
    " podle výše nezdanitelného minima ",
    { type: "strong", text: "X = 0–250 tis. Kč" },
    " (konkrétně ",
    { type: "strong", text: "53,4 %", mono: true },
    " při ",
    { type: "strong", text: "X = 150 tis. Kč" },
    ", resp. ",
    { type: "strong", text: "47–66 %", mono: true },
    " na jednotné 3bilionové akruální bázi; detailní makropropočet viz ",
    {
      type: "link",
      text: "studii Česko, EU a makročísla",
      href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
    },
    "). Dlouhodobě udržitelná sazba ",
    { type: "strong", text: "20–27 %", mono: true },
    " vyžaduje postupné zeštíhlení výběru daní a povinných odvodů směrem k 1,5 bil. Kč (v dlouhodobém ustáleném stavu po doběhu dnešních důchodových závazků) – dvě pohlednice tuto skutečnou cenovku státu jen přestanou schovávat.",
  ],
  roadmapHeadingSuffix: "konkrétních okruhů, které rozpracovávám",
  roadmapItems: [
    {
      code: "01",
      title: "Jednotná „vykuchaná“ 15% DPH + hotovostní režim",
      body: [
        "Minimum povolené směrnicí EU (jediná sazba bez snížených a nulových sazeb – zůstanou jen povinná unijní osvobození, zejména bez nároku na odpočet dle čl. 132, 135 a 136 a s nárokem na odpočet u vývozu, dodání do jiného členského státu a mezinárodní dopravy dle čl. 146, 138 a 148, dále např. osvobození dovozu a diplomatická osvobození dle čl. 143 a 151; osvobození malých podniků podle čl. 284 zůstává se stropem až 85 000 EUR) a zavedení v ČR dosud nevyužitého dobrovolného hotovostního režimu (čl. 66 písm. b) směrnice) s odkladem odpočtu podle čl. 167a do obratu 2 mil. EUR (~50 mil. Kč; od 1.\u00A01.\u00A02025 bez konzultace s Výborem pro DPH podle směrnice 2020/285; viz ",
        {
          type: "link",
          text: "Doplnění #6",
          href: "/danova-reforma/doplneni#6",
        },
        " a ",
        {
          type: "link",
          text: "studii o DPH, obchodu a pěti „hackech“",
          href: "/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky",
        },
        ").",
      ],
    },
    {
      code: "02",
      title: "Spotřební daně na unijní minimum (a 0 % tam, kde to EU dovoluje)",
      body: [
        "Stažení pohonných hmot, paliv a elektřiny mimo osvobozenou spotřebu domácností, tabáku, piva a lihovin na povinné unijní minimum; nulová sazba u vína (minimum EU 0 EUR/hl), u neharmonizovaných slazených nápojů a u elektřiny, zemního plynu, uhlí a pevných paliv pro domácnosti (čl. 15 odst. 1 písm. h) směrnice 2003/96/ES; u malých nezávislých pivovarů dovoluje čl. 4 směrnice 92/83/EHS sazbu až o 50 % pod standardní národní sazbou i pod minimem); žádné nové „daně z hříchu“ (viz ",
        {
          type: "link",
          text: "makroekonomickou studii Česko, EU a makročísla",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        ").",
      ],
    },
    {
      code: "03",
      title: "Sloučení přímých daní a odvodů do dvou pohlednic",
      body: [
        "Sloučení daní z příjmů fyzických osob (DPFO), daní z příjmů právnických osob (DPPO) a sociálních i zdravotních odvodů do jednoho srozumitelného systému (",
        { type: "strong", text: "X" },
        " a ",
        { type: "strong", text: "Y %" },
        ") při úplném zrušení majetkových daní. Návrh řeší tři klíčové právní mantinely: (1) soulad s rozsudkem Soudního dvora EU (SDEU) ",
        { type: "em", text: "Banca Popolare di Cremona" },
        " (C-475/03) k čl. 401 směrnice o DPH; (2) sladění s nařízením (ES) č. 883/2004 a judikaturou SDEU (C-34/98, C-169/98, C-623/13 ",
        { type: "em", text: "de Ruyter" },
        "): osoby s formulářem A1 kryté systémem sociálního zabezpečení v jiném členském státě nesmějí platit účelovou odvodovou složku dvakrát – zákon pro ně buď vyčlení sníženou sazbu ",
        { type: "strong", text: "Y" },
        " bez odvodové části, nebo u neúčelové obecné daně ",
        { type: "strong", text: "Y" },
        " vyřeší souběh zápočtem cizích povinných odvodů; (3) ústavní mantinel nálezu ",
        { type: "strong", text: "Pl. ÚS 8/07" },
        " (a čl. 31 Listiny): sloučením povinných odvodů do nezastropované sazby ",
        { type: "strong", text: "Y" },
        " zaniká dnešní strop vyměřovacího základu – návrh proto musí buď zachovat zásluhovou vazbu důchodu na celkový příjem vykázaný na Pohlednici 1 (bez drastických redukčních hranic), nebo provést postupný přechod k rovnému základnímu důchodu s dlouhým přechodným obdobím pro dosavadní nároky. Součástí je i přenastavení obecního rozpočtového určení daní (RUD) po zrušení daně z nemovitostí (viz ",
        {
          type: "link",
          text: "studii o makročíslech a právních mantinelech v ČR a EU",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        ").",
      ],
    },
    {
      code: "04",
      title: "Přechodová pravidla pro firmy, úvěry, finanční sektor a důchody",
      body: [
        "Plynulý doběh starých odpisů a daňových ztrát, přechodové řešení stávajících úvěrů, zdanění úrokového rozpětí bank a finančního sektoru a přechodné období pro důchodové nároky získané podle dosavadních povinných odvodů (viz ",
        {
          type: "link",
          text: "studii Mechanika a okrajové případy",
          href: "/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady",
        },
        " a ",
        {
          type: "link",
          text: "studii Česko, EU a makročísla",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        ").",
      ],
    },
    {
      code: "05",
      title: "Soulad s evropským právem a mezinárodními smlouvami",
      body: [
        "Smlouvy o zamezení dvojího zdanění (SZDZ), směrnice o mateřských a dceřiných společnostech (PSD), směrnice ATAD, globální minimální daň (Pilíř 2) a zápočet daně v USA (IRC § 901, tj. 26 U.S.C. § 901; viz ",
        {
          type: "link",
          text: "studii o právních mantinelech v ČR a EU",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        ").",
      ],
    },
    {
      code: "06",
      title: "Obrana reformy proti politikům a lobbistům",
      body: [
        "Poučení z toho, jak politici po roce 2004 rozložili rovnou daň na Slovensku a jak lobbistické koalice v USA opakovaně zablokovaly čistou Flat Tax (viz ",
        {
          type: "link",
          text: "studii Praxe ve světě a historie",
          href: "/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie",
        },
        ") – včetně ústavních pojistek a protijedů z dílny Dekonstrukce státu (",
        { type: "strong", text: "asignační daně" },
        " a ",
        {
          type: "strong",
          text: "financování politických stran přímo voliči",
        },
        ").",
      ],
    },
  ],
};

function renderInlineMarkdown(nodes: InlineNode[], siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  return nodes
    .map((node) => {
      if (typeof node === "string") return node.replace(/\u00A0/g, " ");
      if (node.type === "strong") return `**${node.text}**`;
      if (node.type === "em") return `*${node.text}*`;
      const href = node.href.startsWith("/")
        ? `${base}${node.href}`
        : node.href;
      return `[${node.text}](${href})`;
    })
    .join("");
}

export function getImplementaceEuRoadmapHeading(): string {
  return `${IMPLEMENTACE_EU_CONTENT.roadmapItems.length} ${IMPLEMENTACE_EU_CONTENT.roadmapHeadingSuffix}`;
}

/**
 * Render the `/danova-reforma/implementace-eu` page as clean standalone Markdown
 * from the exact same data source as the React page (zero drift in llms-full.txt).
 */
export function renderImplementaceEuMarkdown(
  title: string,
  siteUrl = "https://www.dekonstrukcestatu.cz",
): string {
  const { intro, rateCalloutTitle, rateCalloutBody, roadmapItems } =
    IMPLEMENTACE_EU_CONTENT;
  const itemsMd = roadmapItems
    .map(
      (item) =>
        `### ${item.code} – ${item.title}\n${renderInlineMarkdown(item.body, siteUrl)}`,
    )
    .join("\n\n");

  return [
    `# ${title}`,
    "",
    renderInlineMarkdown(intro, siteUrl),
    "",
    `## ${rateCalloutTitle}`,
    "",
    renderInlineMarkdown(rateCalloutBody, siteUrl),
    "",
    `## ${getImplementaceEuRoadmapHeading()}`,
    "",
    itemsMd,
  ].join("\n");
}
