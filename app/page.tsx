import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AUTHOR_PERSON_LD,
  JsonLd,
  ORGANIZATION_LD,
  WEBSITE_LD,
} from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/metadata";
import { czechNbsp } from "@/lib/czech-typography";
import { Cz } from "@/components/Cz";

export const metadata: Metadata = buildPageMetadata({
  path: "/",
  absoluteTitle:
    "Dekonstrukce státu — Nezávislý think-tank Daniela Steigerwalda",
  description:
    "Nezávislý český think-tank zaměřený na odstraňování složitosti státu, daňovou reformu na dvě pohlednice a forenzní pitvu složitých daňových návrhů.",
  image: "/images/og-default.png",
  imageAlt: "Dekonstrukce státu — Nezávislý think-tank Daniela Steigerwalda",
});

const TOP_MEDIA: {
  outlet: string;
  date: string;
  dateIso: string;
  title: string;
  titleLang?: string;
  href: string;
  note: string;
  extras: { label: string; href: string }[];
}[] = [
  {
    outlet: "DVTV",
    date: "23. 11. 2026",
    dateIso: "2026-11-23",
    title:
      "Ostrý duel o daních: 30 miliard lze vybrat na nemovitostech, říká Vilím. Dopadne to na chudé, oponuje Steigerwald",
    href: "https://www.dvtv.cz/videos/ostry-duel-o-danich-30-miliard-lze-vybrat-na-nemovitostech-rika-vilim-dopadne-to-na-chude-oponuje-steigerwald",
    note: "Debata s Petrem Vilímem (PAQ Research).",
    extras: [
      {
        label: "YouTube Short",
        href: "https://www.youtube.com/shorts/GMK17Se8nHQ",
      },
    ],
  },
  {
    outlet: "CryptoByte 2025",
    date: "zveřejněno 5. 6. 2025",
    dateIso: "2025-06-05",
    title: "Daniel Steigerwald – Dekonstrukce státu",
    href: "https://www.youtube.com/watch?v=3HoOah2oke0",
    note: "Přednáška o složitosti státu a o tom, jak jej postupně zjednodušovat.",
    extras: [],
  },
  {
    outlet: "Kryptoplebs #1",
    date: "10. 3. 2025",
    dateIso: "2025-03-10",
    title: "Stát nám nepatří a je třeba ho dekonstruovat",
    href: "https://www.youtube.com/watch?v=LgKVYDQW_OE",
    note: "Rozhovor s Janem Ebrem.",
    extras: [],
  },
  {
    outlet: "ChainCamp 2024",
    date: "zveřejněno 24. 10. 2024",
    dateIso: "2024-10-24",
    title: "Emigrace je možnost, ale není to řešení",
    href: "https://www.youtube.com/watch?v=gpHkdjt66J0",
    note: "Přednáška o tom, proč nestačí před složitým státem utéct.",
    extras: [],
  },
  {
    outlet: "BTC Prague 2024 Keynote (EN)",
    date: "zveřejněno 21. 6. 2024",
    dateIso: "2024-06-21",
    title: "Bitcoin: The End Game",
    titleLang: "en",
    href: "https://www.youtube.com/watch?v=PxHpruxr82Y",
    note: "Zdravé peníze a motivace státu.",
    extras: [],
  },
  {
    outlet: "Letní škola Občanského institutu",
    date: "zveřejněno 6. 2. 2022",
    dateIso: "2022-02-06",
    title: "Demonopolizace",
    href: "https://www.youtube.com/watch?v=uAfFLU-WvJo",
    note: "Přednáška o demonopolizaci státních agend.",
    extras: [],
  },
];

