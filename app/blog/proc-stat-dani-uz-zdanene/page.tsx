import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { DiagramFigure } from "@/components/DiagramFigure";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { type DiagramSpec, splitArticleSegments } from "@/lib/diagrams";
import { PROC_STAT_DANI_UZ_ZDANENE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(
  PROC_STAT_DANI_UZ_ZDANENE_DOC,
);

type DiagramKey =
  | "DIAGRAM_CESTA_KORUNY"
  | "DIAGRAM_FIXNI_KOLAC"
  | "DIAGRAM_DAN_Z_INFLACE"
  | "DIAGRAM_CESTA_POHLEDNICE"
  | "DIAGRAM_FISKALNI_MLHA";

const DIAGRAMS: Record<DiagramKey, DiagramSpec> = {
  DIAGRAM_CESTA_KORUNY: {
    file: "cesta-koruny.svg",
    caption:
      "Jedna vydělaná koruna: jedna brána při útratě hned vs. překážková dráha při spoření a investování.",
    description:
      "Schéma rozvětvení jedné vydělané koruny po první mýtné bráně (−41 % u zaměstnance, −32,85 % u firmy a dividendy). Horní modrá větev (utratíš hned) projde jedinou bránou DPH (12 nebo 21 %) a končí jako spotřebovaná — nic jsi nenaspořil, takže nevznikla žádná investice. Dolní karmínová větev (odložíš, spoříš, buduješ) prochází dnešními bránami (úroky s reálným 45% zdaněním při inflaci, každoroční daň z bytu či domu, prodej akcií, kryptoaktiv či podílů bez splnění časového testu — strop dnes platí u kryptoaktiv, pro akcie a podíly ho navrhuje vrátit SD 2306), navrhovanými či diskutovanými bránami studie PAQ (obrazy, šperky a zlato, exit tax při odchodu ze země, dědická a darovací daň 23–40 %) — a na konci při útratě stejně zaplatí i DPH.",
  },
  DIAGRAM_FIXNI_KOLAC: {
    file: "fixni-kolac.svg",
    caption:
      "Omyl fixního koláče vs. odložená spotřeba: bez kynutí se jen přetahuješ o pořád stejný koláč.",
    description:
      "Srovnání dvou pohledů na bohatství. Vlevo svět fixního koláče: stejný průměr se dokola překrajuje — co jednomu přidáš, druhému vezmeš, zdanění úspor ubírá na investice a koláč neroste. Vpravo svět odložené spotřeby: z dnešního koláče se odloží část (těsto) na investice do strojů, softwaru a firem, koláč v čase vykyne za 5 a 15 let do výrazně většího průměru, takže i menší procentuální podíl většího koláče je ve výsledku větší kus než velký díl malého koláče.",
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
      "Zrcadlový protějšek prvního schématu v modelu Daně na dvě pohlednice (Hall–Rabushka). Jedna vydělaná koruna projde jedinou bránou u zdroje se stejnou sazbou Y % — buď na pohlednici Člověk (mzda nad nezdanitelným minimem X), nebo na pohlednici Podnikání (čistý zisk firmy se 100% okamžitým odpisem investic a 0% daní z dividendy). Horní větev (utratíš hned) má v čistém modelu u pokladny 0 % (uvnitř EU povinnou jednotnou 15% DPH) a končí jako spotřebovaná bez investice. Dolní větev (odložíš, spoříš, buduješ) má všech šest mýtných bran (úroky, vlastní byt, akcie a podíly, zlato a obrazy, exit tax, smrt) otevřených na 0 %, takže peníze zůstávají navždy tvoje a koláč může růst.",
  },
  DIAGRAM_FISKALNI_MLHA: {
    file: "fiskalni-mlha.svg",
    caption:
      "Fiskální mlha vs. rozsvícená cenovka: stejný rozpočet, ale konečně na jednom řádku.",
    description:
      "Srovnání dnešní fiskální mlhy (včetně návrhů PAQ) a čistého modelu Daní na dvě pohlednice. Vlevo dnešní stav a návrhy PAQ: na první pohled vidí člověk hlavní sazbu daně z příjmu 15 nebo 23 %, zatímco dalších osm dnešních vrstev (skryté odvody zaměstnavatele 33,8 %, sociální odvod zaměstnance 7,1 %, zdravotní odvod zaměstnance 4,5 %, DPH a spotřební daně, firemní daň a dividenda, daň z úroků ze spoření 15 %, každoroční daň z bytu a pozemku, inflace jako skrytá daň ze schodků a ČNB) i tři čárkované vrstvy navrhované či otevírané studií PAQ (stropy na akcie, zlato či obrazy; exit tax při opuštění republiky; daň ze smrti — dědictví 23–40 %) mizí v mlze a skutečná cenovka zůstává skrytá jako otazník. Vpravo čistý model: dvě pohlednice (Člověk a Podnikání) a dva viditelné knoflíky X (nezdanitelné minimum) a Y % (jednotná sazba na jednom řádku), přičemž úspory, vlastní bydlení, investice, odchod ze země ani dědictví se nedaní (0 %).",
  },
};

export default async function BlogProcStatDaniUzZdanenePage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
    PROC_STAT_DANI_UZ_ZDANENE_DOC.filePath,
    { linkifyXHandles: true },
  );
  const segments = splitArticleSegments(html, DIAGRAMS);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={PROC_STAT_DANI_UZ_ZDANENE_DOC}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PROC_STAT_DANI_UZ_ZDANENE_DOC.title,
            path: PROC_STAT_DANI_UZ_ZDANENE_DOC.url,
          },
        ]}
      />

      <article>
        <div className="ds-narrow">
          <ArticleHeader
            rubric="Blog · Esej"
            title={PROC_STAT_DANI_UZ_ZDANENE_DOC.title}
            date={PROC_STAT_DANI_UZ_ZDANENE_DOC.date}
            isoDate={PROC_STAT_DANI_UZ_ZDANENE_DOC.isoDate}
            readingMinutes={readingMinutes}
          />

          <TableOfContents items={toc} />
        </div>

        {segments.map((segment, index) => {
          if (segment.type === "diagram") {
            return (
              <DiagramFigure
                key={segment.key}
                id={segment.key}
                svg={segment.svg}
                description={segment.description}
                caption={segment.caption}
              />
            );
          }

          return (
            <div
              key={`prose-${index}`}
              className="ds-narrow ds-prose ds-prose--essay"
              dangerouslySetInnerHTML={{ __html: segment.html }}
            />
          );
        })}

        <div className="ds-narrow">
          <BottomNav
            prev={{ href: "/blog", label: "Zpět na blog" }}
            next={{ href: "/danova-reforma", label: "Daně na dvě pohlednice" }}
          />

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );
}
