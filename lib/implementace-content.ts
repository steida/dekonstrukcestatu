export type InlineNode =
  | string
  | { type: "strong"; text: string; mono?: boolean }
  | { type: "em"; text: string }
  | { type: "link"; text: string; href: string };

export type IntroBlock =
  | { type: "p"; id?: string; nodes: InlineNode[] }
  | { type: "h2"; id: string; nodes: InlineNode[] }
  | { type: "ul"; items: InlineNode[][] }
  | { type: "ol"; items: InlineNode[][] };

export interface ImplementaceRoadmapItem {
  code: string;
  id: string;
  title: string;
  body: InlineNode[];
}

export interface ImplementaceContent {
  rubric: string;
  lead: readonly InlineNode[];
  leadBlocks: readonly IntroBlock[];
  postcardsBridge: readonly InlineNode[];
  politicalRealityHeading: string;
  politicalRealityParagraphs: readonly (readonly InlineNode[])[];
  roadmapHeading: string;
  roadmapItems: readonly ImplementaceRoadmapItem[];
}

export const IMPLEMENTACE_CONTENT: ImplementaceContent = {
  rubric: "Pracovní návrh k diskusi",
  lead: [
    { type: "link", text: "Daně na dvě pohlednice", href: "/danova-reforma" },
    " jsou čistým daňovým modelem, myšlenkovým experimentem, jak o daních přemýšlet od nuly. Jsou nejjednodušší a nejspravedlivější, protože se v nich každá vydělaná koruna daní jednou a jednotně:",
  ],
  leadBlocks: [
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Jednou:" },
          " jakmile koruna projde daní, už se nikdy znovu nedaní – žádné zdanění úspor, úroků, akcií a jejich dividend, Bitcoinu, vlastního bydlení, odchodu ze země ani smrti. Přečtěte si, ",
          {
            type: "link",
            text: "proč stát daní už zdaněné",
            href: "/blog/proc-stat-dani-uz-zdanene",
          },
          ".",
        ],
        [
          { type: "strong", text: "Jednotně:" },
          " zaměstnanec, OSVČ i firma platí stejnou sazbu podle stejných pravidel. Tím mizí ",
          {
            type: "link",
            text: "švarcsystém",
            href: "/blog/fact-check-svarcsystem",
          },
          " i účelové přehazování příjmů mezi mzdou a firmou.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "Jednodušší už to být nemůže. Spravedlivější také ne: jednotně, takže žádná arbitrárně (uměle) vybraná skupina obyvatel nemůže být zvýhodněna, a jednou, takže občan ví, na čem je, a stát si nemůže došlápnout tuhle na lidi s vlastním bydlením, támhle na ty, kteří chtějí spořit, tak či onak.",
      ],
    },
    {
      type: "p",
      nodes: [
        {
          type: "em",
          text: "(Technicky vzato je „jednou“ jen „jednotně“ napříč časem, čili to samé, ale pokládám za tak důležité to zdůraznit, že jsem to zmínil dvakrát.)",
        },
      ],
    },
    {
      type: "p",
      nodes: [
        "Na téhle stránce rozebírám, jak čistý model přenést do reálného Česka uprostřed EU, a to za běhu. Unie nedovolí zrušit DPH ani spotřební daně. Zdravotnictví a průběžné důchody, které jsou v čistém modelu součástí jediné sazby Y, tu mají vlastní čísla a platí je lidé, ne firmy. Jen tak může zůstat jedna sazba Y pro práci i zisk firem a zároveň klesnout tak nízko, aby zisky a investice neodcházely za hranice. Proč to jinak nejde, vysvětluji v článku ",
        {
          type: "link",
          text: "Milionářská daň chudým nepomáhá. Co tedy?",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy",
        },
      ],
    },
    {
      type: "p",
      id: "sedm-cisel",
      nodes: [
        "Kolik stát vybere, od koho a komu peníze půjdou, řídí nejmenší možný počet čísel – ",
        {
          type: "link",
          text: "sedm",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#petadvacet-oko-bere",
        },
        ":",
      ],
    },
    {
      type: "ol",
      items: [
        [
          { type: "strong", text: "Nezdanitelné minimum X" },
          " – do něj se z příjmu neplatí žádná daň.",
        ],
        [{ type: "strong", text: "Jednotná daň Y" }, " – kolik % si vezme stát."],
        [{ type: "strong", text: "Jednotná DPH" }, " – bez snížených sazeb."],
        [
          { type: "strong", text: "Odpočet na každé dítě" },
          " – další X pro rodiče, snižuje základ daně Y.",
        ],
        [
          { type: "strong", text: "Pevná platba za zdravotnictví" },
          " – místo zdravotního odvodu měsíční cena péče stejná pro každého dospělého (kdo na ni nemá, tomu ji adresně doplatí stát).",
        ],
        [{ type: "strong", text: "Platba za zdravotnictví dítěte" }, " – zlomek platby dospělého."],
        [
          { type: "strong", text: "Důchodová daň" },
          " – místo sociálního odvodu: kolik se vybere nad X, tolik se rovným dílem rozdělí mezi důchodce.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "Pomocí těchto sedmi čísel lze nastavit stát štědrý i štíhlý, míru pomoci chudým i zátěž bohatých, úlevu rodinám s dětmi, výši důchodů i cenu společného zdravotnictví.",
      ],
    },
    {
      type: "p",
      nodes: [
        "Zvláštní je to číslo sedm: dní v týdnu, statečných, tónů stupnice, barev duhy, moří a kontinentů – ale především zhruba tolik věcí udrží člověk najednou ",
        {
          type: "link",
          text: "v krátkodobé paměti",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#fn-16",
        },
        ".",
      ],
    },
    {
      type: "p",
      nodes: [
        { type: "em", text: "Dekonstrukce státu" },
        " neříká, jak vysoké daně mají být ani koho preferovat. Pro kalkulačku a srovnání jsou ale potřeba nějaká výchozí čísla, která co nejlépe odpovídají ",
        { type: "strong", text: "dnešnímu výběru daní" },
        " (včetně všech odvodů).",
      ],
    },
    {
      type: "p",
      nodes: [
        "Začal jsem naivně s Y na 25 % a pak už jen všude dával pětadvacítky s tím, že to budu ladit celý večer, a ono to vyšlo na první dobrou – ve středním odhadu daně pokryjí dnešní stát i zdravotnictví včetně zdražení nákupů o DPH s rezervou 11 miliard (+0,4 %), v nejopatrnější variantě chybí 47 miliard (1,7 %). 😳",
      ],
    },
    {
      type: "p",
      nodes: ["Podívejte, jak pětadvacítky fungují:"],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Daň Y a důchodová daň:" },
          " Z peněz, co člověk vydělá nad nezdanitelné minimum ",
          { type: "strong", text: "X" },
          " – takže ne ze všech, jen z těch nad ",
          { type: "strong", text: "250 tisíc Kč" },
          " ročně –, dá čtvrtku (",
          { type: "strong", text: "25 %" },
          ") státu na provoz a druhou čtvrtku (",
          { type: "strong", text: "25 %" },
          ") důchodcům. Celou polovinu příjmu ale nezaplatí nikdo – ani ten, kdo vydělá 10 milionů ročně (48,75 %).",
        ],
        [
          { type: "strong", text: "DPH:" },
          " Z peněz, které člověku zbudou, platí k ceně zboží a služeb DPH – zase čtvrtku (",
          { type: "strong", text: "25 %" },
          "). Pozor, v součtu z další stokoruny nad minimum to není 75 %, ale ",
          { type: "strong", text: "60 %" },
          ". Jak to? Počítejte se mnou: ze 100 Kč jde 25 Kč státu, 25 Kč důchodcům a ze zbylých 50 Kč je 10 Kč DPH, když za 40 Kč koupíte zboží a služby.",
        ],
        [
          { type: "strong", text: "Děti:" },
          " Kdo má děti, odečte si za každé dalších ",
          { type: "strong", text: "250 tisíc Kč" },
          " ze základu daně ",
          { type: "strong", text: "Y" },
          ".",
        ],
        [
          { type: "strong", text: "Zdravotnictví:" },
          " Ze zbytku platí už jen zdravotnictví – ",
          { type: "strong", text: "5 000 Kč" },
          " měsíčně za dospělého (2 × 2 500) a čtvrtku toho (",
          { type: "strong", text: "1 250 Kč" },
          ") za dítě.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "Z celého příjmu zaplatí člověk na daních vždycky méně než 60 %, protože z prvních 250 tisíc se daň z příjmu neplatí: kdo vydělá 250 tisíc ročně, zaplatí i s DPH ",
        { type: "strong", text: "15 %" },
        ", medián se 750 tisíci ",
        { type: "strong", text: "45 %" },
        " a kdo vydělá 10 milionů, ",
        { type: "strong", text: "59 %" },
        " (když po zaplacení zdravotnictví všechno utratí).",
      ],
    },
    {
      type: "p",
      nodes: [
        "Pamatujte, krom spotřebních daní z paliv, alkoholu a tabáku (EU nařizuje jejich minimum a dnes tvoří zhruba 6 % všeho, co stát vybere) ",
        { type: "strong", text: "tohle jsou jediné daně, které člověk platí" },
        " – zbytek jsou drobnosti jako cla, daň z hazardu či silniční daň kamionů, necelá 2 %. Nic jiného už tam není – žádné skryté odvody zaměstnavatele, žádná daň z nemovitostí, z úroků, z akcií a jejich dividend, z Bitcoinu ani dědictví, žádná daňová pásma ani desítky slev a výjimek.",
      ],
    },
    {
      type: "p",
      nodes: [
        { type: "strong", text: "A co firmy a OSVČ?" },
        " Platí tu samou čtvrtku – ",
        { type: "strong", text: "daň Y (25 %)" },
        " – ze zbytku po odečtení nákupů, mezd a ",
        { type: "strong", text: "všech investic hned v roce nákupu" },
        ", bez odpisových skupin a bez švarcsystému. Liší se jen v důchodové dani:",
      ],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "OSVČ:" },
          " Platí ji z celého zisku nad minimum ",
          { type: "strong", text: "X" },
          " – druhou čtvrtku (",
          { type: "strong", text: "25 %" },
          "), celkem tedy 50 %, stejně jako zaměstnanec ze mzdy.",
        ],
        [
          { type: "strong", text: "Firma:" },
          " Ze zisku ponechaného ve firmě se důchodová daň neplatí. Majitel vlastní firmy si ale může místo mzdy vyplatit zisk, proto ji zaplatí při jeho výplatě – zase čtvrtku původního zisku: ze 100 Kč zisku jde 25 Kč na daň Y, ze zbylých 75 Kč se strhne třetina (33,3 %, tedy 25 Kč) na důchody a majiteli zbude 50 Kč, stejně jako ze mzdy nad minimum. Když důchodová daň klesne na 0 %, zmizí i srážka.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "A to je celé, a to i kdyby někdo namítal, že Dvěma pohlednicím chybí milionářská pásma či daně pro miliardáře. Nejsou tam záměrně, protože tyto daně buď skoro nic nevyberou (nejvýš jednotky procent), nebo dopadnou na chudé. V obou případech vrací složitý daňový zákoník, ve druhém chudým navíc i ublíží. Proč, detailně rozebírá esej ",
        {
          type: "link",
          text: "Milionářská daň chudým nepomáhá. Co tedy?",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy",
        },
      ],
    },
    {
      type: "p",
      nodes: [
        "Chudým pomáhá něco jiného: kdo je v nouzi, dostane adresnou dávku s testem příjmu i majetku. Dávky zůstávají jako dnes a stát je zvedne o dopad DPH.",
      ],
    },
    {
      type: "p",
      nodes: [
        "Zkuste si níže na pohlednicích zadat vlastní čísla – do mezd patří celá cena práce, tedy hrubá mzda i skryté odvody firmy. Výchozích ",
        { type: "strong", text: "750 000 Kč" },
        " (3 × 250 tisíc 🙃) je zaokrouhlený odhad mediánu pro rok 2026: 46 643 Kč hrubého měsíčně plus 33,8 % odvodů firmy dělá 749 tisíc ročně. Na pohlednici pak vyjde daň celkem přesně 250 000 Kč 🤷‍♂️.",
      ],
    },
  ],
  postcardsBridge: [
    { type: "strong", text: "Věřte nevěřte, tohle je celé daňové přiznání." },
    " Má dvě varianty jen proto, že firmy odečítají náklady, zatímco lidé nezdanitelná X (za sebe i za děti).",
  ],
  politicalRealityHeading: "Problém politické reality",
  politicalRealityParagraphs: [
    [
      "Když to člověk takhle vidí, nelze si nepoložit otázku: nešlo by to bez politiků? Dnes daně nastavují oni a jejich sliby, že je nezvednou, platí jen do voleb – bez ohledu na to, kdo zrovna vládne. Zrovna když jsem tuhle sekci psal, ",
      {
        type: "link",
        text: "vyzvala ODS",
        href: "https://x.com/ODScz/status/2133126326299349379",
      },
      " vládu ANO, ať dodrží slib nezvyšovat daně a nezavádí mimořádné daně bankám a rafineriím – přestože sama v minulé vládě ",
      {
        type: "link",
        text: "slib nezvyšovat daně porušila",
        href: "https://www.seznamzpravy.cz/clanek/domaci-politika-dane-lez-ktera-dohnala-fialu-a-ted-i-babise-321876",
      },
      " a přesně takovou mimořádnou daň zavedla.",
    ],
    [
      "Vize ",
      { type: "em", text: "Dekonstrukce státu" },
      " je, že ",
      { type: "link", text: "sedm základních čísel státu", href: "#sedm-cisel" },
      " by si občané měli mít možnost nastavit sami – a kdy je lepší příležitost, než když člověk vyplňuje daňové přiznání? Stačí je každý rok dopsat přímo na něj (kdo nic nevydělal, napíše do příjmu nulu) a stát u každého čísla jen vezme medián – prostřední hodnotu, se kterou pár extrémů nepohne (a kolik se tím vybere, tolik stát smí utratit). Kdo čísla nevyplní, prostě nehlasoval, a kdo je nastavovat nechce, deleguje je na politickou stranu, které věří. V tomhle každý nejlépe zastoupí sám sebe. Aby to fungovalo, tato volba musí být veřejná, ať každý vidí, co ostatní navrhují (name and shame).",
    ],
    [
      "Že se pak daně mohou měnit každý rok? Dnes se mění stejně, jen ne na sedmi číslech, ale přes každoroční novely zákonů. Tady aspoň voliči hned uvidí, když to přepískli, a příští rok to opraví – nemusí čtyři roky čekat a modlit se, ať příští volby dopadnou jinak.",
    ],
  ],
  roadmapHeading: "Co zbývá dořešit",
  roadmapItems: [
    {
      code: "01",
      id: "otevrene-body-zakona",
      title: "Den 1 pro firmy, banky, obce a důchody",
      body: [
        "Pro znění zákona k prvnímu dni reformy zbývá dotáhnout přechod starých daňových odpisů, zásob, pohledávek a běžících firemních úvěrů při náběhu na okamžitý 100% odpis investic a přesný režim zdanění úrokového rozpětí bank v mantinelech státní podpory (čl. 107 Smlouvy o fungování EU) a globální minimální daně (Pilíř 2; principy viz ",
        {
          type: "link",
          text: "studie Mechanika a okrajové případy",
          href: "/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady",
        },
        " a ",
        {
          type: "link",
          text: "studie Česko, EU a makročísla",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        "). Otevřený zůstává také nový klíč rozpočtového určení daní (RUD) pro obce po zrušení daně z nemovitostí a délka pobytové podmínky u nových důchodových nároků podle nařízení č. 883/2004. Zákon k prvnímu dni navýší hrubé mzdy ve všech smlouvách i minimální mzdu o zrušené odvody firmy (× 1,338 do stropu sociálních odvodů 195 868 Kč/měs., nad stropem se připočítá už jen 9 % zdravotního odvodu firmy), aby celá skutečná cena práce přešla na první pohlednici – s tím počítá tabulka domácností i výpočet „Jak to vyjde mně?“ Bilance v kalkulačce platí pro ustálený stav: pokud zákon firmám dovolí doodepsat starý majetek (studie Mechanika počítá zhruba s 5 lety), vybere daň Y v prvních letech méně a schodek se dočasně prohloubí. Kalkulačka dělí důchodovou daň rovným dílem mezi všechny důchodce od prvního dne. Kdo má dnes na život víc, než kolik vychází nový důchod (při výchozích číslech 22 667 Kč), dostal by méně; pokud mu zákon vyšší důchod ponechá do doběhu podle ústavní ochrany (Pl. ÚS 30/23), zaplatí to buď ostatní důchodci, nebo stát – tento přechod kalkulačka zatím nepočítá. Otevřené je i to, jak rovný důchod obstojí vedle nálezu Pl. ÚS 8/07, který zrušil výpočet důchodu kvůli příliš slabé vazbě na odvedené „pojistné“: zákon musí výslovně říct, že důchodová daň není pojištění, ale přerozdělení.",
      ],
    },
    {
      code: "02",
      id: "pravni-mantinely-eu",
      title: "Právní mantinely EU, mezinárodní smlouvy a přechodová srážka",
      body: [
        "Unijní mantinely – soulad druhé pohlednice se zákazem druhé DPH (čl. 401 směrnice o DPH), jednotná DPH minimálně 15 % s dobrovolným hotovostním režimem do obratu 2 mil. EUR, 0 % spotřebních daní tam, kde to právo EU dovoluje, koordinace podle nařízení č. 883/2004 a ochrana mateřských korporací podle směrnice o mateřských a dceřiných společnostech (PSD) – řeší ",
        {
          type: "link",
          text: "studie Česko, EU a makročísla",
          href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
        },
        " a ",
        {
          type: "link",
          text: "studie o DPH, obchodu a pěti „hackech“",
          href: "/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky",
        },
        ". Technicky zbývá dořešit mezinárodní uznání druhé pohlednice pro účely amerického zápočtu daně (IRC § 901), čl. 2 smluv o zamezení dvojího zdanění (SZDZ) a dvě kritická místa Pilíře 2. Po dobu přechodové vyrovnávací srážky (33,3 % při 25% důchodové dani, cílené jen na ovládající fyzické osoby) patří k otevřeným bodům také protizneužívací pravidla (GAAR), zaměstnanecké akciové opce (ESOP), větší nepeněžní benefity (např. firemní bydlení), stropy 5–15 % v SZDZ u nerezidentů a přeshraniční srážka u rezidenta pojištěného v jiném státě EU (rozsudek Soudního dvora EU ",
        { type: "em", text: "de Ruyter" },
        ", C-623/13) – s koncem důchodové daně a jednotnou sazbou na obou pohlednicích však tyto otevřené body odpadají.",
      ],
    },
    {
      code: "03",
      id: "osvc-a-zamestnanci",
      title: "Sjednocení OSVČ a zaměstnanců: chování lidí a zákoník práce",
      body: [
        "Kalkulačka je ",
        { type: "strong", text: "statický výpočet" },
        " – nepočítá, jak lidé a firmy změní chování, tedy přesun služeb na dálku do ciziny, šedou ekonomiku ani promítnutí do cen řemesel. Právě proto nelze dlouhodobě držet 50% mezní zdanění práce nad X a právě proto dává smysl – pokud o tom rozhodnou voliči – zastavit vznik nových průběžných nároků a nechat důchodovou daň během desítek let doběhnout k nule (cílový stav 0 % ukazuje až konec tohoto doběhu; jak se při něm započtou už odpracované roky, zbývá dořešit). Sjednocení daní OSVČ a zaměstnanců navíc musí jít ruku v ruce s uvolněním tuhého zákoníku práce – dnešní živnost je pro mnoho lidí jediný únikový ventil a bez uvolnění trhu práce by sjednocení ekonomice spíš uškodilo. Obavu, že živnostník potřebuje drahé stroje nebo vybavení dílny, řeší okamžitý 100% odpis všech investic na druhé pohlednici včetně úročeného přenosu ztráty (",
        {
          type: "link",
          text: "Doplnění #1",
          href: "/danova-reforma/doplneni#1",
        },
        "), a ručení celým majetkem řeší jednočlenná s. r. o. za 1 Kč, nikoli rozdílné daňové sazby.",
      ],
    },
  ],
};

