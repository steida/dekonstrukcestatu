import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CopyValue } from "@/components/CopyValue";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import {
  AUTHOR_PERSON_LD,
  buildBreadcrumbList,
  JsonLd,
  ORGANIZATION_LD,
} from "@/components/JsonLd";
import { getStaticPageMeta, SITE_URL } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { BANK_ACCOUNT } from "@/lib/payment";

const PAGE_META = getStaticPageMeta("/o-autorovi");

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

const SHORT_CAPTION_BIO =
  "Zakladatel a autor nezávislého think-tanku Dekonstrukce státu.";

const CONFERENCE_BIO =
  "Daniel Steigerwald je zakladatel a autor nezávislého think-tanku Dekonstrukce státu, zaměřeného na obnovu vlastnictví a zjednodušování státu. Vystudoval ekonomii a přes dvacet let působí jako programátor (mj. vyvíjí local-first platformu Evolu).";

const SPEAKING_TOPICS = [
  {
    code: "01",
    title: "Dekonstrukce státu a složitost veřejných financí",
    desc: "Proč jeden hlas za čtyři roky nemůže uřídit bilionový aparát a jak z něj ubírat vrstvu po vrstvě.",
  },
  {
    code: "02",
    title: "Daňová reforma na dvě pohlednice (Hall–Rabushka)",
    desc: "Jak nahradit pět set stran daňových zákonů dvěma parametry (X a Y %) a odhalit skutečnou cenovku státu.",
  },
  {
    code: "03",
    title: "Demonopolizace, zdravé peníze a motivace státu",
    desc: "Proč inflace a monopol moci pokřivují motivace politiků i občanů.",
  },
] as const;

const AUTHOR_TRIPTYCH = [
  {
    src: "/images/daniel-triptych-1.webp",
    alt: "Daniel Steigerwald v rozhovoru – úvod vysvětlování",
  },
  {
    src: "/images/daniel-triptych-2.webp",
    alt: "Daniel Steigerwald v rozhovoru – přesná pointa",
  },
  {
    src: "/images/daniel-triptych-3.webp",
    alt: "Daniel Steigerwald v rozhovoru – klidný závěr s úsměvem",
  },
] as const;

