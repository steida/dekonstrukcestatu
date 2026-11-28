import type { Metadata } from "next";
import Link from "next/link";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { buildPageMetadata } from "@/lib/metadata";

const PAGE_URL = "/danova-reforma/implementace-eu";
const PAGE_TITLE = "Daňová reforma: Realistická implementace pro Česko v rámci EU";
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
        151; osvobození malých podniků podle čl. 284 zůstává se stropem až
        85 000 EUR) a zavedení v ČR dosud nevyužitého dobrovolného hotovostního
        režimu (čl. 66 písm. b) směrnice) s odkladem odpočtu podle čl. 167a do
        obratu 2 mil. EUR (~50 mil. Kč; od 1. 1. 2025 bez konzultace s Výborem
        pro DPH podle směrnice 2020/285; viz{" "}
        <Link
          href="/danova-reforma/doplneni#6"
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
        >
          Doplnění #6
        </Link>{" "}
        a{" "}
        <Link
          href="/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky"
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
        a u elektřiny, zemního plynu, uhlí a pevných paliv pro domácnosti
        (čl. 15 odst. 1 písm. h) směrnice 2003/96/ES; u malých nezávislých
        pivovarů dovoluje čl. 4 směrnice 92/83/EHS sazbu až o 50 % pod
        standardní národní sazbou i pod minimem); žádné nové „daně z hříchu“
        (viz{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
        >
          studii 01
        </Link>{" "}
        a{" "}
        <Link
          href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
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
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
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

      <article className="mx-auto max-w-[54rem]">
        <header className="mb-8 border-b-2 border-[var(--ink)] pb-6">
          <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[0.8125rem] leading-5 tracking-wider text-[var(--ink-muted)] uppercase tabular-nums">
            <span className="font-semibold text-[var(--accent)]">
              Rozpracovaný návrh · Implementace v praxi
            </span>
            <span aria-hidden="true">/</span>
            <span>Daniel Steigerwald</span>
            <span aria-hidden="true">/</span>
            <time dateTime="2026-11-25">25. 11. 2026</time>
          </div>
          <h1 className="text-[2rem] leading-10 font-bold tracking-tight text-[var(--ink)] sm:text-[2.5rem] sm:leading-12">
            {PAGE_TITLE}
          </h1>
        </header>

        <p className="text-base leading-7 text-[var(--ink)] sm:text-lg sm:leading-8">
          Hlavní text{" "}
          <Link
            href="/danova-reforma"
            className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-3 hover:decoration-[var(--accent)]"
          >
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
          className="mt-6 rounded-[var(--radius)] border border-[var(--border)] border-l-4 border-l-[var(--accent)] bg-[var(--surface-elevated)] px-5 py-4 text-base leading-6 text-[var(--ink-muted)]"
        >
          <p className="font-mono text-[0.8125rem] leading-5 font-semibold tracking-wider text-[var(--accent)] uppercase">
            Orientační sazba Y % v EU-hybridu (vedle 15% DPH a spotřebních daní)
          </p>
          <p className="mt-2 text-[var(--ink)]">
            Při dnešních daňových a pojistných příjmech (~3 bil. Kč, hotovostně
            2 865 mld. Kč) vychází{" "}
            <strong className="tabular-nums">Y ≈ 44–62 %</strong> podle výše
            nezdanitelného minima <strong>X = 0–250 tis. Kč</strong> (konkrétně{" "}
            <strong className="tabular-nums">53,4 %</strong> při{" "}
            <strong>X = 150 tis. Kč</strong>, resp.{" "}
            <strong className="tabular-nums">47–66 %</strong> na jednotné
            3bilionové akruální bázi; detailní makropropočet viz{" "}
            <Link
              href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla"
              className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
            >
              studii 03
            </Link>
            ). Dlouhodobě udržitelná sazba{" "}
            <strong className="tabular-nums">20–27 %</strong> vyžaduje postupné
            zeštíhlení daňových a pojistných příjmů směrem k 1,5 bil. Kč (v
            dlouhodobém ustáleném stavu po doběhu dnešních důchodových závazků) —
            dvě pohlednice tuto skutečnou cenovku státu jen přestanou schovávat.
          </p>
        </aside>

        <section className="mt-10">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[var(--border-strong)] pb-2">
            <h2 className="font-mono text-[0.8125rem] leading-5 font-semibold tracking-wider text-[var(--accent)] uppercase">
              6 konkrétních okruhů, které rozpracovávám
            </h2>
            <span className="shrink-0 whitespace-nowrap font-mono text-[0.8125rem] leading-5 text-[var(--ink-faint)] tabular-nums">
              01–06
            </span>
          </div>

          <ol className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
            {ROADMAP_ITEMS.map((item) => (
              <li
                key={item.code}
                className="flex flex-col gap-1.5 py-5 sm:flex-row sm:items-baseline sm:gap-5"
              >
                <span className="w-8 shrink-0 font-mono text-base leading-6 font-bold text-[var(--accent)] tabular-nums">
                  {item.code}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg leading-7 font-bold tracking-tight text-[var(--ink)] sm:text-xl sm:leading-7">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-6 text-[var(--ink-muted)]">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Cross-navigation back to existing materials */}
        <nav
          aria-label="Hotové podklady k tomuto návrhu"
          className="no-print mt-12"
        >
          <p className="mb-4 font-mono text-[0.8125rem] leading-5 font-semibold tracking-wider text-[var(--ink-faint)] uppercase">
            Hotové podklady k tomuto návrhu
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              href="/danova-reforma"
              className="group rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-elevated)] p-4 transition-colors hover:border-[var(--accent)]"
            >
              <div className="font-mono text-[0.8125rem] leading-5 text-[var(--accent)] uppercase">
                První principy
              </div>
              <div className="mt-1 text-base leading-6 font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                <span aria-hidden="true">←</span> Daňová reforma (dvě
                pohlednice)
              </div>
            </Link>

            <Link
              href="/danova-reforma/doplneni"
              className="group rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-elevated)] p-4 transition-colors hover:border-[var(--accent)]"
            >
              <div className="font-mono text-[0.8125rem] leading-5 text-[var(--accent)] uppercase">
                Doplnění #1–#9
              </div>
              <div className="mt-1 text-base leading-6 font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                Zpřesnění a odpovědi z diskuse{" "}
                <span aria-hidden="true">→</span>
              </div>
            </Link>

            <Link
              href="/danova-reforma/vyzkum"
              className="group rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-elevated)] p-4 transition-colors hover:border-[var(--accent)]"
            >
              <div className="font-mono text-[0.8125rem] leading-5 text-[var(--accent)] uppercase">
                Studie 01–05
              </div>
              <div className="mt-1 text-base leading-6 font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                Výzkum Hall–Rabushka <span aria-hidden="true">→</span>
              </div>
            </Link>
          </div>
        </nav>

        <ArticleFooterCta />
      </article>
    </div>
  );
}
