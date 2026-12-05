export interface DiagramMeta {
  caption: string;
  description: string;
  anchorId?: string;
}

export interface DiagramSpec extends DiagramMeta {
  file: string;
}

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
      "Schéma rozvětvení jedné vydělané koruny po první mýtné bráně (−41 % u zaměstnance, −32,85 % u firmy a dividendy). Horní modrá větev (utratíš hned) projde jedinou bránou DPH (12 nebo 21 %) a končí jako spotřebovaná – nic jsi nenaspořil, takže nevznikla žádná investice. Dolní karmínová větev (odložíš, spoříš, buduješ) prochází dnešními bránami (úroky s reálným 45% zdaněním při inflaci, každoroční daň z bytu či domu, prodej akcií, kryptoaktiv či podílů bez splnění časového testu – strop dnes platí u kryptoaktiv, pro akcie a podíly ho navrhuje vrátit SD 2306), navrhovanými či diskutovanými bránami studie PAQ (obrazy, šperky a zlato, exit tax při odchodu ze země, dědická a darovací daň 23–40 %) – a na konci při útratě stejně zaplatí i DPH.",
  },
  DIAGRAM_FIXNI_KOLAC: {
    file: "fixni-kolac.svg",
    caption:
      "Omyl fixního koláče vs. odložená spotřeba: bez kynutí se jen přetahuješ o pořád stejný koláč.",
    description:
      "Srovnání dvou pohledů na bohatství. Vlevo svět fixního koláče: stejný průměr se dokola překrajuje – co jednomu přidáš, druhému vezmeš, zdanění úspor ubírá na investice a koláč neroste. Vpravo svět odložené spotřeby: z dnešního koláče se odloží část (těsto) na investice do strojů, softwaru a firem, koláč v čase vykyne za 5 a 15 let do výrazně většího průměru, takže i menší procentuální podíl většího koláče je ve výsledku větší kus než velký díl malého koláče.",
  },
  DIAGRAM_DAN_Z_INFLACE: {
    file: "dan-z-inflace.svg",
    caption:
      "Inflace jako tichý spolupachatel: při 3% úroku a 2% inflaci dělá 15% daň ve skutečnosti 45 % z reálného výnosu.",
    description:
      "Tříkrokové schéma zdanění inflace na příkladu ze studie Chytřejší daně (str. 154). Krok 1: nominální úrok 3 % tvoří 2 % čisté inflace a pouze 1 % reálného výnosu. Krok 2: stát vybere 15% srážkovou daň z celých 3 %, tedy 0,15 procentního bodu z reálného výnosu a 0,30 procentního bodu z inflace, celkem 0,45 procentního bodu. Krok 3: v přiblížení na skutečný jednoprocentní reálný výnos bere stát 45 % (trojnásobek papírové sazby) a střadateli zbude 55 % (+0,55 % reálně); při 3% inflaci a nulovém reálném výnosu končí člověk po zdanění v reálné ztrátě −0,45 %.",
  },
  DIAGRAM_CESTA_POHLEDNICE: {
    file: "cesta-koruny-pohlednice.svg",
    caption:
      "Stejná koruna v Daních na dvě pohlednice: jediná brána u zdroje (Y %) a pak už nulová daň na úspory, investice, majetek i dědictví.",
    description:
      "Zrcadlový protějšek prvního schématu v modelu Daně na dvě pohlednice (Hall–Rabushka). Jedna vydělaná koruna projde jedinou bránou u zdroje se stejnou sazbou Y % – buď na pohlednici Člověk (mzda nad nezdanitelným minimem X), nebo na pohlednici Podnikání (čistý zisk firmy se 100% okamžitým odpisem investic a 0% daní z dividendy). Horní větev (utratíš hned) má v čistém modelu u pokladny 0 % (uvnitř EU povinnou jednotnou 15% DPH) a končí jako spotřebovaná bez investice. Dolní větev (odložíš, spoříš, buduješ) má všech šest mýtných bran (úroky, vlastní byt, akcie a podíly, zlato a obrazy, exit tax, smrt) otevřených na 0 %, takže peníze zůstávají navždy tvoje a koláč může růst.",
  },
  DIAGRAM_FISKALNI_MLHA: {
    file: "fiskalni-mlha.svg",
    caption:
      "Fiskální mlha vs. rozsvícená cenovka: stejný rozpočet, ale konečně na jednom řádku.",
    description:
      "Srovnání dnešní fiskální mlhy (včetně návrhů PAQ) a čistého modelu Daní na dvě pohlednice. Vlevo dnešní stav a návrhy PAQ: na první pohled vidí člověk hlavní sazbu daně z příjmu 15 nebo 23 %, zatímco dalších sedm dnešních vrstev (skryté odvody zaměstnavatele 33,8 %, odvody zaměstnance 11,6 %, DPH a spotřební daně, firemní daň a dividenda, daň z úroků ze spoření 15 %, každoroční daň z bytu a pozemku, inflace jako skrytá daň ze schodků a ČNB) i tři čárkované vrstvy navrhované či otevírané studií PAQ (stropy na akcie, zlato či obrazy; exit tax při opuštění republiky; daň z dědictví a darů 23–40 %) mizí v mlze a skutečná cenovka zůstává skrytá jako otazník. Vpravo čistý model: dvě pohlednice (Člověk a Podnikání) a dva viditelné knoflíky X (nezdanitelné minimum) a Y % (jednotná sazba na jednom řádku), přičemž úspory, vlastní bydlení, investice, odchod ze země ani dědictví se nedaní (0 %).",
  },
};

