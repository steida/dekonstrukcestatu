// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import { union } from "@evolu/common";

export const DiagramId = union(
  "DIAGRAM_HRISTE_PROGRESE",
  "DIAGRAM_PROGRESE_POHLEDNICE",
  "DIAGRAM_DNESNI_CESKO",
  "DIAGRAM_TENKA_SPICKA",
  "DIAGRAM_BUMERANG_DANE",
  "DIAGRAM_POKUTA_KOLISAVY",
  "DIAGRAM_CESTA_KORUNY",
  "DIAGRAM_FIXNI_KOLAC",
  "DIAGRAM_DAN_Z_INFLACE",
  "DIAGRAM_CESTA_POHLEDNICE",
  "DIAGRAM_FISKALNI_MLHA",
  "DIAGRAM_REDUKCE",
  "DIAGRAM_SCHODY",
  "DIAGRAM_VYKRES",
);
export type DiagramId = typeof DiagramId.Output;

export interface DiagramMeta {
  caption: string;
  description: string;
  anchorId?: string;
}

export interface DiagramSpec extends DiagramMeta {
  file: string;
}

export type DanovaPasmaDiagramKey =
  | "DIAGRAM_DNESNI_CESKO"
  | "DIAGRAM_TENKA_SPICKA"
  | "DIAGRAM_BUMERANG_DANE"
  | "DIAGRAM_POKUTA_KOLISAVY";

export const HRISTE_PROGRESE_DIAGRAM: DiagramMeta = {
  anchorId: "graf-hriste-progrese",
  caption:
    "Interaktivní hřiště: jak samotné nezdanitelné minimum X a jediná sazba Y % vytvoří plynulou progresivní křivku.",
  description:
    "Interaktivní graf efektivní daňové sazby v závislosti na ročním příjmu (0 až 2 000 000 Kč/rok, posunuté logaritmické měřítko) bez daňových pásem. Do minima X je daň nulová. Nad X platí vzorec Y × (1 − X / roční příjem). Dvě táhla umožňují měnit nezdanitelné minimum X (0 až 400 tis. Kč/rok, výchozí 200 tis. Kč/rok) a jedinou sazbu Y nad X (10 až 60 %, výchozí 50 %) spolu se třemi rychlými předvolbami (X = 0 Kč/rok a Y = 30 % jako rovná vodorovná čára pro všechny, příklad z textu X = 200 tis. Kč/rok a Y = 50 %, a vysoké X = 350 tis. Kč/rok s Y = 50 %). Při výchozím nastavení X = 200 tis. Kč/rok a Y = 50 % platí roční příjem 200 tis. Kč efektivní sazbu 0 % (0 Kč), 400 tis. Kč sazbu 25,0 % (100 tis. Kč), 800 tis. Kč sazbu 37,5 % (300 tis. Kč) a 2 mil. Kč sazbu 45,0 % (900 tis. Kč); křivka s příjmem plynule stoupá k hranici Y bez jediného skoku.",
};

