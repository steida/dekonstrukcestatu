export type InlineNode =
  | string
  | { type: "strong"; text: string; mono?: boolean }
  | { type: "em"; text: string }
  | { type: "link"; text: string; href: string };

export type IntroBlock =
  | { type: "p"; nodes: InlineNode[] }
  | { type: "h2"; id: string; nodes: InlineNode[] }
  | { type: "ul"; items: InlineNode[][] }
  | { type: "ol"; items: InlineNode[][] };

export interface SpecHighlight {
  code: string;
  stat: string;
  title: string;
  body: InlineNode[];
}

export interface ImplementaceEuRoadmapItem {
  code: string;
  title: string;
  body: InlineNode[];
}

export interface ImplementaceEuContent {
  rubric: string;
  lead: readonly InlineNode[];
  specHighlights: readonly SpecHighlight[];
  roadmapHeadingSuffix: string;
  roadmapItems: readonly ImplementaceEuRoadmapItem[];
  summaryHeading: string;
  summaryIntro: readonly InlineNode[];
  summaryBlocks: readonly IntroBlock[];
}

export const IMPLEMENTACE_EU_CONTENT: ImplementaceEuContent = {
  rubric: "Verze 0.1 · Pracovní návrh k diskusi",
  lead: [
    { type: "em", text: "Dekonstrukce státu" },
    " neříká, kolik má stát přerozdělovat – výše daní a míra přerozdělování jsou v demokracii politickou volbou. Nabízí ale nejjednodušší možný daňový systém použitelný pro pravici i levici i v mantinelech EU.",
  ],
  specHighlights: [
    {
      code: "01",
      stat: "7 čísel",
      title: "Místo více než 300 stran předpisů",
      body: [
        "Celý výběr i míru přerozdělování nastaví voliči sedmi viditelnými parametry – bez skrytých odvodů a výjimek (",
        {
          type: "link",
          text: "Pětadvacet oko bere",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#petadvacet-oko-bere",
        },
        ").",
      ],
    },
    {
      code: "02",
      stat: "← | →",
      title: "Pro pravici i pro levici",
      body: [
        "Od nočního hlídače po štědré přerozdělování: po volbách stačí posunout ",
        { type: "strong", text: "X" },
        " a ",
        { type: "strong", text: "Y %" },
        ", ne přepisovat celý zákoník (",
        {
          type: "link",
          text: "bipolární porucha",
          href: "/danova-reforma#2-odolnost-vuci-bipolarni-poruse-statu",
        },
        ").",
      ],
    },
    {
      code: "03",
      stat: "1×",
      title: "Jednou a jednotně",
      body: [
        "Každá vydělaná koruna prochází daní jen jednou – stejná pravidla pro zaměstnance, OSVČ i firmy, konec ",
        {
          type: "link",
          text: "švarcsystému",
          href: "/blog/fact-check-svarcsystem",
        },
        " a paušálové loterie.",
      ],
    },
    {
      code: "04",
      stat: "100 %",
      title: "Okamžitý odpis investic",
      body: [
        "Stroje, nářadí, zásoby i vybavení hned v roce nákupu – mizí šest odpisových skupin (3–50 let), ztráty se přenášejí úročeně (",
        {
          type: "link",
          text: "Doplnění #1",
          href: "/danova-reforma/doplneni#1",
        },
        ").",
      ],
    },
    {
      code: "05",
      stat: "0 %",
      title: "Na odloženou spotřebu",
      body: [
        "Úspory, úroky, akcie, bitcoin, vlastní bydlení, dědictví i prodej firmy (po doběhu důchodů) bez dvojího zdanění a daně z inflace (",
        {
          type: "link",
          text: "Proč stát daní už zdaněné?",
          href: "/blog/proc-stat-dani-uz-zdanene",
        },
        ").",
      ],
    },
    {
      code: "06",
      stat: "2 listy",
      title: "Celé daně na dvě pohlednice",
      body: [
        "Tři řádky pro člověka (",
        { type: "strong", text: "Pohlednice 1" },
        ") a příjmy minus skutečné výdaje pro podnikání (",
        { type: "strong", text: "Pohlednice 2" },
        " – ",
        {
          type: "link",
          text: "princip reformy",
          href: "/danova-reforma",
        },
        ").",
      ],
    },
  ],
  roadmapHeadingSuffix: "klíčových okruhů implementace v EU",
  roadmapItems: [
    {
      code: "01",
      title: "Jednotná DPH bez snížených sazeb + hotovostní režim",
      body: [
        "Jediná sazba bez snížených a nulových výjimek – v živé ukázce ",
        { type: "strong", text: "v0.1", mono: true },
        " výchozích ",
        { type: "strong", text: "25 %", mono: true },
        ", při nižším rozpočtu či vyšším ",
        { type: "strong", text: "Y" },
        " lze jít až na unijní minimum ",
        { type: "strong", text: "15 %", mono: true },
        " (zůstanou jen povinná unijní osvobození včetně investičního zlata, vývoz a strop malých podniků až 85 000 EUR). Práh registrace malých podniků (v Česku 2 mil. Kč) u služeb domácnostem dál zvýhodňuje neplátce proti větším firmám – směrnice EU 2020/285 však 85 000 EUR jen dovoluje jako strop, nevnucuje ho (Švédsko má ~260 tis. Kč, Dánsko ~165 tis. Kč, Španělsko 0 EUR), a rozdíl zároveň snižuje nižší jednotná DPH (až k 15 %). K tomu v Česku dosud nevyužitý dobrovolný hotovostní režim do obratu 2 mil. EUR (~50 mil. Kč), aby menší firmy neposílaly DPH státu z nezaplacených faktur (viz ",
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
      title: "Spotřební daně na dnešní úrovni nebo k unijnímu minimu",
      body: [
        "Pohonné hmoty, energie, tabák, pivo a lihoviny lze držet na dnešním výběru (~180 mld. Kč), nebo je postupně stáhnout na povinná minima EU (~130 mld. Kč; oba režimy lze přepínat v kalkulačce výše). Kde to unijní pravidla dovolují, platí ",
        { type: "strong", text: "0 %", mono: true },
        " – u tichého vína, u neharmonizovaných slazených nápojů a u elektřiny, plynu či pevných paliv pro domácnosti; žádné nové „daně z hříchu“ (viz ",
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
      title: "Přímé daně na dvě pohlednice a třetí cesta pro odvody",
      body: [
        "Sloučení daně z příjmů fyzických i právnických osob do dvou pohlednic (",
        { type: "strong", text: "X" },
        " a ",
        { type: "strong", text: "Y %" },
        "), konec daně z nemovitostí (silniční daň už Česko v r. 2022 omezilo na kamiony nad 12 t podle unijní směrnice Eurovignette) a nové rozpočtové určení daní pro obce (RUD). Místo staré volby „vše do vysokého Y (42–59 %), nebo hned všechno ven“ volí ",
        { type: "strong", text: "v0.1", mono: true },
        " třetí cestu: pevnou platbu za zdravotnictví mimo mzdu a samostatnou důchodovou daň nad ",
        { type: "strong", text: "X" },
        ", díky čemuž ",
        { type: "strong", text: "Y" },
        " klesá ke ",
        { type: "strong", text: "25 %", mono: true },
        " už v přechodu. Právně návrh ošetřuje tři mantinely: soulad Pohlednice 2 s unijním zákazem druhé DPH, koordinaci sociálního zabezpečení podle nařízení č. 883/2004 (formuláře A1/S1 a pendleři) přímo pro důchodovou daň i zdravotní paušál a ústavní rámec čl. 30 a 31 Listiny (viz ",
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
      title: "Přechodová pravidla pro firmy, úvěry a finanční sektor",
      body: [
        "Plynulý doběh starých daňových odpisů, dřívějších ztrát, zásob a pohledávek při přechodu na 100% okamžitý odpis investic, přechodové řešení stávajících firemních úvěrů a zvláštní pravidlo pro zdanění úrokového rozpětí bank a finančního sektoru (viz ",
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
      title: "Evropské právo, mezinárodní smlouvy a přechodová srážka",
      body: [
        "Sladění Pohlednice 2 se smlouvami o zamezení dvojího zdanění (SZDZ), směrnicí o mateřských a dceřiných společnostech (PSD), směrnicí ATAD, globální minimální daní (Pilíř 2) a americkým zápočtem daně (IRC § 901). Přechodová vyrovnávací srážka (ve ",
        { type: "strong", text: "v0.1", mono: true },
        " ",
        { type: "strong", text: "33,3 %", mono: true },
        " z vyplácených zisků při 25% důchodové dani) musí cílit výhradně na ovládající fyzické osoby – nikoli na mateřské korporace v EU pod ochranou PSD – a doplňují ji protizneužívací pravidla (GAAR) proti vloženým holdingům, pojistka proti obejití prodejem či likvidací podílu a mantinely stropů ve smlouvách o zamezení dvojího zdanění (často 5–15 %) u nerezidentů. Stejná pojistka po dobu důchodové daně kryje i zaměstnanecké akciové opce (ESOP), které jsou v cílovém stavu při jednotné 25% sazbě na P1 i P2 daňově neutrální; otevřeným technickým bodem přechodu zůstávají větší nepeněžní benefity (např. firemní bydlení) a přeshraniční srážka u rezidenta pojištěného v jiném státě EU (rozsudek SDEU de Ruyter, C-623/13) – obojí s koncem důchodové daně mizí. Přeshraniční koordinace sociálního zabezpečení (nařízení č. 883/2004, formulář A1) je ve ",
        { type: "strong", text: "v0.1", mono: true },
        " čistší než při sloučení všeho do jedné sazby, protože zdravotnictví i důchodová daň stojí na samostatných řádcích mimo daň ",
        { type: "strong", text: "Y" },
        " (viz ",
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
        ") – včetně toho, jak systém ochránit jednotnou sazbou bez výjimek a chystanými ",
        { type: "strong", text: "asignačními daněmi" },
        ".",
      ],
    },
    {
      code: "07",
      title: "Zdravotnictví mimo mzdu, důchodová daň nad X a přechod v0.1",
      body: [
        "Živá architektura ",
        { type: "strong", text: "v0.1", mono: true },
        " v kalkulačce výše odděluje oba velké průtokové systémy od daně ",
        { type: "strong", text: "Y" },
        ": zdravotnictví přechází na pevnou měsíční platbu nezávislou na příjmu (výchozích ",
        { type: "strong", text: "5 000 Kč", mono: true },
        " za dospělého a čtvrtina za dítě; bez plošného doplatku pro pracující – stát hradí nepracující a adresnou záchrannou síť v hmotné nouzi dle Pl. ÚS 1/08; v rozpočtu přitom leží ~17 mld. Kč konzervativní rezervy z nevyčerpané části dětského ",
        { type: "strong", text: "X" },
        ") a průběžné starobní důchody nese samostatná viditelná ",
        { type: "strong", text: "důchodová daň" },
        " nad ",
        { type: "strong", text: "X" },
        " pracujícího (výchozích ",
        { type: "strong", text: "25 %", mono: true },
        " vybere 795 mld. Kč → důchod 27 667 Kč/měs., tedy 22 667 Kč čistě na život). Mezeru mezi mzdou a firmou při výplatě zisku dorovnává přechodová vyrovnávací srážka (33,3 %), zatímco ponechaný zisk ve firmě nese vědomě nižších ",
        { type: "strong", text: "25 %", mono: true },
        " jako podporu investic a úspor (dodatečný výnos samotné vyrovnávací srážky makromodel zvlášť nezapočítává – jde o konzervativní rezervu). Rovný důchod vypočtený z důchodové daně je v kalkulačce statická rozpočtová ukázka – v reálném přechodu už přiznané vyšší důchody dobíhají podle ústavní ochrany, nové nároky mohou obsahovat podmínku pobytu při respektování pravidel koordinace a sčítání dob podle nařízení č. 883/2004 a v cílovém stavu klesá důchodová daň i srážka na ",
        { type: "strong", text: "0 %", mono: true },
        " (podrobně viz esej ",
        {
          type: "link",
          text: "Milionářská daň chudým nepomáhá. Co tedy?",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#petadvacet-oko-bere",
        },
        ").",
      ],
    },
    {
      code: "08",
      title: "Sjednocení OSVČ a zaměstnanců: ekonomická oponentura",
      body: [
        "Kalkulačka je ",
        { type: "strong", text: "statický výpočet" },
        " – nepočítá vyšší citlivost OSVČ na daňovou sazbu (Heim, 2010), tedy přesun služeb na dálku do ciziny, šedou ekonomiku ani promítnutí do cen řemesel; právě to je praktický důvod, proč nelze dlouhodobě držet ~48% zdanění práce a proč má smysl nechat průběžné důchody doběhnout k nule. Námitku smíšeného kapitálového příjmu (třeba vybavení dílny automechanika za miliony) řeší okamžitý 100% odpis na Pohlednici 2 – normální výnos nového kapitálu se daní ",
        { type: "strong", text: "0 %", mono: true },
        " a případnou ztrátu si začínající firma přenáší úročeně (",
        {
          type: "link",
          text: "Doplnění #1",
          href: "/danova-reforma/doplneni#1",
        },
        "). Podle ",
        { type: "strong", text: "teorie druhého nejlepšího řešení" },
        " (Lipsey & Lancaster, 1956) může sjednocení daní bez uvolnění zákoníku práce ekonomice spíš uškodit – proto patří oba kroky k sobě. Rozdílné ručení (OSVČ celým majetkem vs. s. r. o.) není důvod pro daňovou slevu: jednočlennou s. r. o. lze v Česku založit se základním kapitálem od 1 Kč a může si ji za pár tisíc zřídit každý. Časovou arbitráž u firemních sazeb omezuje jednotných ",
        { type: "strong", text: "25 %", mono: true },
        " od prvního dne, rodinnou arbitráž nad ",
        { type: "strong", text: "X" },
        " stejná sazba na P1 i P2 (pro jednopříjmové rodiny lze zavést společné rodinné ",
        { type: "strong", text: "X" },
        "), a adresné dávky mimo zákoník vyžadují majetkový test včetně ovládaných firem a plynulé ubývání bez skokové pasti chudoby.",
      ],
    },
  ],
  summaryHeading: "Shrnutí celého webu na jednom místě",
  summaryIntro: [
    "Pro čtenáře, kteří chtějí rychlou mapu všech argumentů a odkazů napříč ",
    { type: "em", text: "Dekonstrukcí státu" },
    " na jedné stránce – osekanou na kost.",
  ],
  summaryBlocks: [
    {
      type: "h2",
      id: "co-je-spatne-na-dnesnim-ceskem-systemu",
      nodes: ["1. Co je špatně na dnešním českém systému"],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Skryté odvody a obrácená progrese:" },
          " Od první koruny mzdy zmizí 33,9 % ceny práce. Bezdětný skladník odvede 36,6 %, průměrná mzda 41,2 %, u stropu sociálních odvodů 45,7 % – a ředitel s milionem padá na 36,3 %, majitel firmy z dividendy na 32,85 % (",
          {
            type: "link",
            text: "graf dnešního Česka",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-dnesni-cesko",
          },
          ").",
        ],
        [
          { type: "strong", text: "Tři světy a klec zákoníku práce:" },
          " Zaměstnanci, OSVČ i firmy jedou podle jiných pravidel, Česko má nejrigidnější propouštění stálých smluv v OECD a stát pak vede policejní hon na ",
          {
            type: "link",
            text: "švarcsystém",
            href: "/blog/fact-check-svarcsystem",
          },
          ".",
        ],
        [
          { type: "strong", text: "Fiskální mlha, dvojí zdanění a inflace:" },
          " Cenovka státu mizí ve stovkách stran předpisů (",
          {
            type: "link",
            text: "fiskální mlha",
            href: "/blog/proc-stat-dani-uz-zdanene#duvod-druhy-fiskalni-mlha-a-volebni-kalendar",
          },
          "). Kdo spoří, platí znovu z úroků, bytu i inflačního růstu cen (",
          {
            type: "link",
            text: "cesta koruny",
            href: "/blog/proc-stat-dani-uz-zdanene#cesta-jedne-vydelane-koruny",
          },
          ").",
        ],
        [
          { type: "strong", text: "Bipolární porucha státu:" },
          " Každá vláda přepisuje zákoník po minulé (",
          {
            type: "link",
            text: "bipolární porucha",
            href: "/danova-reforma#2-odolnost-vuci-bipolarni-poruse-statu",
          },
          "), průběžný důchod trestá rodiče (",
          {
            type: "link",
            text: "Doplnění #9",
            href: "/danova-reforma/doplneni#9",
          },
          ") a jeden hlas za čtyři roky neřídí stovky agend ani plošné dotace (",
          { type: "link", text: "Manifest", href: "/manifest" },
          ", ",
          {
            type: "link",
            text: "filmové pobídky",
            href: "/blog/filmove-pobidky-musk-a-panek#co-s-tim",
          },
          ").",
        ],
      ],
    },
    {
      type: "h2",
      id: "proc-selhavaji-chytrejsi-dane-i-milionarska-dan",
      nodes: [
        "2. Proč selhávají ",
        { type: "em", text: "Chytřejší daně" },
        " i milionářská daň",
      ],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Přes 30 záplat navíc:" },
          " Studie PAQ Research, CVF a IDEA zvedá celkové daně (~80 mld.), vrací EET, rozevírá DPH i oborové paušály a obsahuje 12 ověřených chyb (",
          {
            type: "link",
            text: "srovnání za tři minuty",
            href: "/blog/dekonstrukce-statu-vs-chytrejsi-dane",
          },
          ", ",
          {
            type: "link",
            text: "audit",
            href: "/blog/zjednodusovaci-a-komplikatori/audit",
          },
          ").",
        ],
        [
          { type: "strong", text: "Majetek, dědictví a „daňový ráj“:" },
          " Česko není daňový ráj pro kapitál (s firemní daní jsme na mediánu EU, schodek táhnou výdaje – ",
          {
            type: "link",
            text: "fact-check Daňový ráj Evropy",
            href: "/blog/fact-check-danovy-raj-evropy",
          },
          ", ",
          {
            type: "link",
            text: "fact-check iROZHLASu",
            href: "/blog/danime-praci-ale-majetek-temer-vubec",
          },
          "). Nové majetkové a dědické daně cílí i na rodinné firmy a šperky (",
          {
            type: "link",
            text: "od šperků až po smrt",
            href: "/blog/proc-stat-dani-uz-zdanene#od-sperku-a-zlata-az-po-opusteni-republiky-a-smrt",
          },
          ").",
        ],
        [
          { type: "strong", text: "Milionářská daň a pásma:" },
          " Příplatek 23% pásma dělá ~15 mld. Kč (0,55 % výběru – dva dny z roku; ",
          {
            type: "link",
            text: "graf tenké špičky",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-tenka-spicka",
          },
          "). Vysoká daň nahoře dopadá dolů přes mzdy, investice a inflaci (",
          {
            type: "link",
            text: "bumerang",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-bumerang",
          },
          ") a každé pásmo trestá kolísavé příjmy a vrací celý zákoník (",
          {
            type: "link",
            text: "graf pokuty",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-kolisavy-prijem",
          },
          ", ",
          {
            type: "link",
            text: "Doplnění #10",
            href: "/danova-reforma/doplneni#10",
          },
          ").",
        ],
      ],
    },
    {
      type: "h2",
      id: "reseni-stejna-motivace-jednoduchy-nastroj",
      nodes: ["3. Řešení: dvě pohlednice a adresná pomoc"],
    },
    {
      type: "ul",
      items: [
        [
          { type: "strong", text: "Pohlednice 1 a 2 (Hall–Rabushka):" },
          " Jediné nezdanitelné minimum ",
          { type: "strong", text: "X" },
          " (včetně vlastního X na dítě) a jednotná sazba ",
          { type: "strong", text: "Y %" },
          " už plynulou progresi vytvářejí (",
          {
            type: "link",
            text: "graf progrese",
            href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-hriste-progrese",
          },
          "). Každá koruna se daní jednou – 0 % na úspory, dividendy, akcie i dědictví (",
          {
            type: "link",
            text: "Doplnění #2",
            href: "/danova-reforma/doplneni#2",
          },
          ", ",
          {
            type: "link",
            text: "#8",
            href: "/danova-reforma/doplneni#8",
          },
          ", ",
          {
            type: "link",
            text: "daně a Malý princ",
            href: "/blog/dane-typografie-a-maly-princ#pejsek-a-kocicka-proti-saint-exuperymu",
          },
          ").",
        ],
        [
          { type: "strong", text: "Adresná pomoc mimo zákoník:" },
          " Lidem v nouzi, kde minimum ",
          { type: "strong", text: "X" },
          " nestačí, patří přímá adresná dávka s majetkovým testem – ne desítky slev ani snížená DPH dotující nákupy i milionářům. K tomu dobrovolný (v EU osekaný) zákoník práce a konec „daní z hříchu“ (",
          {
            type: "link",
            text: "Doplnění #7",
            href: "/danova-reforma/doplneni#7",
          },
          ").",
        ],
      ],
    },
    {
      type: "h2",
      id: "realita-v-eu-a-sedm-cisel",
      nodes: ["4. Realita v EU a tři oddělené vrstvy"],
    },
    {
      type: "p",
      nodes: [
        "Kdyby jediné ",
        { type: "strong", text: "Y" },
        " neslo i zdravotnictví a průběžné důchody, vyskočilo by při dnešním výběru na 42–59 % (",
        {
          type: "link",
          text: "srovnání s dneškem",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#graf-progrese",
        },
        ", ",
        {
          type: "link",
          text: "jak stlačit Y dolů",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#jak-stlacit-y-dolu",
        },
        "). Model ",
        { type: "strong", text: "v0.1", mono: true },
        " proto dělí balík do tří viditelných vrstev:",
      ],
    },
    {
      type: "ol",
      items: [
        [
          { type: "strong", text: "Ostatní stát:" },
          " dvě pohlednice (X, Y %), v EU jednotná DPH (15–25 %, hotovostně do 2 mil. eur – ",
          {
            type: "link",
            text: "studie o DPH",
            href: "/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky",
          },
          ") a spotřební daně.",
        ],
        [
          { type: "strong", text: "Zdravotnictví mimo mzdu:" },
          " pevná měsíční platba nezávislá na příjmu (děti čtvrtinu; za nepracující a lidi v nouzi platí rozpočet plnou cenu) – bez nutnosti privatizace.",
        ],
        [
          { type: "strong", text: "Starobní důchody zvlášť:" },
          " samostatná ",
          { type: "strong", text: "důchodová daň nad X" },
          " (u vlastních firem s přechodovou srážkou při výplatě zisku; ponechaný zisk platí jen Y a nové investice 0 %). S doběhem průběžného systému klesá k nule.",
        ],
      ],
    },
    {
      type: "p",
      nodes: [
        "Výchozí ukázka ",
        { type: "strong", text: "Pětadvacet oko bere" },
        " (Y 25 %, DPH 25 %, X 250 tis. na pracujícího i dítě, zdravotnictví 5 000 Kč/měs. a čtvrtina za dítě, důchodová daň 25 % nad X → důchod 27 667 Kč/měs.) vybere ve statickém srovnání 2 886–3 004 mld. Kč proti dnešním 2 865 mld. Kč – a každou položku si může každý přenastavit v ",
        {
          type: "link",
          text: "kalkulačce v0.1 výše",
          href: "/danova-reforma/implementace-eu#kalkulacka",
        },
        " (podrobně v eseji ",
        {
          type: "link",
          text: "Pětadvacet oko bere",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#petadvacet-oko-bere",
        },
        " a ",
        {
          type: "link",
          text: "Proč kalkulačka zvedla daně OSVČ",
          href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#proc-kalkulacka-zvedla-dane-osvc-a-jednoclennym-s-r-o",
        },
        ").",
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
          ? `${base}/danova-reforma/implementace-eu${node.href}`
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

export function getImplementaceEuReadingMinutes(): number {
  const chunks: string[] = [inlineNodesToPlain(IMPLEMENTACE_EU_CONTENT.lead)];
  for (const spec of IMPLEMENTACE_EU_CONTENT.specHighlights) {
    chunks.push(spec.stat, spec.title, inlineNodesToPlain(spec.body));
  }
  for (const item of IMPLEMENTACE_EU_CONTENT.roadmapItems) {
    chunks.push(item.title, inlineNodesToPlain(item.body));
  }
  for (const block of IMPLEMENTACE_EU_CONTENT.summaryBlocks) {
    if (block.type === "p" || block.type === "h2") {
      chunks.push(inlineNodesToPlain(block.nodes));
    } else {
      for (const item of block.items) chunks.push(inlineNodesToPlain(item));
    }
  }
  const words = chunks
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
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
  const {
    lead,
    specHighlights,
    roadmapItems,
    summaryHeading,
    summaryIntro,
    summaryBlocks,
  } = IMPLEMENTACE_EU_CONTENT;

  const specMd = specHighlights
    .map(
      (s) =>
        `- **${s.stat} – ${s.title}:** ${renderInlineMarkdown(s.body, siteUrl)}`,
    )
    .join("\n");

  const itemsMd = roadmapItems
    .map(
      (item) =>
        `### ${item.code} – ${item.title}\n${renderInlineMarkdown(item.body, siteUrl)}`,
    )
    .join("\n\n");

  const summaryMd = summaryBlocks
    .map((block) => renderIntroBlockMarkdown(block, siteUrl))
    .join("\n\n");

  return [
    `# ${title}`,
    "",
    renderInlineMarkdown(lead, siteUrl),
    "",
    specMd,
    "",
    `## ${getImplementaceEuRoadmapHeading()}`,
    "",
    itemsMd,
    "",
    `## ${summaryHeading}`,
    "",
    renderInlineMarkdown(summaryIntro, siteUrl),
    "",
    summaryMd,
  ].join("\n");
}
