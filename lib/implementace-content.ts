// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: CC-BY-4.0 AND MIT

import { CALCULATOR_SECTIONS } from "./implementace-sections.ts";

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

export interface ImplementaceFaqItem {
  id: string;
  question: string;
  paragraphs: readonly (readonly InlineNode[])[];
}

export interface ImplementaceRoadmapItem {
  code: string;
  id: string;
  title: string;
  paragraphs: readonly (readonly InlineNode[])[];
}

export interface ImplementaceContent {
  rubric: string;
  lead: readonly InlineNode[];
  leadBlocks: readonly IntroBlock[];
  postcardsIntro: readonly InlineNode[];
  postcardsBridge: readonly InlineNode[];
  politicalRealityHeading: string;
  politicalRealityParagraphs: readonly (readonly InlineNode[])[];
  faqHeading: string;
  faqItems: readonly ImplementaceFaqItem[];
  roadmapHeading: string;
  roadmapItems: readonly ImplementaceRoadmapItem[];
}

export const IMPLEMENTACE_CONTENT: ImplementaceContent = {
  rubric: "Česko v EU · 2026",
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
          " jakmile koruna projde daní, už se nikdy znovu nedaní – žádné zdanění úspor, úroků, akcií a jejich dividend, kryptoaktiv, vlastního bydlení, odchodu ze země ani smrti. Přečtěte si, ",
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
        "Jednodušší už to být nemůže. Spravedlivější také ne: jednotně, takže žádná uměle vybraná skupina obyvatel nemůže být zvýhodněna (jako dnes OSVČ, jednočlenná s. r. o. nebo příjemci daňových výjimek), a jednou, takže občan ví, na čem je, a stát si nemůže došlápnout tuhle na lidi s vlastním bydlením, támhle na ty, kteří chtějí spořit, tak či onak.",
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
        "Jak ale čistý model přenést do reálného Česka uprostřed EU, a to za běhu? Unie nedovolí zrušit DPH ani spotřební daně. Zdravotnictví a průběžné důchody, které jsou v čistém modelu součástí jediné sazby Y, tu mají vlastní čísla a platí je lidé, ne firmy. Jen tak může zůstat jedna sazba Y pro práci i podnikání a zároveň klesnout tak nízko, aby firmy a investice neodcházely za hranice. Proč to jinak nejde, vysvětluji v článku ",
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
        "Kolik stát vybere, od koho a komu peníze půjdou, určuje nejmenší možný počet čísel – ",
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
        [
          { type: "strong", text: "Jednotná daň Y" },
          " – kolik % si vezme stát.",
        ],
        [{ type: "strong", text: "Jednotná DPH" }, " – bez snížených sazeb."],
        [
          { type: "strong", text: "Odpočet na každé dítě" },
          " – další X pro rodiče, snižuje základ daně Y.",
        ],
        [
          { type: "strong", text: "Pevná platba za zdravotnictví" },
          " – místo zdravotního odvodu měsíční cena péče stejná pro každého dospělého (kdo na ni nemá, tomu ji adresně doplatí stát).",
        ],
        [
          { type: "strong", text: "Platba za zdravotnictví dítěte" },
          " – zlomek platby dospělého.",
        ],
        [
          { type: "strong", text: "Důchodová daň" },
          " – místo sociálního odvodu: kolik se vybere nad X, tolik se rovným dílem rozdělí mezi důchodce.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "Těmito sedmi čísly lze nastavit vysoké i nízké přerozdělování, míru pomoci chudým i zátěž bohatých, úlevu rodinám s dětmi, výši důchodů i cenu společného zdravotnictví.",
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
        " neříká, jak vysoké daně mají být ani komu pomáhat. Pro kalkulačku a srovnání jsou ale potřeba nějaké výchozí hodnoty, které co nejlépe odpovídají ",
        { type: "strong", text: "dnešnímu výběru daní" },
        " (včetně všech odvodů).",
      ],
    },
    {
      type: "p",
      nodes: [
        "Začal jsem od oka s Y na 25 % a všude házel pětadvacítky (a jejich násobky) s tím, že to budu ladit celý večer, a ono to vyšlo na první dobrou – pětadvacítky pokryjí dnešní stát na procento přesně 😳.",
      ],
    },
    {
      type: "p",
      nodes: ["Podívejte, jak hezky to vychází:"],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Nezdanitelné minimum X:" },
          " Z prvních ",
          { type: "strong", text: "250 tisíc Kč" },
          " ročně se neplatí daň ",
          { type: "strong", text: "Y" },
          " ani důchodová daň. Kdo má děti, odečte si za každé dalších ",
          { type: "strong", text: "250 tisíc Kč" },
          " ze základu daně ",
          { type: "strong", text: "Y" },
          " (nevyužitý odpočet se nevyplácí).",
        ],
        [
          { type: "strong", text: "Daň Y a důchodová daň:" },
          " Z peněz, co člověk vydělá nad nezdanitelné minimum ",
          { type: "strong", text: "X" },
          ", dá čtvrtku (",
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
        ", medián se 750 tisíci (hrubá mzda i odvody firmy) ",
        { type: "strong", text: "45 %" },
        " a kdo vydělá 10 milionů, ",
        { type: "strong", text: "59 %" },
        " (když po zaplacení zdravotnictví všechno utratí).",
      ],
    },
    {
      type: "p",
      nodes: [
        "A tím výčet daní končí: žádné skryté odvody zaměstnavatele, žádná daň z nemovitostí, z úroků, z akcií a jejich dividend, z kryptoaktiv ani dědictví, žádná daňová pásma ani desítky slev a výjimek. Kromě ",
        { type: "strong", text: "daně Y, důchodové daně a DPH" },
        " zbývají jen povinné unijní spotřební daně z paliv, alkoholu a tabáku (dnes asi 6 % výběru) a drobnosti jako cla, hazard či silniční daň kamionů (necelá 2 %).",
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
        ", bez odpisových skupin a bez švarcsystému. Mezi sebou se liší jen v ",
        { type: "strong", text: "důchodové dani" },
        ":",
      ],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "OSVČ:" },
          " Platí ji z celého zisku nad minimum ",
          { type: "strong", text: "X" },
          " (25 %), stejně jako zaměstnanec ze mzdy, a dostanou z ní i stejný důchod (dnes mají OSVČ s nízkými odvody nižší důchod; proč končí paušály i dnešní částečný opt-out živnostníků z důchodů, vysvětluje sekce ",
          {
            type: "link",
            text: "Proč kalkulačka zvedla daně OSVČ a jednočlenným s. r. o.",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#proc-kalkulacka-zvedla-dane-osvc-a-jednoclennym-s-r-o",
          },
          ").",
        ],
        [
          { type: "strong", text: "Firma:" },
          " Z ponechaného zisku se neplatí. Majitel vlastní firmy si ale může místo mzdy vyplatit zisk, proto ji doplatí při výplatě zisku, prodeji podílu nebo likvidaci firmy: ze 100 Kč zisku jde 25 Kč na daň Y, ze zbylých 75 Kč se strhne třetina (33,3 %, tedy 25 Kč) na důchody a majiteli zbude 50 Kč, stejně jako ze mzdy nad minimem ",
          { type: "strong", text: "X" },
          ".",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "A to je celé, a to i kdyby někdo namítal, že Dvěma pohlednicím chybí milionářská pásma či daně pro miliardáře. Nejsou tam záměrně, protože takové daně buď skoro nic nevyberou (nejvýš jednotky procent), nebo dopadnou na chudé. V obou případech vrací složitý daňový zákoník, ve druhém chudým navíc i ublíží. Proč, detailně rozebírá esej ",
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
  ],
  postcardsIntro: [
    "Zkuste si níže na pohlednicích zadat vlastní částky – do mezd patří celá cena práce, tedy hrubá mzda i skryté odvody firmy. Výchozích ",
    { type: "strong", text: "750 000 Kč" },
    " (3 × 250 tisíc 🙃) je zaokrouhlený odhad mediánu pro rok 2026: 46 643 Kč hrubého měsíčně plus 33,8 % odvodů firmy dělá 749 tisíc ročně. S výchozími pětadvacítkami pak na pohlednici vyjde daň celkem přesně 250 000 Kč 🤷‍♂️.",
  ],
  postcardsBridge: [
    { type: "strong", text: "Věřte nevěřte, tohle je celé daňové přiznání." },
    " Má dvě varianty jen proto, že firmy odečítají náklady, zatímco lidé nezdanitelná X (za sebe i za děti).",
  ],
  politicalRealityHeading: CALCULATOR_SECTIONS.politicalReality.text,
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
      {
        type: "link",
        text: "sedm základních čísel státu",
        href: "#sedm-cisel",
      },
      " by si občané měli mít možnost nastavit sami – a kdy je lepší příležitost, než když člověk vyplňuje daňové přiznání? Stačí je každý rok dopsat přímo na něj (kdo nic nevydělal, napíše do příjmu nulu) a stát u každého čísla jen vezme medián – prostřední hodnotu, se kterou pár extrémů nepohne (a kolik se tím vybere, tolik stát smí utratit). Kdo čísla nevyplní, prostě nehlasoval, a kdo je nastavovat nechce, deleguje je na politickou stranu, které věří. V tomhle každý nejlépe zastoupí sám sebe. Aby to fungovalo, tahle volba musí být veřejná, ať každý vidí, co ostatní navrhují (name and shame).",
    ],
    [
      "Že se pak daně mohou měnit každý rok? Dnes se mění stejně, jen ne na sedmi číslech, ale přes každoroční novely zákonů. Tady aspoň voliči hned uvidí, když to přepískli, a příští rok to opraví – nemusí čtyři roky čekat a modlit se, ať příští volby dopadnou jinak (a politici splní, co slíbili).",
    ],
  ],
  faqHeading: "Časté otázky",
  faqItems: [
    {
      id: "proc-pevna-platba-za-zdravotnictvi",
      question:
        "Proč se zdravotnictví platí pevnou částkou, a ne procentem ze mzdy?",
      paragraphs: [
        [
          "Zdravotní péče má konkrétní cenu na člověka, ne podle výše výplaty – stejně jako chleba nebo povinné ručení. Kdo dnes platí procento ze mzdy, netuší, kolik ho péče skutečně stojí, a navíc je to jen další skrytá daň z práce (včetně sporu zaměstnanci vs. OSVČ). Přerozdělování patří na jedno viditelné místo: do nezdanitelného minima ",
          { type: "strong", text: "X" },
          " a adresného doplatku pro ty, kdo na platbu nemají (podrobně v kapitole ",
          {
            type: "link",
            text: "Jak stlačit Y dolů?",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#jak-stlacit-y-dolu",
          },
          ").",
        ],
      ],
    },
    {
      id: "proc-duchodova-dan-k-nule",
      question: "Dá se důchodová daň snížit až na 0 %?",
      paragraphs: [
        [
          "Ano, ale nejde to přes noc – a model to ani nenařizuje. Voliči mohou průběžnou důchodovou daň klidně držet dál, jen průhledně na jediném čísle. Její oddělení od daně ",
          { type: "strong", text: "Y" },
          " ale otevírá i druhou cestu: zastavit vznik nových průběžných nároků a nechat důchodovou daň během desítek let klesat, jak budou dobíhat závazky vůči dnešním důchodcům. Každý si pak na stáří spoří bez daní z úspor a investic, zdanění práce klesne na jedinou sazbu ",
          { type: "strong", text: "Y" },
          "\u00A0a zmizí i srážka při výplatě zisku z vlastní firmy (podrobně k přechodu v ",
          {
            type: "link",
            text: "Doplnění #9",
            href: "/danova-reforma/doplneni#9",
          },
          " a v kapitole ",
          {
            type: "link",
            text: "Jak stlačit Y dolů?",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#jak-stlacit-y-dolu",
          },
          "; pro lidi v nouzi model orientačně počítá se záchrannou sítí 50 miliard Kč – zhruba 8 % dnešních starobních důchodů, viz ",
          {
            type: "link",
            text: "studii Česko, EU a makročísla",
            href: "/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla",
          },
          ").",
        ],
      ],
    },
    {
      id: "proc-duchodova-dan-nema-odpocet-na-deti",
      question: "Proč odpočet na děti nesnižuje i důchodovou daň?",
      paragraphs: [
        [
          "Při výchozích 250 tisících na dítě by to ubralo důchodcům asi 111 miliard Kč ročně – rovný důchod by spadl téměř o čtyři tisíce (po zdravotnictví na 18 801 Kč), nebo by důchodová daň musela vylézt asi na 29 % pro všechny bez vyživovaných dětí, včetně rodičů, jejichž děti už odrostly. Rodinám model ulevuje na dani ",
          { type: "strong", text: "Y" },
          " (při výchozích pětadvacítkách až 62 500 Kč ročně za každé dítě, 2× až 4× víc než dnešní sleva) a na jedné pohlednici je jedno, z kterého řádku peníze zbydou. A pokud voliči důchodovou daň časem utlumí k nule, spor o to, kdo vychovává budoucí plátce, zmizí sám.",
        ],
      ],
    },
    {
      id: "proc-se-nevyplaci-danovy-bonus",
      question:
        "Proč se nevyužitý odpočet na děti nevyplácí jako dnešní daňový bonus?",
      paragraphs: [
        [
          "Odpočet ",
          { type: "strong", text: "X na dítě" },
          " snižuje daň ",
          { type: "strong", text: "Y" },
          " nejvýš na nulu – celou úlevu tedy využije jen rodič, který daň ",
          { type: "strong", text: "Y" },
          " skutečně platí. Samoživitel s minimální mzdou (22 400 Kč hrubého) a dvěma dětmi proto při výchozích pětadvacítkách přijde o dnešní daňový bonus a nově platí Zdravotnictví dětí – bez dávek a po DPH má o 3 073 Kč měsíčně méně než dnes, se třemi dětmi o 6 761 Kč. V praxi je ",
          {
            type: "strong",
            text: "dnešní daňový bonus sociální dávka schovaná v dani z příjmu",
          },
          " a díra v současném systému: stát ji vyplácí naslepo, bez kontroly majetku i příjmů partnera, klidně člověku ve vlastní vile. ",
          { type: "em", text: "Dekonstrukce státu" },
          " ale drží jednoduché pravidlo: ",
          {
            type: "strong",
            text: "finančák nedělá sociálku a stát nemá podporovat ty, kdo to nepotřebují",
          },
          " – rodinám v tísni pomůže nižší Zdravotnictví dítěte, vyšší ",
          { type: "strong", text: "X pracujícího" },
          " nebo přiznaná adresná dávka s majetkovým testem.",
        ],
      ],
    },
    {
      id: "proc-rovny-duchod",
      question:
        "Proč rovný důchod pro všechny, a ne podle výdělku nebo počtu dětí?",
      paragraphs: [
        [
          "Dnešní „zásluhovost“ vyžaduje 40letou evidenci výdělků, vyloučených dob a redukčních hranic, ale výsledkem je stejně silně rovnostářský důchod a prostor pro slibování na dluh. Skutečnou zásluhovost dává 0% daň z úspor a investic – co si člověk s vyšším příjmem našetří, to mu žádná příští vláda nepřeškrtá. Totéž platí pro návrhy vázat důchod na počet dětí: rodina potřebuje peníze při výchově dětí (přes odpočet ",
          { type: "strong", text: "X na dítě" },
          " nebo přímou podporu hned), ne nejistý slib v sedmdesáti, který další vláda zruší nebo u kterého úředník posuzuje rozvody a střídavou péči. Státní průběžný pilíř pak dělá bez dluhu a složitých vzorců jedinou věc: kolik vybere důchodová daň, tolik rovným dílem rozdělí (přechod u dnešních vyšších důchodů viz ",
          { type: "link", text: "níže", href: "#otevrene-body-zakona" },
          ").",
        ],
      ],
    },
  ],
  roadmapHeading: "Co zbývá dořešit",
  roadmapItems: [
    {
      code: "01",
      id: "otevrene-body-zakona",
      title: "Den 1: mzdy, firmy, banky, obce a důchody",
      paragraphs: [
        [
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
          ").",
        ],
        [
          "Otevřený zůstává také nový klíč rozpočtového určení daní (RUD) pro obce po zrušení daně z nemovitostí a délka pobytové podmínky u nových důchodových nároků podle nařízení (ES) č. 883/2004.",
        ],
        [
          "Zákon k prvnímu dni navýší hrubé mzdy ve všech smlouvách i minimální mzdu o zrušené odvody firmy (u běžné mzdy × 1,338 do stropu sociálních odvodů 195 868 Kč/měs., nad stropem se připočítá už jen 9 % zdravotního odvodu firmy; u DPP pod 12 000 Kč/měs., kde firma odvody neplatí, se nepřičte nic; kalkulačka počítá s běžným pracovním poměrem), aby celá skutečná cena práce přešla na první pohlednici – s tím počítá tabulka domácností i výpočet „Jak to vyjde mně?“ Bilance v kalkulačce platí pro ustálený stav: pokud zákon firmám dovolí doodepsat starý majetek (studie Mechanika počítá zhruba s 5\u00A0lety), vybere daň Y v prvních letech méně a schodek se dočasně prohloubí.",
        ],
        [
          "Kalkulačka dělí důchodovou daň rovným dílem mezi všechny důchodce od prvního dne. Kdo dnes bere vyšší důchod, než kolik nově zbude po zaplacení zdravotnictví (při výchozích hodnotách 22 667 Kč), dostal by méně; pokud mu zákon vyšší důchod ponechá do doběhu podle ústavní ochrany (Pl.\u00A0ÚS\u00A030/23), zaplatí to buď ostatní důchodci, nebo stát – tento přechod kalkulačka zatím nepočítá. Otevřené je i to, jak rovný důchod obstojí vedle nálezu Pl.\u00A0ÚS\u00A08/07, který zrušil výpočet důchodu kvůli příliš slabé vazbě na odvedené „pojistné“: zákon musí výslovně říct, že důchodová daň není pojištění, ale přerozdělení.",
        ],
      ],
    },
    {
      code: "02",
      id: "pravni-mantinely-eu",
      title:
        "Právní mantinely EU, mezinárodní smlouvy a srážka z výplaty zisku",
      paragraphs: [
        [
          "Unijní mantinely – soulad druhé pohlednice se zákazem druhé DPH (čl. 401 směrnice o DPH), jednotná DPH minimálně 15 % s dobrovolným hotovostním režimem do obratu 2 mil. EUR, 0 % spotřebních daní tam, kde to právo EU dovoluje, koordinace podle nařízení (ES) č. 883/2004 a ochrana mateřských korporací podle směrnice o mateřských a dceřiných společnostech (PSD) – řeší ",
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
          ". Technicky zbývá dořešit mezinárodní uznání druhé pohlednice pro účely amerického zápočtu daně (IRC § 901), čl. 2 smluv o zamezení dvojího zdanění (SZDZ) a dvě kritická místa Pilíře 2. Dokud platí důchodová daň a s ní vyrovnávací srážka z výplaty zisku (33,3 % při výchozí 25% dani Y i důchodové dani, cílená jen na ovládající fyzické osoby), patří k otevřeným bodům také protizneužívací pravidla (GAAR), pojistka srážky při prodeji podílu, likvidaci firmy a dlouhodobých půjčkách ovládající osobě (zisk z prodeje podílu nerezidentem smí podle řady SZDZ, např. se Slovenskem, zdanit jen stát jeho bydliště), zaměstnanecké akciové opce (ESOP), větší nepeněžní benefity (např. firemní bydlení), stropy 5–15 % v SZDZ u nerezidentů a přeshraniční srážka u rezidenta pojištěného v jiném státě EU (rozsudek Soudního dvora EU ",
          { type: "em", text: "de Ruyter" },
          ", C-623/13) – s koncem důchodové daně a jednotnou sazbou na obou pohlednicích však tyto otevřené body odpadají.",
        ],
      ],
    },
    {
      code: "03",
      id: "osvc-a-zamestnanci",
      title: "Sjednocení OSVČ a zaměstnanců: chování lidí a zákoník práce",
      paragraphs: [
        [
          "Kalkulačka je ",
          { type: "strong", text: "statický výpočet" },
          " – nepočítá, jak lidé a firmy změní chování, tedy přesun služeb na dálku do ciziny, šedou ekonomiku ani promítnutí do cen řemesel. Čím výš voliči nastaví součet daně ",
          { type: "strong", text: "Y" },
          " a důchodové daně (u výchozích pětadvacítek 50 % nad X), tím silnější bude tlak na přesun příjmů do ciziny a šedou ekonomiku. Pokud se proto voliči rozhodnou průběžné důchody postupně utlumit k 0 %, zbývá dořešit započtení už odpracovaných let (stav 0 % v kalkulačce ukazuje až konec tohoto doběhu). Sjednocení daní OSVČ a zaměstnanců se navíc neobejde bez uvolnění tuhého zákoníku práce – dnešní živnost je pro mnoho lidí jediný únikový ventil a bez uvolnění trhu práce by sjednocení ekonomice spíš uškodilo. Obavu, že živnostník potřebuje drahé stroje nebo vybavení dílny, řeší okamžitý 100% odpis všech investic na druhé pohlednici včetně úročeného přenosu ztráty (",
          {
            type: "link",
            text: "Doplnění #1",
            href: "/danova-reforma/doplneni#1",
          },
          "), a ručení celým majetkem řeší jednočlenná s. r. o. za 1 Kč, nikoli rozdílné daňové sazby.",
        ],
      ],
    },
  ],
};