export type DaneTypografieDiagramKey =
  "DIAGRAM_REDUKCE" | "DIAGRAM_SCHODY" | "DIAGRAM_VYKRES";

export const DANE_TYPOGRAFIE_DIAGRAMS: Record<
  DaneTypografieDiagramKey,
  DiagramSpec
> = {
  DIAGRAM_REDUKCE: {
    file: "redukce-chaosu.svg",
    caption: "Redukce na kostru: dvě pohlednice a čtyři konstanty.",
    description:
      "Vlevo přidávání: 224 stran výjimek, slev a stropů, 224 KB ručního CSS, zlomy 640, 768 a 1024 px, pásma 1,5 a 2 mil. Kč a záplaty jako odpisy a paušály, vrstva na vrstvě. Vpravo kostra: pohlednice Člověk (příjem − X, sazba Y %) a pohlednice Podnikání (tržby − náklady, sazba Y %), čtyři konstanty (základní písmo 18–20 px a poměr škály 1,15–1,22 mezi šířkou 320 a 1152 px) a jedna jednotka 1rlh (30–33 px).",
  },
  DIAGRAM_SCHODY: {
    file: "schody-vs-krivka.svg",
    caption: "Schody arbitrárních prahů oproti jediné plynulé funkci.",
    description:
      "Vlevo schody složitosti: zlomy 640, 768 a 1024 px a daňové prahy 1,5 a 2 mil. Kč, kde každý skok znamená tření; 224 stran, 224 KB, pásma, stropy a výjimky. Vpravo jedna plynulá křivka základ × poměrⁿ od 320 do 1152 px bez jediného skoku a Daně na dvě pohlednice s minimem X a sazbou Y %; čtyři konstanty, čistý řád, zhruba 9 KB brotli.",
  },
  DIAGRAM_VYKRES: {
    file: "technicky-vykres.svg",
    caption: "Technický list: architektura webu vedle architektury daní.",
    description:
      "Řez A–A, web: plynulý rozsah 320–1152 px, zlomy 40em, 48em a 64em, mřížka 1rlh (30–33 px), šířka řádku 56ch a škála základ × poměrⁿ (stupeň 0 = 20 px, stupeň 2 = 30 px, stupeň 5 = 54 px). Řez B–B, daně: pohlednice Člověk (mzda − X) × Y % bez účetnictví, pohlednice Podnikání (tržby − náklady − mzdy) × Y %, žádná daňová pásma a dobrovolná volba místo jednoho mustru. Měřítko: 2 parametry, 4 konstanty, 1 jednotka.",
  },
};

function mergeDiagramSpecs(
  ...groups: Record<string, DiagramMeta>[]
): Record<string, DiagramMeta> {
  const merged: Record<string, DiagramMeta> = {};
  for (const group of groups) {
    for (const [key, spec] of Object.entries(group)) {
      if (key in merged) {
        throw new Error(`Duplicate diagram spec key: "${key}"`);
      }
      merged[key] = spec;
    }
  }
  return merged;
}

export const ALL_DIAGRAMS_BY_ID: Record<string, DiagramMeta> =
  mergeDiagramSpecs(
    PROC_STAT_DANI_UZ_ZDANENE_DIAGRAMS,
    DANE_TYPOGRAFIE_DIAGRAMS,
  );