export const PROGRESE_POHLEDNICE_DIAGRAM: DiagramMeta = {
  anchorId: "graf-progrese",
  caption:
    "Dvě pohlednice vs. dnešní Česko: tři polohy knoflíků X a Y % pro stejný výběr dnešních přímých daní a povinných odvodů proti mzdovému klínu zaměstnance i majiteli firmy (32,85 %; DPH, spotřební a majetkové daně zůstávají v obou systémech beze změny).",
  description:
    "Interaktivní graf efektivního zdanění v procentech ceny práce (posunuté logaritmické měřítko) v roce 2026 pro stejný daňový výběr jako dnes bez DPH (DPH, spotřební a majetkové daně zůstávají v obou systémech beze změny). Červená křivka ukazuje čistý dnešní zákonný mzdový klín bezdětného zaměstnance bez DPH (daň z příjmu a povinné odvody zaměstnance i zaměstnavatele; pod minimální mzdou lineární model bez minimálního vyměřovacího základu zdravotního odvodu a bez DPP): začíná na 33,9 % od první koruny, na minimální mzdě (22 400 Kč hrubého, cena práce 29 971 Kč) činí 36,6 %, na průměrné (48 967 Kč hrubého, cena práce 65 518 Kč) 41,2 %, vrcholí na 45,7 % u stropu sociálních odvodů (195 868 Kč hrubého, cena práce 262 071 Kč) a při milionu hrubého (cena práce 1 138 575 Kč) klesá na 36,3 % – tedy níž než u minimální mzdy. Okrová vodorovná čára na 32,85 % ukazuje dnešní efektivní zdanění majitele firmy při výplatě zisku (21% daň z příjmu právnických osob + 15% srážková daň ze zbylých 79 %), tedy pod celou křivkou zaměstnance. Modrá křivka Daní na dvě pohlednice na téže bez-DPH bázi při stejném výběru jako dnes nese dnešní přímé daně a povinné odvody včetně firemní daně (daň z příjmu fyzických a právnických osob, sociální a zdravotní odvody celkem 1 920 mld. Kč hotovostně na očištěné základně 4 554 mld. Kč, Scénář 2C) a umožňuje kliknutím přepínat tři polohy pomoci lidem dole (minimum X v Kč/rok z roční ceny práce; na Pohlednici 2 platí firma tutéž sazbu Y): 01 Žádná (X = 0 Kč/rok, Y = 42,2 %: rovná vodorovná čára pro všechny i majitele firmy), 02 Jako dnes (X = 75 tis. Kč/rok, Y = 46,2 %: 0 % do 75 tis. Kč/rok, minimální mzda 36,6 %, průměr 41,8 %, strop sociálních odvodů 45,1 %, milion 45,9 %, majitel firmy 46,2 % – kopíruje střed dnešní křivky a napravuje oba extrémy) a 03 Velká (X = 250 tis. Kč/rok, Y = 59,2 %: 0 % do 250 tis. Kč/rok, minimální mzda 18,0 %, průměr 40,4 %, strop sociálních odvodů 54,5 %, milion 58,1 %, majitel firmy 59,2 %; nejde o návrh sazby, ale o cenu za stejný výběr dnešních přímých daní a odvodů).",
};