function renderInlineMarkdown(
  nodes: readonly InlineNode[],
  siteUrl: string,
): string {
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
    return block.items
      .map((item) => `- ${renderInlineMarkdown(item, siteUrl)}`)
      .join("\n");
  }
  return block.items
    .map((item, idx) => `${idx + 1}. ${renderInlineMarkdown(item, siteUrl)}`)
    .join("\n");
}

function inlineNodesToPlain(nodes: readonly InlineNode[]): string {
  return nodes
    .map((node) => (typeof node === "string" ? node : node.text))
    .join("");
}

export function getImplementaceReadingMinutes(): number {
  const chunks: string[] = [
    inlineNodesToPlain(IMPLEMENTACE_CONTENT.lead),
    inlineNodesToPlain(IMPLEMENTACE_CONTENT.postcardsIntro),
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
  for (const item of IMPLEMENTACE_CONTENT.faqItems) {
    chunks.push(item.question, ...item.paragraphs.map(inlineNodesToPlain));
  }
  for (const item of IMPLEMENTACE_CONTENT.roadmapItems) {
    chunks.push(item.title, ...item.paragraphs.map(inlineNodesToPlain));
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
    postcardsIntro,
    postcardsBridge,
    politicalRealityHeading,
    politicalRealityParagraphs,
    faqHeading,
    faqItems,
    roadmapHeading,
    roadmapItems,
  } = IMPLEMENTACE_CONTENT;

  const leadBlocksMd = leadBlocks
    .map((block) => renderIntroBlockMarkdown(block, siteUrl))
    .join("\n\n");

  const politicalRealityMd = politicalRealityParagraphs
    .map((para) => renderInlineMarkdown(para, siteUrl))
    .join("\n\n");

  const faqMd = faqItems
    .map(
      (item) =>
        `### ${item.question}\n${item.paragraphs.map((para) => renderInlineMarkdown(para, siteUrl)).join("\n\n")}`,
    )
    .join("\n\n");

  const itemsMd = roadmapItems
    .map(
      (item) =>
        `### ${item.code} – ${item.title}\n${item.paragraphs.map((para) => renderInlineMarkdown(para, siteUrl)).join("\n\n")}`,
    )
    .join("\n\n");

  return [
    `# ${title}`,
    "",
    renderInlineMarkdown(lead, siteUrl),
    "",
    leadBlocksMd,
    "",
    renderInlineMarkdown(postcardsIntro, siteUrl),
    "",
    renderInlineMarkdown(postcardsBridge, siteUrl),
    "",
    `## ${politicalRealityHeading}`,
    "",
    politicalRealityMd,
    "",
    `## ${faqHeading}`,
    "",
    faqMd,
    "",
    `## ${roadmapHeading}`,
    "",
    itemsMd,
  ].join("\n");
}