export default function OAutoroviPage() {
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              "@id": `${SITE_URL}/o-autorovi#profilepage`,
              url: `${SITE_URL}/o-autorovi`,
              name: PAGE_META.seoTitle ?? PAGE_META.title,
              description: PAGE_META.description,
              inLanguage: "cs-CZ",
              mainEntity: {
                "@id": `${SITE_URL}/o-autorovi#daniel-steigerwald`,
              },
            },
            AUTHOR_PERSON_LD,
            ORGANIZATION_LD,
            buildBreadcrumbList([
              { name: "Domů", path: "/" },
              { name: "O autorovi", path: "/o-autorovi" },
            ]),
          ],
        }}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">O autorovi · Press &amp; Speaker Kit</p>
        <h1 className="ds-h1">Daniel Steigerwald</h1>
        <p className="ds-lead ds-lead--muted">
          Zakladatel a autor nezávislého think&#8209;tanku Dekonstrukce státu.
        </p>

        <div className="ds-triptych">
          {AUTHOR_TRIPTYCH.map((panel) => (
            <div key={panel.src} className="ds-triptych__item">
              <Image
                src={panel.src}
                alt={panel.alt}
                width={1200}
                height={900}
                loading="eager"
                className="ds-triptych__img"
              />
            </div>
          ))}
        </div>
      </header>

      {/* Main narrative */}
      <section className="ds-narrow ds-narrow--left ds-narrative">
        <p className="ds-body ds-body--ink">
          <strong>Dekonstrukci státu</strong> jsem založil a píšu jako 100%
          nezávislý think&#8209;tank. Neberu žádné peníze od státu – žádné
          dotace, veřejné granty ani státní zakázky. Žiju z vlastní práce a
          dobrovolné podpory. Díky tomu si mohu dovolit pojmenovat zbytečnou
          složitost, nefunkční motivace a metodické chyby bez ohledu na to, z
          jakého politického tábora přicházejí.
        </p>
        <p className="ds-body ds-body--ink">
          Vystudoval jsem ekonomii a více než dvacet let pracuji jako
          programátor. Dnes vyvíjím local-first open-source platformu{" "}
          <ExternalLink href="https://www.evolu.dev/" className="ds-link">
            Evolu
          </ExternalLink>
          , kde uživatel svá data fyzicky vlastní bez závislosti na cloudu.
          Časem mi došlo, že moji práci v obou oborech spojuje jediná věc –{" "}
          <strong>obnova vlastnictví</strong>, tedy jak lidem vrátit to, co by
          mělo být jejich: <strong>peníze</strong> (Bitcoin),{" "}
          <strong>software a data</strong> (Evolu) a <strong>stát</strong>{" "}
          (Dekonstrukce státu). Ten dnes lidem nepatří, ačkoliv by podle Ústavy
          patřit měl.
        </p>
        <p className="ds-body ds-body--ink">
          Vývoj softwaru mě naučil dvě tvrdé lekce. První: největším nepřítelem
          každého systému je zbytečná složitost. Každý řádek navíc zvyšuje cenu
          údržby a plodí chyby, které se navzájem násobí. Přesně totéž se stalo
          daňovým zákonům, potažmo celému státu – jen bez přirozené zpětné
          vazby, která by rozbitý systém donutila ke zjednodušení. Druhá: je
          obrovský rozdíl mezi krásnou teorií nebo technologickým demem a
          řešením, které škáluje ve velkém.
        </p>
        <p className="ds-body ds-body--ink">
          Proto místo neškálovatelných utopií i dalších záplat na stovky stran
          hledám konkrétní, civilizované kroky: čím začít a jak složitost státu
          ubírat vrstvu po vrstvě – od{" "}
          <Link href="/danova-reforma" className="ds-link">
            daňové reformy na dvě pohlednice
          </Link>{" "}
          přes{" "}
          <Link href="/blog/zjednodusovaci-a-komplikatori" className="ds-link">
            forenzní pitvy komplikátorů
          </Link>{" "}
          až po postupnou dekonstrukci státních agend.
        </p>

        <aside aria-label="Zdroje, metodika a opravy" className="ds-callout">
          <p className="ds-eyebrow">Zdroje, metodika a opravy</p>
          <p className="ds-body">
            Analýzy a fact-checky vycházejí především z primárních PDF a dat
            Eurostatu / DG TAXUD, OECD a MF ČR; sekundární zdroje (např. Tax
            Foundation) jsou vždy výslovně uvedeny u konkrétního údaje.
            Kompletní zdrojové texty jsou veřejně na{" "}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu"
              className="ds-link ds-link--ink"
            >
              GitHubu
            </ExternalLink>
            . Najdete-li chybu nebo máte námitku, otevřete{" "}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu/issues"
              className="ds-link ds-link--ink"
            >
              GitHub Issue
            </ExternalLink>{" "}
            nebo napište na{" "}
            <a
              href="mailto:info@dekonstrukcestatu.cz"
              className="ds-link ds-link--mono"
            >
              info@<wbr />dekonstrukcestatu.cz
            </a>
            .
          </p>
        </aside>
      </section>

      {/* Press / Speaker Kit */}
      <section id="press-kit" className="ds-section ds-section--strong">
        <p className="ds-eyebrow">Press &amp; Speaker Kit</p>
        <h2 className="ds-h2">Pro novináře, podcasty a organizátory akcí</h2>
        <p className="ds-body">
          Ozvěte se mi na{" "}
          <a
            href="mailto:info@dekonstrukcestatu.cz"
            className="ds-link ds-link--mono"
          >
            info@<wbr />dekonstrukcestatu.cz
          </a>{" "}
          nebo na X (
          <ExternalLink href="https://x.com/steidacz" className="ds-link">
            @steidacz
          </ExternalLink>
          ). Přehled vybraných debat a přednášek najdete v sekci{" "}
          <Link href="/media" className="ds-link">
            Média
          </Link>
          .
        </p>

        {/* 3 focused speaking topics */}
        <div className="ds-subblock">
          <div className="ds-group-head">
            <h3 className="ds-eyebrow ds-eyebrow--ink-muted">
              3 hlavní okruhy pro debaty, podcasty a přednášky
            </h3>
          </div>
          <ol className="ds-stream ds-stream--no-top">
            {SPEAKING_TOPICS.map((topic) => (
              <li key={topic.code} className="ds-numbered-item">
                <span className="ds-numbered-item__num ds-bl">
                  {topic.code}
                </span>
                <div className="ds-numbered-item__body">
                  <h4 className="ds-h3">{topic.title}</h4>
                  <p className="ds-body">{topic.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Copyable bios */}
        <div className="ds-press-bios">
          <div className="ds-press-card">
            <p className="ds-eyebrow ds-eyebrow--muted">
              Jednořádkový titulek (TV / podcast)
            </p>
            <p className="ds-body ds-body--ink">
              <CopyValue text={SHORT_CAPTION_BIO} label="Jednořádkový titulek">
                {SHORT_CAPTION_BIO}
              </CopyValue>
            </p>
          </div>

          <div className="ds-press-card">
            <p className="ds-eyebrow ds-eyebrow--muted">
              Krátké bio na konferenci (~30 slov)
            </p>
            <p className="ds-body ds-body--ink">
              <CopyValue text={CONFERENCE_BIO} label="Krátké bio">
                {CONFERENCE_BIO}
              </CopyValue>
            </p>
          </div>
        </div>

        {/* Press photo download */}
        <div className="ds-press-photo">
          <div className="ds-press-photo__lead">
            <picture className="ds-press-photo__picture">
              <source
                srcSet="/images/daniel-steigerwald-180.webp"
                type="image/webp"
              />
              <img
                src="/images/daniel-steigerwald.jpg"
                alt="Portrétní fotografie Daniela Steigerwalda pro média"
                width={90}
                height={90}
                decoding="async"
                className="ds-press-photo__img"
              />
            </picture>
            <div>
              <span className="ds-eyebrow ds-eyebrow--muted">
                Portrétní fotografie (Press Kit)
              </span>
              <p className="ds-h4">
                Daniel Steigerwald – čtvercový portrét (1080 × 1080 px, JPG)
              </p>
              <p className="ds-small">
                Pro náhledy podcastů, programy konferencí a redakční použití.
              </p>
            </div>
          </div>
          <a
            href="/images/daniel-steigerwald-press.jpg"
            download="daniel-steigerwald.jpg"
            className="ds-btn"
          >
            Stáhnout JPG <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Direct contacts & links */}
        <div className="ds-contacts">
          <h3 className="ds-eyebrow ds-eyebrow--muted">
            Přímé kontakty a odkazy
          </h3>
          <ul className="ds-contacts__list">
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">E-mail: </span>
              <a
                href="mailto:info@dekonstrukcestatu.cz"
                className="ds-link ds-link--mono"
              >
                info@<wbr />dekonstrukcestatu.cz
              </a>
            </li>
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">X: </span>
              <span className="ds-nowrap--md">
                <ExternalLink
                  href="https://x.com/dekonstrukcecz"
                  className="ds-links-list__a"
                >
                  @dekonstrukcecz
                </ExternalLink>
                <span className="ds-contacts__label">
                  {" "}
                  (think&#8209;tank)
                </span>
              </span>
              <span className="ds-contacts__label"> · </span>
              <span className="ds-nowrap">
                <ExternalLink
                  href="https://x.com/steidacz"
                  className="ds-links-list__a"
                >
                  @steidacz
                </ExternalLink>
                <span className="ds-contacts__label">&#160;(autor)</span>
              </span>
            </li>
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">
                GitHub (Dekonstrukce státu):{" "}
              </span>
              <ExternalLink
                href="https://github.com/steida/dekonstrukcestatu"
                className="ds-links-list__a"
              >
                github.com/steida/dekonstrukcestatu
              </ExternalLink>
            </li>
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">Kniha (Startovač): </span>
              <ExternalLink
                href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                className="ds-links-list__a"
              >
                startovac.cz/projekty/kniha-dekonstrukce-statu
              </ExternalLink>
            </li>
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">Open-source projekt: </span>
              <ExternalLink
                href="https://www.evolu.dev/"
                className="ds-links-list__a"
              >
                evolu.dev
              </ExternalLink>
            </li>
            <li className="ds-body ds-body--ink">
              <span className="ds-contacts__label">Podpora výzkumu: </span>
              <Link href="/podpora" className="ds-links-list__a ds-mono">
                {BANK_ACCOUNT}&#160;<span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