export const DANOVA_PASMA_DIAGRAMS: Record<DanovaPasmaDiagramKey, DiagramSpec> =
  {
    DIAGRAM_DNESNI_CESKO: {
      file: "dnesni-cesko-prace-a-firmy.svg",
      anchorId: "graf-dnesni-cesko",
      caption:
        "Dnešní Česko (přímé daně a povinné odvody bez DPH): bezdětný zaměstnanec s hrbem 45,7 % a pádem na 36,3 % vs. majitel firmy na 32,85 %.",
      description:
        "Statický graf efektivního zdanění v dnešním Česku v roce 2026 bez DPH (přímé daně a povinné odvody zaměstnance i zaměstnavatele). Červená křivka ukazuje zákonný mzdový klín bezdětného zaměstnance (v procentech celkové ceny práce, posunuté logaritmické měřítko až do milionu hrubého = 1 138 575 Kč ceny práce; pod minimální mzdou lineární model bez minimálního vyměřovacího základu zdravotního odvodu a bez DPP): 33,9 % od první koruny, 36,6 % na minimální mzdě (22 400 Kč hrubého, skladník), 41,2 % na průměrné mzdě (48 967 Kč hrubého), vrchol 45,7 % u stropu sociálních odvodů (195 868 Kč hrubého) a pád na 36,3 % u milionu hrubého – tedy níž než u minimální mzdy. Okrová vodorovná přímka na 32,85 % ukazuje zdanění majitele firmy při výplatě zisku jako dividendy (21% firemní daň + 15% srážková daň ze zbylých 79 %), tedy níž než jakýkoli bod na křivce zaměstnance; OSVČ tvoří třetí oddělený svět.",
    },
    DIAGRAM_TENKA_SPICKA: {
      file: "tenka-spicka-rozpoctu.svg",
      anchorId: "graf-tenka-spicka",
      caption:
        "Tenká špička rozpočtu: kdyby stát žil z příplatku 23% „milionářského“ pásma (odhad 15 mld. Kč, 0,55 % výběru), zhasl by v noci na 3. ledna – zbylých 363 dní platí široká základna.",
      description:
        "Horní pruh rozděluje výběr daní a odvodů v roce 2025 na dny v roce. Z 2 711 miliard Kč představuje příplatek ve 23% pásmu podle autorova odhadu asi 15 miliard Kč, tedy 0,55 % výběru neboli dva dny. Sociální a zdravotní odvody přinesly 1 173 miliard, základní 15% daň z příjmu 275 miliard, DPH 623 miliard a spotřební daně 175 miliard. Zbývajících 450 miliard tvoří firemní a ostatní daně. Spodní pruh ukazuje rozdělení zaměstnanců podle hrubé měsíční mzdy v roce 2025. Podle ČSÚ bralo 94,1 % zaměstnanců nejvýše 100 000 Kč, 5,1 % od 100 001 do 200 000 Kč a 0,8 % přes 200 000 Kč. Hranice 23% pásma leží uvnitř prostřední skupiny.",
    },
    DIAGRAM_BUMERANG_DANE: {
      file: "bumerang-milionarske-dane.svg",
      anchorId: "graf-bumerang",
      caption:
        "Bumerang milionářské daně: tři ekonomické kanály, kterými se trest na špičce a na kapitálu vrací na běžné a chudší lidi.",
      description:
        "Schéma zpětné bumerangové smyčky od politického cíle nahoře (milionářská daň a vyšší daně z kapitálu se slibem, že to zaplatí jen špička a firmy) přes tři ekonomické kanály zpět dolů na běžného a chudšího pracujícího člověka. Kanál 1 (přelití do mezd – při vysokých sazbách kapitál utíká, dopadá to i na mzdy doma): u firemních a kapitálových daní utíká mobilní kapitál, méně investic na pracovníka brzdí růst produktivity i reálných výdělků. Kanál 2 (zamčený žebřík, Hayek 1960, kap. 20): starý kapitál a zavedené firmy si najmou daňové poradce a optimalizují základ daně (Feldstein 1995, 1999), zatímco vysoké sazby dusí nové vyzyvatele bez dědictví a odrazují či vyhánějí špičkové mobilní talenty (Kleven a kol. 2020). Kanál 3 (fiskální iluze, Puviani 1903, Buchanan 1967): slib, že to zaplatí bohatí, zvyšuje toleranci ke schodkům a inflaci, která přes Cantillonův efekt (1755) nafukuje ceny aktiv bohatým a bere kupní sílu i přirozené zlevňování lidem žijícím z výplaty.",
    },
    DIAGRAM_POKUTA_KOLISAVY: {
      file: "pokuta-za-kolisavy-prijem.svg",
      anchorId: "graf-kolisavy-prijem",
      caption:
        "Pokuta za kolísavý příjem – rozbitá vs. rovná váha: při stejném pětiletém příjmu 3,5 mil. Kč zaplatí kolísavý příjem u nerovné daně o +193,6 tis. Kč (+29,5 %) víc, zatímco na dvou pohlednicích oba odvedou shodně 750 tis. Kč (rozdíl 0 Kč).",
      description:
        "Srovnání dvou vah pro dva lidi se stejným pětiletým příjmem 3,5 mil. Kč (korporátní manažer se stabilním příjmem 5 × 700 tis. Kč vs. truhlář, vývojářka nebo spisovatel s 4 × 300 tis. Kč a 2 300 tis. Kč v pátém roce). Levá karta (Rozbitá váha · Nerovná daň, mezní sazba plynule roste od 0 k 50 %) ukazuje rameno silně převážené doprava: manažer odvede 655,7 tis. Kč (18,7 % z příjmu), zatímco kolísavý příjem 849,3 tis. Kč (24,3 % z příjmu, z toho 719,3 tis. Kč v jediném pátém roce), tedy pokutu +193,6 tis. Kč (+29,5 %) za úplně stejný pětiletý příjem (William Vickrey, 1939). Pravá karta (Rovná váha · Dvě pohlednice, X = 200 tis., Y = 30 %) ukazuje dokonale vodorovné rameno váhy v rovnováze: oba odvedou shodně 750 tis. Kč (21,4 % z pětiletého příjmu), rozdíl činí přesně 0 Kč.",
    },
  };

export type ProcStatDaniDiagramKey =
  | "DIAGRAM_CESTA_KORUNY"
  | "DIAGRAM_FIXNI_KOLAC"
  | "DIAGRAM_DAN_Z_INFLACE"
  | "DIAGRAM_CESTA_POHLEDNICE"
  | "DIAGRAM_FISKALNI_MLHA";

export const PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS: Record<
  ProcStatDaniDiagramKey,
  DiagramSpec