function renderInlineMarkdown(nodes: readonly InlineNode[], siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  return nodes
    .map((node) => {
      if (typeof node === "string") return node.replace(/\u00A0/g, " ");
      if (node.type === "strong") return `**${node.text}**`;
      if (node.type === "em") return `*${node.text}*`;
      const href = node.href.startsWith("/")
        ? `${base}${node.href}`
        : node.href.startsWith("#")
          ? `${base}/danova-reforma/implementace${node.href}`
          : node.href;
      return `[${node.text}](${href})`;
    })
    .join("");
}

function renderIntroBlockMarkdown(block: IntroBlock, siteUrl: string): string {
  if (block.type === "h2") {
    return `## ${renderInlineMarkdown(block.nodes, siteUrl)}`;
  }
  if (block.type === "p") {
    return renderInlineMarkdown(block.nodes, siteUrl);
  }
  if (block.type === "ul") {
    return block.items.map((item) => `- ${renderInlineMarkdown(item, siteUrl)}`).join("\n");
  }
  return block.items
    .map((item, idx) => `${idx + 1}. ${renderInlineMarkdown(item, siteUrl)}`)
    .join("\n");
}

function inlineNodesToPlain(nodes: readonly InlineNode[]): string {
  return nodes.map((node) => (typeof node === "string" ? node : node.text)).join("");
}

