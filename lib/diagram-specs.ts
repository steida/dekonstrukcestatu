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
    "Interaktivní graf efektivní daňové sazby v závislosti na ročním příjmu (0 až 2 000 000 Kč/rok, posunuté logaritmické měřítko) podle vzorce Y × (1 − X / roční příjem) bez daňových pásem. Dvě táhla umožňují měnit nezdanitelné minimum X (0 až 400 tis. Kč/rok, výchozí 200 tis. Kč/rok) a jedinou sazbu Y nad X (10 až 60 %, výchozí 50 %) spolu se třemi rychlými předvolbami (X = 0 Kč/rok a Y = 30 % jako rovná vodorovná čára pro všechny, příklad z textu X = 200 tis. Kč/rok a Y = 50 %, a vysoké X = 350 tis. Kč/rok s Y = 50 %). Při výchozím nastavení X = 200 tis. Kč/rok a Y = 50 % platí roční příjem 200 tis. Kč efektivní sazbu 0 % (0 Kč), 400 tis. Kč sazbu 25,0 % (100 tis. Kč), 800 tis. Kč sazbu 37,5 % (300 tis. Kč) a 2 mil. Kč sazbu 45,0 % (900 tis. Kč); křivka s příjmem plynule stoupá k hranici Y bez jediného skoku.",
};