export default function HomePage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [ORGANIZATION_LD, AUTHOR_PERSON_LD, WEBSITE_LD],
        }}
      />

      {/* Editorial hero — 12-column typographic grid (8 cols copy + 3 cols portrait) */}
      <section className="ds-grid ds-hero">
        <div className="ds-hero__copy">
          <p className="ds-eyebrow">Nezávislý think&#8209;tank</p>
          <h1 className="ds-h1-hero">Dekonstrukce státu</h1>
          <p className="ds-lead">
            Máme problém. Ten problém je složitost státu. Stát se stal tak
            složitým, že je téměř nemožné jej řídit prostřednictvím volebního
            procesu. Jeden hlas nemůže rozhodnout o prakticky nekonečném
            množství otázek týkajících se státu.
          </p>
          <p className="ds-lead ds-lead--muted">
            Dekonstrukce státu je nezávislý think&#8209;tank pracující (nejen)
            na tomto problému.
          </p>
          <p className="ds-body ds-hero__byline">
            {/* Phones only; the same file as the big portrait, so one download */}
            <Link
              href="/o-autorovi"
              className="ds-hero__avatar-link"
              aria-hidden="true"
              tabIndex={-1}
            >
              <Image
                src="/images/daniel-steigerwald.jpg"
                alt=""
                width={256}
                height={256}
                loading="eager"
                className="ds-hero__avatar"
              />
            </Link>
            <span>
              Založil a píše{" "}
              <strong className="ds-body--ink">Daniel Steigerwald</strong>
              {" — "}
              <Link href="/o-autorovi" className="ds-link">
                O autorovi &amp; Press Kit&#160;
                <span aria-hidden="true">→</span>
              </Link>
            </span>
          </p>
        </div>

        <Link
          href="/o-autorovi"
          className="ds-hero__portrait-link"
          aria-label="Daniel Steigerwald — O autorovi a Press Kit"
        >
          <Image
            src="/images/daniel-steigerwald.jpg"
            alt="Daniel Steigerwald — zakladatel think-tanku Dekonstrukce státu"
            width={256}
            height={256}
            loading="eager"
            className="ds-hero__portrait"
          />
        </Link>
      </section>

      {/* Publikace — flagship pillars of Dekonstrukce státu */}
      <section id="publikace" className="ds-section">
        <div className="ds-section__head ds-section__head--ruled">
          <div>
            <h2 className="ds-h2">Publikace</h2>
            <p className="ds-body">
              Hlavní programové a výzkumné texty Dekonstrukce státu.
            </p>
          </div>
          <Link href="/publikace" className="ds-action-link ds-bl">
            Všechny publikace <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="ds-stack-1">
          {/* Flagship 1: Daňová reforma — side-by-side 6+6 grid columns on desktop */}
          <article className="ds-card ds-card--flagship">
            <div className="ds-card__body">
              <div>
                <div className="ds-meta">
                  <span className="ds-meta__accent">Publikace</span>
                  <span aria-hidden="true">/</span>
                  <time dateTime="2026-11-24">24.&nbsp;11.&nbsp;2026</time>
                </div>
                <h3 className="ds-h2">
                  <Link href="/danova-reforma" className="ds-title-link">
                    Daňová reforma podle Dekonstrukce státu
                  </Link>
                </h3>
                <p className="ds-body">
                  Dvě pohlednice, dva parametry (<strong>X</strong> a{" "}
                  <strong>Y %</strong>). Jak by vypadal nejméně škodlivý daňový
                  systém odolný vůči bipolární poruše státu — od modelu Halla a
                  Rabushky až po ankap okénko.
                </p>
              </div>

              <div className="ds-card__actions">
                <Link
                  href="/danova-reforma"
                  className="ds-card__action-primary ds-bl"
                >
                  Číst publikaci <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/danova-reforma/doplneni"
                  className="ds-card__action-secondary ds-bl"
                >
                  Doplnění #1–#9
                </Link>
                <Link
                  href="/danova-reforma/vyzkum"
                  className="ds-card__action-secondary ds-bl"
                >
                  Studie (01–05)
                </Link>
                <Link
                  href="/danova-reforma/implementace-eu"
                  className="ds-card__action-secondary ds-bl"
                >
                  Implementace v EU
                </Link>
              </div>
            </div>

            <Link
              href="/danova-reforma"
              className="ds-banner-link"
              aria-label="Otevřít publikaci Daňová reforma podle Dekonstrukce státu"
            >
              <Image
                src="/images/danova-reforma-header.webp"
                alt="Daňová reforma podle Dekonstrukce státu — Pošlete finančáku pohlednici"
                width={1600}
                height={640}
                loading="eager"
                className="ds-banner-img"
              />
            </Link>
          </article>

          {/* Flagship 2: Manifest (understated draft status) */}
          <article className="ds-card ds-card--row">
            <div className="ds-card--row__copy">
              <div className="ds-meta">
                <span className="ds-meta__muted">Základní program</span>
                <span aria-hidden="true">/</span>
                <span>Pracovní návrh</span>
              </div>
              <h3 className="ds-h2">
                <Link href="/manifest" className="ds-title-link">
                  Manifest dekonstrukce státu
                </Link>
              </h3>
              <p className="ds-body">
                Proč se stát nedá řídit jedním volebním hlasem, komu stát
                doopravdy patří a jak jeho agendy postupně vrátit občanům.
              </p>
            </div>
            <Link href="/manifest" className="ds-card__action-primary ds-bl">
              Číst manifest <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      {/* Blog — editorial stream for essays, audits & commentaries */}
      <section id="blog" className="ds-section ds-section--ruled">
        <div className="ds-section__head">
          <div>
            <h2 className="ds-h2">Blog</h2>
            <p className="ds-body">
              Eseje, forenzní pitvy cizích studií a komentáře k aktuálním
              návrhům.
            </p>
          </div>
          <div className="ds-section__head-actions">
            <Link href="/blog" className="ds-action-link ds-bl">
              Vše na blogu <span aria-hidden="true">→</span>
            </Link>
            <a
              href="/rss.xml"
              className="ds-action-link ds-action-link--muted ds-bl"
            >
              RSS
            </a>
          </div>
        </div>

        <ul className="ds-stream">
          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-29">29.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Esej</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/proc-stat-dani-uz-zdanene"
                className="ds-title-link"
              >
                Proč stát daní už zdaněné?
              </Link>
            </h3>
            <p className="ds-body">
              Od výplaty, šperků a zlata až po opuštění republiky a smrt. Proč
              vzniká fiskální mlha a proč Dekonstrukce státu neříká, kolik
              danit, jen jak systém zjednodušit.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/proc-stat-dani-uz-zdanene"
                className="ds-card__action-primary ds-bl"
              >
                Číst esej <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/danova-reforma"
                className="ds-card__action-secondary ds-bl"
              >
                Daně na dvě pohlednice
              </Link>
              <Link
                href="/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku"
                className="ds-card__action-secondary ds-bl"
              >
                Zdanění majetku (audit 04)
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-28">28.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Design &amp; stát</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/dane-typografie-a-maly-princ"
                className="ds-title-link"
              >
                Jak spolu souvisí daně, typografie a Malý princ?
              </Link>
            </h3>
            <p className="ds-body">
              Jak čtyři konstanty v CSS, celočíselná typografická mřížka a
              typografické em breakpointy ukazují totéž co Daně na dvě
              pohlednice: proč jednoduchost a přirozené hranice porážejí
              složitost i direktivní přepisování reality — včetně interaktivní
              mřížky a kódu pod kapotou.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/dane-typografie-a-maly-princ"
                className="ds-card__action-primary ds-bl"
              >
                Číst esej <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/danova-reforma"
                className="ds-card__action-secondary ds-bl"
              >
                Daně na dvě pohlednice
              </Link>
              <Link
                href="/blog/dane-typografie-a-maly-princ#pod-kapotou-pro-webdesignery"
                className="ds-card__action-secondary ds-bl"
              >
                Pod kapotou (CSS)
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-26">26.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Fact-check</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/fact-check-svarcsystem"
                className="ds-title-link"
              >
                Kolik andělů se vejde na špičku jehly: Fact-check studie PAQ
                Research o švarcsystému
              </Link>
            </h3>
            <p className="ds-body">
              Celý zákoník práce může klidně zůstat — jen ať je dobrovolný.
              Ověření zářijové studie PAQ Research o švarcsystému proti
              sněmovnímu tisku ST 300/0, Eurostatu, rozsudku NSS i datům OECD:
              fantom „určené pracovní doby“, 10násobná chyba u HDP a klec přes
              41% daňového klínu s nejrigidnějším zákoníkem práce v OECD.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/fact-check-svarcsystem"
                className="ds-card__action-primary ds-bl"
              >
                Číst fact-check <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/danova-reforma"
                className="ds-card__action-secondary ds-bl"
              >
                Daňová reforma
              </Link>
              <Link
                href="/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace"
                className="ds-card__action-secondary ds-bl"
              >
                Zdanění práce (audit 02)
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-25">25.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Srovnání</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/dekonstrukce-statu-vs-chytrejsi-dane"
                className="ds-title-link"
              >
                Dekonstrukce státu vs. Chytřejší daně: srovnání za tři minuty
              </Link>
            </h3>
            <p className="ds-body">
              Férové tříminutové srovnání dvou pohlednic a 224 stran Chytřejších
              daní (PAQ Research, CVF a IDEA): tabulka v 8 oblastech, shody i
              zásadní rozdíly.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/dekonstrukce-statu-vs-chytrejsi-dane"
                className="ds-card__action-primary ds-bl"
              >
                Číst srovnání <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/danova-reforma"
                className="ds-card__action-secondary ds-bl"
              >
                Daňová reforma
              </Link>
              <Link
                href="/blog/zjednodusovaci-a-komplikatori"
                className="ds-card__action-secondary ds-bl"
              >
                Pitva Chytřejších daní
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-25">25.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Fact-check</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/danime-praci-ale-majetek-temer-vubec"
                className="ds-title-link"
              >
                „Daníme práci, ale majetek téměř vůbec?“ (fact-check iROZHLASu)
              </Link>
            </h3>
            <p className="ds-body">
              48 záznamů Daniela Prokopa v Českém rozhlase za 12 měsíců,
              pravidelný týdenní pořad bez oponenta a fact-check titulku a 9
              klíčových výroků z rozhovoru na iROZHLASu.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/danime-praci-ale-majetek-temer-vubec"
                className="ds-card__action-primary ds-bl"
              >
                Číst fact-check <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/blog/fact-check-danovy-raj-evropy"
                className="ds-card__action-secondary ds-bl"
              >
                Podkladový fact-check
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-25">25.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Esej &amp; audit</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/zjednodusovaci-a-komplikatori"
                className="ds-title-link"
              >
                Zjednodušovači, komplikátoři a 224 stran Chytřejších daní
              </Link>
            </h3>
            <p className="ds-body">
              Proč studie PAQ Research, CVF a IDEA místo přestavby starého
              daňového systému od základů lepí přes třicet nových záplat, kde se
              kapitoly perou samy se sebou — a v čem mají autoři pravdu.
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/zjednodusovaci-a-komplikatori"
                className="ds-card__action-primary ds-bl"
              >
                Číst esej <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/blog/zjednodusovaci-a-komplikatori/audit"
                className="ds-card__action-secondary ds-bl"
              >
                Forenzní audit (00–06)
              </Link>
              <Link
                href="/blog/zjednodusovaci-a-komplikatori/audit#katalog-12-chyb"
                className="ds-card__action-secondary ds-bl"
              >
                Katalog 12 ověřených chyb
              </Link>
            </div>
          </li>

          <li className="ds-stream__item">
            <div className="ds-meta">
              <time dateTime="2026-11-25">25.&nbsp;11.&nbsp;2026</time>
              <span aria-hidden="true">/</span>
              <span className="ds-meta__accent">Fact-check</span>
            </div>
            <h3 className="ds-h3">
              <Link
                href="/blog/fact-check-danovy-raj-evropy"
                className="ds-title-link"
              >
                Fact-check studie PAQ Research „Daňový ráj Evropy“ (11/2026)
              </Link>
            </h3>
            <p className="ds-body">
              Ověření listopadové studie PAQ Research podle primárních dat
              Evropské komise, OECD a citovaných akademických studií: po
              započtení firemní daně (DPPO) k ukazateli PAQ (bez OSVČ) leží
              Česko i v přezdaněné EU přesně na mediánu (5,62 % HDP) a i bez
              dočasné daně z neočekávaných zisků (~5,17 %) vybírá víc než
              všichni sousedé (v celkovém ukazateli EK vč. OSVČ je ČR 17. z 27).
            </p>
            <div className="ds-stream__links">
              <Link
                href="/blog/fact-check-danovy-raj-evropy"
                className="ds-card__action-primary ds-bl"
              >
                Číst fact-check <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        </ul>
      </section>

      {/* Rozhovory a přednášky — Curated TOP 6 */}
      <section className="ds-section ds-section--ruled">
        <div className="ds-section__head">
          <h2 className="ds-h2">Rozhovory a přednášky</h2>
          <Link href="/media" className="ds-action-link ds-bl">
            Všechna vystoupení <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="ds-stream">
          {TOP_MEDIA.map((item) => (
            <li key={item.href} className="ds-stream__item">
              <div className="ds-meta">
                <span className="ds-meta__accent">{item.outlet}</span>
                <span aria-hidden="true">/</span>
                <time dateTime={item.dateIso}>{czechNbsp(item.date)}</time>
              </div>
              <h3 className="ds-h3">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-title-link"
                >
                  <span lang={item.titleLang}>{item.title}</span>&#160;
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
              </h3>
              <p className="ds-body">
                {item.note}
                {item.extras.length > 0 && (
                  <>
                    {" "}
                    {item.extras.map((extra, idx) => (
                      <span key={extra.href}>
                        {idx > 0 && " · "}
                        <a
                          href={extra.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ds-link"
                        >
                          {extra.label}&#160;<span aria-hidden="true">↗</span>
                          <span className="sr-only">
                            {" "}
                            (otevře se v novém okně)
                          </span>
                        </a>
                      </span>
                    ))}
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Kniha & odkazy — 12-column grid split (7 + 5 cols) */}
      <section className="ds-section ds-section--ruled">
        <div className="ds-grid">
          <div className="ds-book-col">
            <div className="ds-book-copy">
              <p className="ds-eyebrow">Kniha</p>
              <h2 className="ds-h2">Kniha Dekonstrukce státu</h2>
              <p className="ds-body">
                Rozpracovaný knižní projekt o složitosti státu a možnostech jeho
                postupné dekonstrukce — jednotlivé kapitoly a výzkumné podklady
                průběžně vycházejí otevřeně přímo tady na webu.
              </p>
              <p className="ds-body">
                <a
                  href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link"
                >
                  startovac.cz/projekty/kniha-dekonstrukce-statu&#160;
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
              </p>
            </div>
            <a
              href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kniha Dekonstrukce státu na Startovači (otevře se v novém okně)"
              className="ds-book-cover-link"
            >
              <Image
                src="/kniha.webp"
                alt="Obálka knihy Dekonstrukce státu — Daniel Steigerwald"
                width={400}
                height={400}
                className="ds-book-cover"
              />
            </a>
          </div>

          <div className="ds-links-col">
            <p className="ds-eyebrow ds-eyebrow--muted">Odkazy</p>
            <h2 className="ds-h2">Sledovat a číst zdroje</h2>
            <ul className="ds-links-list">
              <li className="ds-links-list__item ds-bl">
                <a
                  href="https://x.com/steidacz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-links-list__a"
                >
                  x.com/steidacz&#160;<span aria-hidden="true">↗</span>
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
                <span className="ds-links-list__note">
                  —&#160;komentáře a diskuse
                </span>
              </li>
              <li className="ds-links-list__item ds-bl">
                <a
                  href="https://github.com/steida/dekonstrukcestatu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-links-list__a"
                >
                  github.com/steida/dekonstrukcestatu&#160;
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
                <span className="ds-links-list__note">
                  —&#160;otevřené zdrojové texty
                </span>
              </li>
              <li className="ds-links-list__item ds-bl">
                <a href="/rss.xml" className="ds-links-list__a">
                  RSS kanál
                </a>
                <span className="ds-links-list__note">
                  —&#160;odběr nových textů
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Podpora — compact CTA linking to dedicated /podpora page */}
      <section id="podpora" className="ds-section ds-section--strong">
        <div className="ds-cta-box">
          <div className="ds-cta-box__copy">
            <p className="ds-eyebrow">Dobrovolná podpora</p>
            <h2 className="ds-h2">Podpořte nezávislý výzkum</h2>
            <p className="ds-body">
              Dekonstrukce státu funguje bez jakýchkoli peněz od státu (dotací,
              veřejných grantů i&nbsp;zakázek). Pokud vám texty a analýzy dávají
              smysl, můžete mou práci podpořit dobrovolným příspěvkem.
            </p>
          </div>
          <Link href="/podpora" className="ds-btn">
            Podpořit mou práci <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