export function getImplementaceReadingMinutes(): number {
  const chunks: string[] = [
    inlineNodesToPlain(IMPLEMENTACE_CONTENT.lead),
    inlineNodesToPlain(IMPLEMENTACE_CONTENT.postcardsBridge),
    IMPLEMENTACE_CONTENT.politicalRealityHeading,
    ...IMPLEMENTACE_CONTENT.politicalRealityParagraphs.map(inlineNodesToPlain),
  ];
  for (const block of IMPLEMENTACE_CONTENT.leadBlocks) {
    if (block.type === "p" || block.type === "h2") {
      chunks.push(inlineNodesToPlain(block.nodes));
    } else {
      for (const item of block.items) chunks.push(inlineNodesToPlain(item));
    }
  }
  for (const item of IMPLEMENTACE_CONTENT.roadmapItems) {
    chunks.push(item.title, inlineNodesToPlain(item.body));
  }
  const words = chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/**
 * Render the `/danova-reforma/implementace` page as clean standalone Markdown
 * from the exact same data source as the React page (zero drift in llms-full.txt).
 */
export function renderImplementaceMarkdown(
  title: string,
  siteUrl = "https://www.dekonstrukcestatu.cz",
): string {
  const {
    lead,
    leadBlocks,
    postcardsBridge,
    politicalRealityHeading,
    politicalRealityParagraphs,
    roadmapHeading,
    roadmapItems,
  } = IMPLEMENTACE_CONTENT;

  const leadBlocksMd = leadBlocks
    .map((block) => renderIntroBlockMarkdown(block, siteUrl))
    .join("\n\n");

  const politicalRealityMd = politicalRealityParagraphs
    .map((para) => renderInlineMarkdown(para, siteUrl))
    .join("\n\n");

  const itemsMd = roadmapItems
    .map((item) => `### ${item.code} – ${item.title}\n${renderInlineMarkdown(item.body, siteUrl)}`)
    .join("\n\n");

  return [
    `# ${title}`,
    "",
    renderInlineMarkdown(lead, siteUrl),
    "",
    leadBlocksMd,
    "",
    renderInlineMarkdown(postcardsBridge, siteUrl),
    "",
    `## ${politicalRealityHeading}`,
    "",
    politicalRealityMd,
    "",
    `## ${roadmapHeading}`,
    "",
    itemsMd,
  ].join("\n");
}