export const PROGRESE_POHLEDNICE_DIAGRAM: DiagramMeta = {
  anchorId: "graf-progrese",
  caption:
    "Dvě pohlednice vs. dnešní Česko: tři polohy knoflíků X a Y % pro stejný výběr dnešních přímých daní a povinných odvodů proti mzdovému klínu zaměstnance i majiteli firmy (32,85 %; DPH, spotřební a majetkové daně zůstávají v obou systémech beze změny).",
  description:
    "Interaktivní graf efektivního zdanění v procentech ceny práce (posunuté logaritmické měřítko) v roce 2026 pro stejný daňový výběr jako dnes bez DPH (DPH, spotřební a majetkové daně zůstávají v obou systémech beze změny). Červená křivka ukazuje čistý dnešní zákonný mzdový klín bezdětného zaměstnance bez DPH (daň z příjmu a povinné odvody zaměstnance i zaměstnavatele; pod minimální mzdou lineární model bez minimálního vyměřovacího základu zdravotního odvodu a bez DPP): začíná na 33,9 % od první koruny, na minimální mzdě (22 400 Kč hrubého, cena práce 29 971 Kč) činí 36,6 %, na průměrné (48 967 Kč hrubého, cena práce 65 518 Kč) 41,2 %, vrcholí na 45,7 % u stropu sociálních odvodů (195 868 Kč hrubého, cena práce 262 071 Kč) a při milionu hrubého (cena práce 1 138 575 Kč) klesá na 36,3 % – tedy níž než u minimální mzdy. Okrová vodorovná čára na 32,85 % ukazuje dnešní efektivní zdanění majitele firmy při výplatě zisku (21% daň z příjmu právnických osob + 15% srážková daň ze zbylých 79 %), tedy pod celou křivkou zaměstnance. Modrá křivka Daní na dvě pohlednice na téže bez-DPH bázi při stejném výběru jako dnes nese dnešní přímé daně a povinné odvody včetně firemní daně (daň z příjmu fyzických a právnických osob, sociální a zdravotní odvody celkem 1 920 mld. Kč hotovostně na očištěné základně 4 554 mld. Kč, Scénář 2C) a umožňuje kliknutím přepínat tři polohy pomoci lidem dole (minimum X v Kč/rok z roční ceny práce; na Pohlednici 2 platí firma tutéž sazbu Y): 01 Žádná (X = 0 Kč/rok, Y = 42,2 %: rovná vodorovná čára pro všechny i majitele firmy), 02 Jako dnes (X = 75 tis. Kč/rok, Y = 46,2 %: 0 % do 75 tis. Kč/rok, minimální mzda 36,6 %, průměr 41,8 %, strop sociálních odvodů 45,1 %, milion 45,9 %, majitel firmy 46,2 % – kopíruje střed dnešní křivky a napravuje oba extrémy) a 03 Velká (X = 250 tis. Kč/rok, Y = 59,2 %: 0 % do 250 tis. Kč/rok, minimální mzda 18,0 %, průměr 40,4 %, strop sociálních odvodů 54,5 %, milion 58,1 %, majitel firmy 59,2 %; nejde o návrh sazby, ale o účet za stejný výběr dnešních přímých daní a odvodů).",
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
        "Tenká špička rozpočtu: kdyby stát žil z příplatku 23% „milionářského“ pásma (~15 mld. Kč = 0,55 %), zhasl by v noci na 3. ledna – zbylých 363 dní platí široká základna.",
      description:
        "Dvoupruhové proporcionální srovnání v měřítku 1 : 1 bez zkreslení. Horní pruh (výběr daní a odvodů – roční časomíra 1. ledna až 31. prosince, 1 rok = 2 711 mld. Kč hotovostního výběru MF ČR 2025, v metodice Eurostatu ~3 bil. Kč) staví hned na levý start 1.–2. ledna tenký červený plátek příplatku 23% „milionářského“ pásma (~15 mld. Kč = 0,55 %, zhruba 2 dny provozu státu, bez dividend a osvobozených akcií). Ze zbylých 363 dní (3. 1. – 31. 12.) táhnou 10 měsíců až do 1. listopadu (~83 %) masové plošné odvody z práce a nepřímé daně ze spotřeby – sociální a zdravotní odvody 1 173 mld. (43,3 %), základní 15% daň z příjmu 275 mld. (10,1 %) a nepřímé daně placené všemi spotřebiteli, tedy DPH 623 mld. (23,0 %) a spotřební daně 175 mld. (6,5 %) – a zbylé 2 měsíce firemní a ostatní daně 450 mld. (16,6 %). Spodní pruh stejné šířky (hrubé mzdy zaměstnanců v ČR dle ČSÚ 2025, medián 44 337 Kč/měs., P90 82 422 Kč, P95 106 118 Kč) řadí špičku svisle pod 0,55 % výběru: jen ~0,8–0,9 % zaměstnanců má nad 200 tis. Kč hrubého měsíčně, 5,1 % bere 100–200 tis. Kč měsíčně a 94,1 % má pod 100 tis. Kč hrubého měsíčně (do 23% pásma od ~147 tis. Kč spadá z 5,25 mil. pracujících jen ~1–3 %, v r. 2023 podalo přiznání 62 070 poplatníků a při nižším prahu od roku 2024 odhadem přes 90 tis.).",
    },
    DIAGRAM_BUMERANG_DANE: {
      file: "bumerang-milionarske-dane.svg",
      anchorId: "graf-bumerang",
      caption:
        "Bumerang milionářské daně: tři ekonomické kanály, kterými se trest na špičce a na kapitálu vrací na běžné a chudší lidi.",
      description:
        "Schéma zpětné bumerangové smyčky od politického cíle nahoře (milionářská daň a vyšší daně z kapitálu se slibem, že účet zaplatí jen špička a firmy) přes tři ekonomické kanály zpět dolů na běžného a chudšího pracujícího člověka. Kanál 1 (přelití do mezd – při vysokých sazbách kapitál utíká, účet zčásti nesou mzdy doma): u firemních a kapitálových daní utíká mobilní kapitál, méně investic na pracovníka brzdí růst produktivity i reálných výdělků. Kanál 2 (zamčený žebřík, Hayek 1960, kap. 20): starý kapitál a zavedené firmy si najmou daňové poradce a optimalizují základ daně (Feldstein 1995, 1999), zatímco vysoké sazby dusí nové vyzyvatele bez dědictví a odrazují či vyhánějí špičkové mobilní talenty (Kleven a kol. 2020). Kanál 3 (fiskální iluze, Puviani 1903, Buchanan 1967): slib, že účet zaplatí bohatí, zvyšuje toleranci ke schodkům a inflaci, která přes Cantillonův efekt (1755) nafukuje ceny aktiv bohatým a bere kupní sílu i přirozené zlevňování lidem žijícím z výplaty.",
    },
    DIAGRAM_POKUTA_KOLISAVY: {
      file: "pokuta-za-kolisavy-prijem.svg",
      anchorId: "graf-kolisavy-prijem",
      caption:
        "Pokuta za kolísavý příjem – rozbitá vs. rovná váha: při stejném pětiletém příjmu 3,5 mil. Kč zaplatí kolísavý příjem u nerovné daně o +193,6 tis. Kč (+29,5 %) víc, zatímco na dvou pohlednicích oba odvedou shodně 750 tis. Kč (rozdíl 0 Kč).",
      description:
        "Srovnání dvou vah pro dva lidi se stejným pětiletým příjmem 3,5 mil. Kč (korporátní manažer se stabilním příjmem 5 × 700 tis. Kč vs. truhlář, vývojářka nebo spisovatel s 4 × 300 tis. Kč a 2 300 tis. Kč v pátém roce). Levá karta (Rozbitá váha · Nerovná daň, příklad hladké křivky rostoucí k 50 %) ukazuje rameno silně převážené doprava: manažer odvede 655,7 tis. Kč (18,7 % z příjmu), zatímco kolísavý příjem 849,3 tis. Kč (24,3 % z příjmu, z toho 719,3 tis. Kč v jediném pátém roce), tedy pokutu +193,6 tis. Kč (+29,5 %) za úplně stejný pětiletý příjem (William Vickrey, 1939). Pravá karta (Rovná váha · Dvě pohlednice, X = 200 tis., Y = 30 %) ukazuje dokonale vodorovné rameno váhy v rovnováze 0°: oba odvedou shodně 750 tis. Kč (21,4 % z pětiletého příjmu), rozdíl činí přesně 0 Kč.",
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
      "Jedna vydělaná koruna: jedna brána při útratě hned vs. překážková dráha při spoření a investování.",
    description:
      "Schéma rozvětvení jedné vydělané koruny (vydělaná hodnota) po první bráně (−41 % zaměstnanec, −32,85 % firma + dividenda) v dnešním Česku a v návrzích PAQ. Horní modrá větev A (Utratíš hned – jedna brána u pokladny) projde bránou DPH (12 % / 21 % a spotřební daně) a končí jako Spotřebováno (= žádná investice). Dolní karmínová větev B (Odložíš, spoříš, buduješ – opakované mýtné brány v čase) prochází třemi branami platnými už dnes (Úroky: 15% srážková daň, 45 % reálně; Byt / dům: každý rok podle výměry a koeficientů; Akcie / podíl: prodej a časový test, i z inflace), třemi čárkovanými branami návrhů a diskuse PAQ (Zlato, obrazy, šperky, mince; Exit tax: odchod ze země; Smrt: dědictví a dary 23–40 %) – a na konci ještě rámečkem + DPH.",
  },
  DIAGRAM_FIXNI_KOLAC: {
    file: "fixni-kolac.svg",
    caption:
      "Omyl fixního koláče vs. odložená spotřeba: bez kynutí se jen přetahuješ o pořád stejný koláč.",
    description:
      "Srovnání dvou pohledů na bohatství. Vlevo omyl fixního koláče (Krájení bez kynutí): pořád stejná velikost se dokola překrajuje – větší dílek ze stejného koláče, zdanění úspor nechává méně na těsto a výsledek zní: co jednomu přidáš, druhému vezmeš. Vpravo odložená spotřeba = investice (Těsto necháš vykynout): z dnešního koláče se odloží díl na investice za 5 let (stroje, software, firmy) a za 15 let koláč vykyne oproti původní velikosti tak, že i menší podíl znamená víc – výsledek: vyšší produktivita a mzdy, víc pro celou společnost.",
  },
  DIAGRAM_DAN_Z_INFLACE: {
    file: "dan-z-inflace.svg",
    caption:
      "Inflace jako tichý spolupachatel: při 3% úroku a 2% inflaci dělá 15% daň ve skutečnosti 45 % z reálného výnosu.",
    description:
      "Tříkrokové schéma zdanění inflace na příkladu ze studie Chytřejší daně (str. 154). Krok 1 (Výpis z banky – úrok 3 %, inflace 2 %): nominální úrok +3,00 % tvoří 2,00 % čisté inflace (jen papírový růst) a +1,00 % reálného výnosu (skutečný zisk). Krok 2 (Výměr státu – 15 % bere z celých 3 %): 15 % × 1 % výnosu = 0,15 p. b. a 15 % × 2 % inflace = 0,30 p. b., celkem −0,45 p. b. Krok 3 (Reálný dopad – z 15 % je najednou 45 %, detail 1% reálného výnosu): 45 % bere stát (3× vyšší zdanění než papírová sazba) a 55 % zbyde tobě (+0,55 % reálně). Spodní pás: při 3% inflaci je reálný výnos 0 % a reálně končíš −0,45 %.",
  },
  DIAGRAM_CESTA_POHLEDNICE: {
    file: "cesta-koruny-pohlednice.svg",
    caption:
      "Stejná koruna v Daních na dvě pohlednice: jediná brána u zdroje (Y %) a pak už nulová daň na úspory, investice, majetek i dědictví.",
    description:
      "Zrcadlový protějšek prvního schématu pro Daně na dvě pohlednice (čistý model). Jedna vydělaná koruna (vydělaná hodnota) projde jedinou bránou u zdroje se sazbou −Y %: buď mzda nad X (Člověk), nebo zisk firmy (Podnikání, dividenda 0 %). Horní větev A (Utratíš hned – už zdaněno u zdroje, žádné další přímé daně) má otevřenou bránu u pokladny na 0 % (s poznámkou EU minimum: 15% DPH a spotřební daně) a končí jako Spotřebováno (= žádná investice). Dolní větev B (Odložíš, spoříš, buduješ – volná dráha bez trestů) má všech šest bran na úspory a majetek zrušených na 0 % (Úroky, Byt / dům, Akcie / podíl, Zlato a obrazy, Exit tax, Smrt) a končí jako Navždy tvoje (= koláč může růst).",
  },
  DIAGRAM_FISKALNI_MLHA: {
    file: "fiskalni-mlha.svg",
    caption:
      "Fiskální mlha vs. rozsvícená cenovka: stejný rozpočet, ale konečně na jednom řádku.",
    description:
      "Srovnání fiskální mlhy (dnes + PAQ) a rozsvícené cenovky v čistém modelu Daní na dvě pohlednice. Vlevo (Účet rozsekaný na plátky): nahoře je vidět daň z příjmu (15 / 23 %), pod ní mizí v mlze sedm dalších dnešních vrstev (skryté odvody zaměstnavatele 33,8 %, odvody zaměstnance 11,6 %, DPH 12 / 21 % + spotřební daně, firemní daň 21 % + dividenda 15 %, daň z úroků ze spoření 15 %, každoroční daň z bytu a pozemku, inflace jako skrytá daň ze schodků a ČNB) a tři čárkované vrstvy PAQ (stropy na akcie, zlato, obrazy; exit tax při opuštění republiky; daň z dědictví a darů 23–40 %); vpravo stojí rámeček ? % skutečná cenovka a efekt: rozdělit účet na patnáct daní bolí méně – mlha chrání výdaje. Vpravo (Jediná viditelná cenovka): pohlednice Člověk ((Mzda − X) × Y %, úspory, majetek i dědictví 0 %), pohlednice Podnikání ((Tržby − náklady − mzdy) × Y %, 100% okamžitý odpis investic, vyplacený zisk majiteli 0 %), dva otočné knoflíky X (nezdanitelné minimum, 0 % do hranice X) a Y % (jednotná sazba Y %, celá cenovka na 1 řádku) a efekt: když každý vidí cenu státu, konečně začne debata o plýtvání.",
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
      "Vlevo přidávání: 224 stran výjimek, slev a stropů, 224 KB ručního CSS, zlomy 640, 768 a 1024 px, pásma 1,5 a 2 mil. Kč a záplaty jako odpisy a paušály, vrstva na vrstvě. Vpravo kostra: pohlednice Člověk (mzda − X, sazba Y %) a pohlednice Podnikání (tržby − náklady, sazba Y %), čtyři konstanty (základní písmo 18–20 px a poměr škály 1,15–1,22 mezi šířkou 320 a 1152 px), jedna jednotka 1rlh (30–33 px) a citát Saint-Exupéryho „…když už není co odebrat.“",
  },
  DIAGRAM_SCHODY: {
    file: "schody-vs-krivka.svg",
    caption: "Schody arbitrárních prahů oproti jediné plynulé funkci.",
    description:
      "Vlevo schody složitosti: oddělené CSS zlomy 640, 768 a 1024 px a daňové prahy 1,5 a 2 mil. Kč, kde každý skok znamená tření; 224 stran výjimek a 224 KB CSS (brotli). Vpravo jedna plynulá křivka základ × poměrⁿ od 320 do 1152 px se čtyřmi konstantami pro plynulý růst bez skoků a Daně na dvě pohlednice s minimem X a sazbou Y %; 2 pohlednice, zhruba 23 KB CSS (brotli).",
  },
  DIAGRAM_VYKRES: {
    file: "technicky-vykres.svg",
    caption: "Technický list: architektura webu vedle architektury daní.",
    description:
      "Řez A–A, web: plynulý rozsah 320–1152 px, zlomy 40em, 48em a 64em, mřížka 1rlh (30–33 px), šířka řádku 56ch a škála základ × poměrⁿ (stupeň 0 = 20 px, stupeň 2 = 30 px, stupeň 5 = 54 px). Řez B–B, daně: pohlednice Člověk (mzda − X) × Y % bez účetnictví a 0 % z úspor, pohlednice Podnikání (tržby − náklady − mzdy) × Y %, žádná daňová pásma a dobrovolná volba místo jednoho mustru. Popisové pole výkresu: Řezy A–A typografie webu a B–B daně státu; 4 konstanty, 2 pohlednice, 1 jednotka 1rlh.",
  },
};

export const ALL_DIAGRAMS_BY_ID: Record<DiagramId, DiagramMeta> = {
  DIAGRAM_HRISTE_PROGRESE: HRISTE_PROGRESE_DIAGRAM,
  DIAGRAM_PROGRESE_POHLEDNICE: PROGRESE_POHLEDNICE_DIAGRAM,
  ...DANOVA_PASMA_DIAGRAMS,
  ...PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS,
  ...DANE_TYPOGRAFIE_DIAGRAMS,
};