> = {
  DIAGRAM_CESTA_KORUNY: {
    file: "cesta-koruny.svg",
    caption:
      "Cesta jedné vydělané koruny při okamžité útratě, spoření nebo investování.",
    description:
      "U průměrné mzdy tvoří daň a odvody asi 41 % ceny práce. U zisku firmy vyplaceného jako dividenda je zdanění 32,85 %. Horní cesta vede rovnou k pokladně. Na spodní cestě může stejná koruna při spoření a investování postupně projít několika mýtnými branami. Na účtu se úrok daní 15 %. Při úroku 3 % a inflaci 2 % je to 45 % reálného výnosu. U bytu či domu se každý rok platí daň z nemovitých věcí. Při prodeji akcií nebo podílu se daní zisk, pokud prodej není osvobozený. Při nákupu hned i později zahrnuje cena DPH 12 nebo 21 % a u některého zboží také spotřební daň. Čárkované brány ukazují, co PAQ navrhuje nebo o čem diskutuje. Patří sem návrh dědické daně 23 až 40 % nad limity a daně z darů, úvahy o zdanění zlata, obrazů, šperků a mincí a norský příklad daně při odchodu ze země.",
  },
  DIAGRAM_FIXNI_KOLAC: {
    file: "fixni-kolac.svg",
    caption:
      "Omyl fixního koláče vs. odložená spotřeba: bez kynutí se jen přetahuješ o pořád stejný koláč.",
    description:
      "Srovnání dvou pohledů na bohatství. Vlevo omyl fixního koláče (Krájení bez kynutí): pořád stejná velikost se dokola překrajuje – větší dílek ze stejného koláče, zdanění úspor nechává méně na těsto a výsledek zní: co jednomu přidáš, druhému vezmeš. Vpravo odložená spotřeba = investice (Těsto necháš vykynout): ilustrace ukazuje, jak úspory umožní investice do strojů, softwaru a firem. Když díky nim produkce vzroste, může i menší podíl znamenat víc – výsledek: vyšší produktivita a mzdy, víc pro celou společnost.",
  },
  DIAGRAM_DAN_Z_INFLACE: {
    file: "dan-z-inflace.svg",
    caption:
      "Inflace jako tichý spolupachatel: při 3% úroku a 2% inflaci dělá 15% daň ve skutečnosti 45 % z reálného výnosu.",
    description:
      "Příklad podle studie Chytřejší daně (str. 154). Vklad 10 000 Kč při ročním úroku 3 % vynese 300 Kč. Při 2% inflaci je k zachování kupní síly potřeba 200 Kč. Zbývá 100 Kč nad inflaci. Stát vybere 15 Kč z této stovky a dalších 30 Kč ze dvou set korun, které pokryly růst cen. Daň tedy činí 45 Kč, což snižuje nominální výnos o 0,45 procentního bodu. Ze 100 Kč nad inflaci bere stát 45 % a tobě zbývá 55 Kč. Po přepočtu na kupní sílu na začátku roku je reálný výnos +0,98 % před daní a +0,54 % po dani. Při 3% inflaci je reálný výnos před daní 0 % a po dani −0,44 %.",
  },
  DIAGRAM_CESTA_POHLEDNICE: {
    file: "cesta-koruny-pohlednice.svg",
    caption:
      "Stejná koruna v Daních na dvě pohlednice: jediná brána u zdroje (Y %) a pak už nulová daň na úspory, investice, majetek i dědictví.",
    description:
      "Čistý model Daní na dvě pohlednice. Daň Y % se platí ze mzdy nad X nebo ze zisku firmy. Dividenda se už nedaní. Horní cesta vede rovnou k pokladně, spodní přes úspory a investice. Na obou cestách se mince zmenší jen u první brány. V čistém modelu je daň z úroků, nemovitostí i zisku při prodeji nulová. Při nákupu hned i později je nulová také DPH a spotřební daň. Zvlášť je uvedena podmínka členství v EU, kde základní sazba DPH činí nejméně 15 % a zůstávají spotřební daně. Model nezavádí daň z dědictví a darů, zlata a sběratelských předmětů ani daň při odchodu ze země.",
  },
  DIAGRAM_FISKALNI_MLHA: {
    file: "fiskalni-mlha.svg",
    caption:
      "Fiskální mlha vs. rozsvícená cenovka: stejný rozpočet, ale konečně na jednom řádku.",
    description:
      "Srovnání fiskální mlhy (dnes + PAQ) a rozsvícené cenovky v čistém modelu Daní na dvě pohlednice. Vlevo (Cena rozsekaná na plátky): nahoře je vidět daň z příjmu (15 / 23 %), pod ní mizí v mlze sedm dalších dnešních vrstev (skryté odvody zaměstnavatele 33,8 %, odvody zaměstnance 11,6 %, DPH 12 / 21 % + spotřební daně, firemní daň 21 % + dividenda 15 %, daň z úroků ze spoření 15 %, každoroční daň z bytu a pozemku, inflace jako skrytá daň ze schodků a ČNB) a tři čárkované vrstvy PAQ (stropy na akcie, zlato, obrazy; exit tax při opuštění republiky; daň z dědictví a darů 23–40 %); vpravo stojí rámeček ? % skutečná cenovka a efekt: rozdělit cenu státu na patnáct daní bolí méně – mlha chrání výdaje. Vpravo (Jediná viditelná cenovka): pohlednice Člověk ((Mzda − X) × Y %, úspory, majetek i dědictví 0 %), pohlednice Podnikání ((Tržby − náklady − mzdy) × Y %, 100% okamžitý odpis investic, vyplacený zisk majiteli 0 %), dva otočné knoflíky X (nezdanitelné minimum, 0 % do hranice X) a Y % (jednotná sazba Y %, celá cenovka na 1 řádku) a efekt: když každý vidí cenu státu, konečně začne debata o plýtvání.",
  },
};

