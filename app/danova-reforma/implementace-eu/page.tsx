import type { Metadata } from "next";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { TwoPostcards } from "@/components/TwoPostcards";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

const PAGE_URL = "/danova-reforma/implementace-eu";
const PAGE_TITLE =
  "Daňová reforma: Realistická implementace pro Česko v rámci EU";
const PAGE_DESC =
  "Jak převést dvě pohlednice (Hall–Rabushka) do praxe v EU: jednotná 15% DPH s hotovostním režimem, minima spotřebních daní, právní mantinely a pojistky.";

export const metadata: Metadata = buildPageMetadata({
  path: PAGE_URL,
  title: "Daňová reforma: Implementace pro Česko v EU",
  description: PAGE_DESC,
  type: "article",
  image: "/images/og-danova-reforma.png",
  imageAlt:
    "Daňová reforma podle Dekonstrukce státu — Pošlete finančáku pohlednici (Hall–Rabushka)",
  publishedTime: "2026-11-25T11:00:00+01:00",
  modifiedTime: "2026-11-26",
});

const ROADMAP_ITEMS = [
  {
    code: "01",
    title: "Jednotná „vykuchaná“ 15% DPH + hotovostní režim",
    body: (
      <>
        Minimum povolené směrnicí EU (jediná sazba bez snížených a nulových
        sazeb — zůstanou jen povinná unijní osvobození, zejména bez nároku na
        odpočet dle čl. 132, 135 a 136 a s nárokem na odpočet u vývozu, dodání
        do jiného členského státu a mezinárodní dopravy dle čl. 146, 138 a 148,
        dále např. osvobození dovozu a diplomatická osvobození dle čl. 143 a
        151; osvobození malých podniků podle čl. 284 zůstává se stropem až 85
        000 EUR) a zavedení v ČR dosud nevyužitého dobrovolného hotovostního
        režimu (čl. 66 písm. b) směrnice) s odkladem odpočtu podle čl. 167a do
        obratu 2 mil. EUR (~50 mil. Kč; od 1.&nbsp;1.&nbsp;2025 bez konzultace s
        Výborem pro DPH podle směrnice 2020/285; viz{" "}
        <Link href="/danova-reforma/doplneni#6" className="ds-link">
          Doplnění #6
        </Link>{" "}
        a{" "}
        <Link
          href="/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky"
          className="ds-link"
        >
          studii 05
        </Link>
        ).
      </>
    ),
  },
  {
    code: "02",
    title: "Spotřební daně na unijní minimum (a 0 % tam, kde to EU dovoluje)",
    body: (
      <>
        Stažení pohonných hmot, paliv a elektřiny mimo osvobozenou spotřebu
        domácností, tabáku, piva a lihovin na povinné unijní minimum; nulová
        sazba u vína (minimum EU 0 EUR/hl), u neharmonizovaných slazených nápojů
        a u elektřiny, zemního plynu, uhlí a pevných paliv pro domácnosti (čl.
        15 odst. 1 písm. h) směrnice 2003/96/ES; u malých nezávislých pivovarů
        dovoluje čl. 4 směrnice 92/83/EHS sazbu až o 50 % pod standardní národní
        sazbou i pod minimem); žádné nové „daně z hříchu“ (viz{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="ds-link"
        >
          studii 03
        </Link>
        ).
      </>
    ),
  },
  {
    code: "03",
    title: "Sloučení přímých daní a odvodů do dvou pohlednic",
    body: (
      <>
        Sloučení daní z příjmů (DPFO, DPPO) a sociálních i zdravotních odvodů do
        jednoho srozumitelného systému (<strong>X</strong> a{" "}
        <strong>Y %</strong>) při úplném zrušení majetkových daní. Návrh řeší
        tři klíčové právní mantinely: (1) soulad s rozsudkem SDEU{" "}
        <em>Banca Popolare di Cremona</em> (C-475/03) k čl. 401 směrnice o DPH;
        (2) sladění s nařízením (ES) č. 883/2004 a judikaturou SDEU (C-34/98,
        C-169/98, C-623/13 <em>de Ruyter</em>): osoby s formulářem A1 pojištěné
        v jiném členském státě nesmějí platit účelovou pojistnou složku dvakrát
        — zákon pro ně buď vyčlení sníženou sazbu <strong>Y</strong> bez
        pojistné části, nebo u neúčelové obecné daně <strong>Y</strong> vyřeší
        souběh zápočtem cizího povinného pojistného; (3) ústavní mantinel nálezu{" "}
        <strong>Pl. ÚS 8/07</strong> (a čl. 31 Listiny): sloučením pojistného do
        nezastropované sazby <strong>Y</strong> zaniká dnešní strop vyměřovacího
        základu — návrh proto musí buď zachovat zásluhovou vazbu důchodu na
        celkový příjem vykázaný na Pohlednici 1 (bez drastických redukčních
        hranic), nebo provést postupný přechod k rovnému základnímu důchodu s
        dlouhým přechodným obdobím pro dosavadní nároky. Součástí je i
        přenastavení obecního rozpočtového určení daní (RUD) po zrušení daně z
        nemovitostí (viz{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="ds-link"
        >
          studii 03
        </Link>
        ).
      </>
    ),
  },
  {
    code: "04",
    title: "Přechodová pravidla pro firmy, úvěry, finanční sektor a důchody",
    body: (
      <>
        Plynulý doběh starých odpisů a daňových ztrát, přechodové řešení
        stávajících úvěrů, zdanění úrokového rozpětí bank a finančního sektoru a
        přechodné období pro důchodové nároky získané podle dosavadního
        pojistného (viz{" "}
        <Link
          href="/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady"
          className="ds-link"
        >
          studii 01
        </Link>{" "}
        a{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="ds-link"
        >
          studii 03
        </Link>
        ).
      </>
    ),
  },
  {
    code: "05",
    title: "Soulad s evropským právem a mezinárodními smlouvami",
    body: (
      <>
        Smlouvy o zamezení dvojího zdanění (SZDZ), směrnice o mateřských a
        dceřiných společnostech (PSD), směrnice ATAD, globální minimální daň
        (Pilíř 2) a zápočet daně v USA (IRC § 901, tj. 26 U.S.C. § 901; viz{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="ds-link"
        >
          studii 03
        </Link>
        ).
      </>
    ),
  },
  {
    code: "06",
    title: "Obrana reformy proti politikům a lobbistům",
    body: (
      <>
        Poučení z toho, jak politici po roce 2004 rozložili rovnou daň na
        Slovensku a jak lobbistické koalice v USA opakovaně zablokovaly čistou
        Flat Tax (viz{" "}
        <Link
          href="/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie"
          className="ds-link"
        >
          studii 02
        </Link>
        ) — včetně ústavních pojistek a protijedů z dílny Dekonstrukce státu (
        <strong>asignační daně</strong> a{" "}
        <strong>financování politických stran přímo voliči</strong>).
      </>
    ),
  },
] as const;

export default function ImplementaceEuPage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: PAGE_URL,
          title: PAGE_TITLE,
          description: PAGE_DESC,
          datePublished: "2026-11-25T11:00:00+01:00",
          dateModified: "2026-11-26",
          image: "/images/og-danova-reforma.png",
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Daňová reforma", path: "/danova-reforma" },
            { name: "Implementace v EU", path: PAGE_URL },
          ],
        })}
      />

      <TaxSubNav active="implementace" />

      <article className="ds-narrow">
        <header className="ds-article-head">
          <div className="ds-meta">
            <span className="ds-meta__accent">
              Rozpracovaný návrh · Implementace v praxi
            </span>
            <span className="ds-meta__rest">
              <span>Daniel Steigerwald</span>
              <span aria-hidden="true">/</span>
              <time dateTime="2026-11-25">25.&nbsp;11.&nbsp;2026</time>
            </span>
          </div>
          <h1 className="ds-h1">{czechNbsp(PAGE_TITLE)}</h1>
        </header>

        <p className="ds-body ds-body--ink">
          Hlavní text{" "}
          <Link href="/danova-reforma" className="ds-link">
            Daňová reforma podle Dekonstrukce státu
          </Link>{" "}
          nechávám záměrně čistý — ukazuje první principy a návod, jak o daních
          přemýšlet bez nánosu politických kompromisů. Tady naopak rozpracovávám
          druhou, praktickou vrstvu: jak stejný princip převést do realistického
          návrhu pro dnešní Česko uvnitř pravidel Evropské unie, tak aby obstál
          před právníky, ministry financí i politiky a v rámci mezinárodních
          smluv. Unijní daňovou harmonizaci (povinnou DPH, spotřební daně, ATAD
          či Pilíř 2) přitom beru jen jako zvenčí vnucený právní mantinel,
          nikoli jako obhajobu DPH — cílem je vše povinné ořezat na nejnižší
          legální minimum.
        </p>

        <aside
          aria-label="Orientační sazba Y v EU-hybridu"
          className="ds-callout ds-callout--elevated"
        >
          <div className="ds-eyebrow">
            Orientační sazba Y % v EU-hybridu (vedle 15% DPH a spotřebních daní)
          </div>
          <p className="ds-body ds-body--ink">
            Při dnešních daňových a pojistných příjmech (~3 bil. Kč, hotovostně
            2 865 mld. Kč) vychází{" "}
            <strong className="ds-mono">Y ≈ 44–62 %</strong> podle výše
            nezdanitelného minima <strong>X = 0–250 tis. Kč</strong> (konkrétně{" "}
            <strong className="ds-mono">53,4 %</strong> při{" "}
            <strong>X = 150 tis. Kč</strong>, resp.{" "}
            <strong className="ds-mono">47–66 %</strong> na jednotné 3bilionové
            akruální bázi; detailní makropropočet viz{" "}
            <Link
              href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
              className="ds-link"
            >
              studii 03
            </Link>
            ). Dlouhodobě udržitelná sazba{" "}
            <strong className="ds-mono">20–27 %</strong> vyžaduje postupné
            zeštíhlení daňových a pojistných příjmů směrem k 1,5 bil. Kč (v
            dlouhodobém ustáleném stavu po doběhu dnešních důchodových závazků)
            — dvě pohlednice tuto skutečnou cenovku státu jen přestanou
            schovávat.
          </p>
        </aside>

        <TwoPostcards variant="detailed" />

        <section className="ds-section">
          <div className="ds-group-head">
            <h2 className="ds-eyebrow">
              6 konkrétních okruhů, které rozpracovávám
            </h2>
            <span className="ds-meta">01–06</span>
          </div>

          <ol className="ds-stream ds-stream--no-top">
            {ROADMAP_ITEMS.map((item) => (
              <li key={item.code} className="ds-numbered-item">
                <span className="ds-numbered-item__num ds-bl">{item.code}</span>
                <div className="ds-numbered-item__body">
                  <h3 className="ds-h3">{item.title}</h3>
                  <p className="ds-body">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Cross-navigation back to existing materials */}
        <nav
          aria-label="Hotové podklady k tomuto návrhu"
          className="ds-continuation no-print"
        >
          <p className="ds-eyebrow ds-eyebrow--muted">
            Hotové podklady k tomuto návrhu
          </p>
          <div className="ds-tile-grid ds-tile-grid--3">
            <Link href="/danova-reforma" className="ds-tile">
              <div className="ds-eyebrow">První principy</div>
              <div className="ds-tile__title ds-bl">
                <span aria-hidden="true">←</span> Daňová reforma (dvě
                pohlednice)
              </div>
            </Link>

            <Link href="/danova-reforma/doplneni" className="ds-tile">
              <div className="ds-eyebrow">Doplnění #1–#9</div>
              <div className="ds-tile__title ds-bl">
                Zpřesnění a odpovědi z diskuse <span aria-hidden="true">→</span>
              </div>
            </Link>

            <Link href="/danova-reforma/vyzkum" className="ds-tile">
              <div className="ds-eyebrow">Studie 01–05</div>
              <div className="ds-tile__title ds-bl">
                Výzkum Hall–Rabushka <span aria-hidden="true">→</span>
              </div>
            </Link>
          </div>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