export type DaneTypografieDiagramKey =
  | "DIAGRAM_REDUKCE"
  | "DIAGRAM_SCHODY"
  | "DIAGRAM_VYKRES";

export const DANE_TYPOGRAFIE_DIAGRAMS: Record<
  DaneTypografieDiagramKey,
  DiagramSpec
> = {
  DIAGRAM_REDUKCE: {
    file: "redukce-chaosu.svg",
    caption: "Redukce na kostru: dvě pohlednice a čtyři konstanty.",
    description:
      "Vlevo přidávání: 224 stran výjimek, slev a stropů, nadsázka s 224 KB ručního CSS, zlomy 640, 768 a 1024 px, daňové prahy 1,5 a 2 mil. Kč a záplaty jako odpisy a paušály, vrstva na vrstvě. Vpravo kostra: pohlednice Člověk (Y % ze mzdy nad X) a pohlednice Podnikání (Y % z cash flow), čtyři konstanty (základní písmo 18–20 px a poměr škály 1,15–1,22 mezi šířkou 320 a 1152 px), jedna jednotka 1rlh (30–33 px) a citát Saint-Exupéryho „…když už není co odebrat.“",
  },
  DIAGRAM_SCHODY: {
    file: "schody-vs-krivka.svg",
    caption: "Schody arbitrárních prahů oproti jediné plynulé funkci.",
    description:
      "Vlevo jsou zvlášť znázorněné příklady zlomů CSS při 640, 768 a 1 024 px a daňové prahy 1,5 mil. Kč u paušální daně a 2 mil. Kč u DPH. Autor přirovnává 224 stran výjimek ve studii k hypotetickým 224 KB CSS. Vpravo jedna plynulá křivka základ × poměrⁿ od 320 do 1152 px se čtyřmi konstantami pro plynulý růst bez skoků a Daně na dvě pohlednice s minimem X a sazbou Y %; 2 pohlednice, zhruba 23 KB CSS.",
  },
  DIAGRAM_VYKRES: {
    file: "technicky-vykres.svg",
    caption: "Technický list: architektura webu vedle architektury daní.",
    description:
      "Řez A–A, web: plynulý rozsah 320–1152 px, zlomy 40em, 48em a 64em, mřížka 1rlh (30–33 px), šířka řádku 56ch a škála základ × poměrⁿ (stupeň 0 = 20 px, stupeň 2 = 30 px, stupeň 5 = 54 px). Řez B–B, daně: pohlednice Člověk do X bez daně, nad X (mzda − X) × Y % bez účetnictví a 0 % z úspor, pohlednice Podnikání cash flow × Y %, žádná daňová pásma a dobrovolná volba místo jednoho mustru. Popisové pole výkresu: Řezy A–A typografie webu a B–B daně státu; 4 konstanty, 2 pohlednice, 1 jednotka 1rlh.",
  },
};

export const ALL_DIAGRAMS_BY_ID: Record<DiagramId, DiagramMeta> = {
  DIAGRAM_HRISTE_PROGRESE: HRISTE_PROGRESE_DIAGRAM,
  DIAGRAM_PROGRESE_POHLEDNICE: PROGRESE_POHLEDNICE_DIAGRAM,
  ...DANOVA_PASMA_DIAGRAMS,
  ...PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS,
  ...DANE_TYPOGRAFIE_DIAGRAMS,
};
