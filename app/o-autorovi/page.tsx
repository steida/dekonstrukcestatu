import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Image from "next/image";
import { CopyValue } from "@/components/CopyValue";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import {
  AUTHOR_PERSON_LD,
  buildBreadcrumbList,
  JsonLd,
  ORGANIZATION_LD,
} from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { getStaticPageMeta, SITE_URL } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { BANK_ACCOUNT_NUMBER, BANK_CODE } from "@/lib/payment";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { list } from "@/styles/list";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, media, sizes } from "@/styles/tokens.stylex";

const PAGE_META = getStaticPageMeta("/o-autorovi");

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

const styles = stylex.create({
  portraits: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    columnGap: "0.75rem",
    marginBlockStart: sizes["--v-1"],
  },
  portrait: {
    containerType: "inline-size",
    background: "#141312",
    overflow: "hidden",
  },
  portraitImage: {
    width: "100%",
    height: "round(nearest, 75cqi, 1rlh)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border"],
    objectFit: "cover",
  },
  bios: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "repeat(2, minmax(0, 1fr))",
    },
    columnGap: sizes["--ds-gutter"],
    rowGap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
  },
  photo: {
    display: "flex",
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    justifyContent: "space-between",
    alignItems: {
      default: null,
      [media.sm]: "center",
    },
    gap: sizes["--v-1"],
    marginBlockStart: sizes["--v-1"],
    paddingBlockStart: sizes["--v-1"],
    paddingBlockEnd: sizes["--v-1"],
  },
  photoLead: {
    display: "flex",
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    alignItems: {
      default: "flex-start",
      [media.sm]: "center",
    },
    gap: {
      default: sizes["--v-1"],
      [media.sm]: "1.25rem",
    },
  },
  photoPicture: {
    display: "block",
    flexShrink: 0,
  },
  photoImage: {
    width: sizes["--v-3"],
    height: sizes["--v-3"],
    flexShrink: 0,
    objectFit: "cover",
    background: "#141312",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border"],
  },
  contacts: {
    marginBlockStart: sizes["--v-1"],
    background: `color-mix(in srgb, ${colors["--surface"]} 65%, transparent)`,
  },
  contactsList: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "repeat(2, minmax(0, 1fr))",
    },
    columnGap: "2rem",
    marginBlockStart: sizes["--v-1"],
  },
  contactLabel: {
    color: colors["--ink-faint"],
  },
});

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
    title: "Daňová reforma na dvě pohlednice",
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
    <div {...stylex.props(layout.page)}>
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

      <PageHeader
        eyebrow={<>O autorovi · Press &amp; Speaker Kit</>}
        title="Daniel Steigerwald"
        lead={
          <>
            Zakladatel a autor nezávislého think&#8209;tanku Dekonstrukce státu.
          </>
        }
      >
        <div {...stylex.props(styles.portraits)}>
          {AUTHOR_TRIPTYCH.map((panel) => (
            <div
              key={panel.src}
              data-grid="triptych__item"
              {...stylex.props(styles.portrait)}
            >
              <Image
                src={panel.src}
                alt={panel.alt}
                width={1200}
                height={900}
                loading="eager"
                decoding="sync"
                {...stylex.props(styles.portraitImage)}
              />
            </div>
          ))}
        </div>
      </PageHeader>

      {/* Main narrative */}
      <section {...stylex.props(layout.narrow, layout.narrowLeft)}>
        <p {...stylex.props(text.body, text.paragraph)}>
          <strong>Dekonstrukci státu</strong> jsem založil a píšu jako 100%
          nezávislý think&#8209;tank. Neberu žádné peníze od státu – žádné
          dotace, veřejné granty ani státní zakázky. Žiju z vlastní práce a
          dobrovolné podpory. Díky tomu si mohu dovolit pojmenovat zbytečnou
          složitost, nefunkční motivace a metodické chyby bez ohledu na to, z
          jakého politického tábora přicházejí.
        </p>
        <p {...stylex.props(text.body, text.paragraph)}>
          Vystudoval jsem ekonomii a více než dvacet let pracuji jako
          programátor. Dnes vyvíjím local-first open-source platformu{" "}
          <ExternalLink href="https://www.evolu.dev/" style={link.base}>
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
        <p {...stylex.props(text.body, text.paragraph)}>
          Vývoj softwaru mě naučil, že největším nepřítelem každého systému je
          zbytečná složitost. Každý řádek navíc zvyšuje cenu údržby a plodí
          chyby, které se navzájem násobí. Přesně totéž se stalo daňovým
          zákonům, potažmo celému státu. Pak také, že je obrovský rozdíl mezi
          krásnou teorií nebo technologickým demem a řešením, které škáluje ve
          velkém.
        </p>
        <p {...stylex.props(text.body, text.paragraph)}>
          Proto místo neškálovatelných utopií i dalších záplat na stovky stran
          hledám konkrétní, civilizované kroky: čím začít a jak složitost státu
          ubírat vrstvu po vrstvě – od{" "}
          <a href="/danova-reforma" {...stylex.props(link.base)}>
            daňové reformy na dvě pohlednice
          </a>{" "}
          přes{" "}
          <a
            href="/blog/zjednodusovaci-a-komplikatori"
            {...stylex.props(link.base)}
          >
            forenzní pitvy komplikátorů
          </a>{" "}
          až po postupnou dekonstrukci státních agend.
        </p>

        <aside
          aria-label="Zdroje, metodika a opravy"
          data-grid="callout"
          {...stylex.props(tile.callout)}
        >
          <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
            Zdroje, metodika a opravy
          </p>
          <p {...stylex.props(text.body, tile.calloutParagraph)}>
            Analýzy a fact-checky vycházejí především z primárních PDF a dat
            Eurostatu / DG TAXUD, OECD a MF ČR; sekundární zdroje (např. Tax
            Foundation) jsou vždy výslovně uvedeny u konkrétního údaje.
            Kompletní zdrojové texty jsou veřejně na{" "}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu"
              style={link.base}
            >
              GitHubu
            </ExternalLink>
            . Najdete-li chybu nebo máte námitku, otevřete{" "}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu/issues"
              style={link.base}
            >
              GitHub Issue
            </ExternalLink>{" "}
            nebo napište na{" "}
            <a
              href="mailto:info@dekonstrukcestatu.cz"
              {...stylex.props(link.base, text.mono)}
            >
              info@
              <wbr {...stylex.props(text.wbrNarrow)} />
              dekonstrukcestatu.cz
            </a>
            .
          </p>
        </aside>
      </section>

      {/* Press / Speaker Kit */}
      <section
        id="press-kit"
        {...stylex.props(layout.section, layout.sectionStrong)}
      >
        <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
          Press &amp; Speaker Kit
        </p>
        <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
          Pro novináře, podcasty a organizátory akcí
        </h2>
        <p {...stylex.props(text.body)}>
          Ozvěte se mi na{" "}
          <a
            href="mailto:info@dekonstrukcestatu.cz"
            {...stylex.props(link.base, text.mono)}
          >
            info@
            <wbr {...stylex.props(text.wbrNarrow)} />
            dekonstrukcestatu.cz
          </a>{" "}
          nebo na X (
          <ExternalLink href="https://x.com/steidacz" style={link.base}>
            @steidacz
          </ExternalLink>
          ). Přehled vybraných debat a přednášek najdete v sekci{" "}
          <a href="/media" {...stylex.props(link.base)}>
            Média
          </a>
          .
        </p>

        {/* 3 focused speaking topics */}
        <div {...stylex.props(layout.subblock)}>
          <SectionHead
            title="3 hlavní okruhy pro debaty, podcasty a přednášky"
            headingAs="h3"
            muted
          />
          <ol {...stylex.props(list.stream, list.streamNoTop)}>
            {SPEAKING_TOPICS.map((topic) => (
              <li key={topic.code} {...stylex.props(list.numberedItem)}>
                <span {...stylex.props(text.bl, list.numberedItemNum)}>
                  {topic.code}
                </span>
                <div {...stylex.props(list.numberedItemBody)}>
                  <h4 {...stylex.props(text.h3)}>{topic.title}</h4>
                  <p
                    {...stylex.props(
                      text.body,
                      text.bodyMuted,
                      list.numberedItemText,
                    )}
                  >
                    {topic.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Copyable bios */}
        <div {...stylex.props(styles.bios)}>
          <div data-grid="press-card" {...stylex.props(tile.box)}>
            <p
              data-grid="eyebrow"
              {...stylex.props(text.eyebrow, text.eyebrowMuted)}
            >
              Jednořádkový titulek (TV / podcast)
            </p>
            <p {...stylex.props(text.body)}>
              <CopyValue text={SHORT_CAPTION_BIO} label="Jednořádkový titulek">
                {SHORT_CAPTION_BIO}
              </CopyValue>
            </p>
          </div>

          <div data-grid="press-card" {...stylex.props(tile.box)}>
            <p
              data-grid="eyebrow"
              {...stylex.props(text.eyebrow, text.eyebrowMuted)}
            >
              Krátké bio na konferenci (~30 slov)
            </p>
            <p {...stylex.props(text.body)}>
              <CopyValue text={CONFERENCE_BIO} label="Krátké bio">
                {CONFERENCE_BIO}
              </CopyValue>
            </p>
          </div>
        </div>

        {/* Press photo download */}
        <div data-grid="press-photo" {...stylex.props(tile.box, styles.photo)}>
          <div {...stylex.props(styles.photoLead)}>
            <picture
              data-grid="press-photo__picture"
              {...stylex.props(styles.photoPicture)}
            >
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
                {...stylex.props(styles.photoImage)}
              />
            </picture>
            <div>
              <span
                data-grid="eyebrow"
                {...stylex.props(text.eyebrow, text.eyebrowMuted)}
              >
                Portrétní fotografie (Press Kit)
              </span>
              <p {...stylex.props(text.h4, text.headingAfterMeta)}>
                Daniel Steigerwald – čtvercový portrét (1080 × 1080 px, JPG)
              </p>
              <p {...stylex.props(text.small)}>
                Pro náhledy podcastů, programy konferencí a redakční použití.
              </p>
            </div>
          </div>
          <a
            href="/images/daniel-steigerwald-press.jpg"
            download="daniel-steigerwald.jpg"
            data-grid="btn"
            {...stylex.props(button.primary)}
          >
            Stáhnout JPG{" "}
            <span aria-hidden="true" {...stylex.props(button.arrow)}>
              ↓
            </span>
          </a>
        </div>

        {/* Direct contacts & links */}
        <div data-grid="contacts" {...stylex.props(tile.box, styles.contacts)}>
          <h3
            data-grid="eyebrow"
            {...stylex.props(
              text.eyebrow,
              text.eyebrowMuted,
              text.eyebrowHeading,
            )}
          >
            Přímé kontakty a odkazy
          </h3>
          <ul {...stylex.props(styles.contactsList)}>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>E-mail: </span>
              <a
                href="mailto:info@dekonstrukcestatu.cz"
                {...stylex.props(link.base, hover.inkToAccent, text.mono)}
              >
                info@
                <wbr />
                dekonstrukce
                <wbr />
                statu.cz
              </a>
            </li>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>X: </span>
              <span {...stylex.props(text.nowrapMd)}>
                <ExternalLink
                  href="https://x.com/dekonstrukcecz"
                  style={link.listItem}
                  icon="↗"
                >
                  @dekonstrukcecz
                </ExternalLink>
                <span {...stylex.props(styles.contactLabel)}>
                  {" "}
                  (think&#8209;tank)
                </span>
              </span>
              <span {...stylex.props(styles.contactLabel)}> · </span>
              <span {...stylex.props(text.nowrap)}>
                <ExternalLink
                  href="https://x.com/steidacz"
                  style={link.listItem}
                  icon="↗"
                >
                  @steidacz
                </ExternalLink>
                <span {...stylex.props(styles.contactLabel)}>
                  &#160;(autor)
                </span>
              </span>
            </li>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>GitHub: </span>
              <ExternalLink
                href="https://github.com/steida/dekonstrukcestatu"
                style={link.listItem}
                icon="↗"
              >
                github.com/steida/dekonstrukcestatu
              </ExternalLink>
            </li>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>
                Kniha (Startovač):{" "}
              </span>
              <ExternalLink
                href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                style={link.listItem}
                icon="↗"
              >
                startovac.cz/projekty/kniha-dekonstrukce-statu
              </ExternalLink>
            </li>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>
                Open-source projekt:{" "}
              </span>
              <ExternalLink
                href="https://www.evolu.dev/"
                style={link.listItem}
                icon="↗"
              >
                evolu.dev
              </ExternalLink>
            </li>
            <li {...stylex.props(text.small)}>
              <span {...stylex.props(styles.contactLabel)}>
                Podpora výzkumu:{" "}
              </span>
              <a href="/podpora" {...stylex.props(link.listItem)}>
                {BANK_ACCOUNT_NUMBER}/
                <wbr />
                {BANK_CODE}&#160;<span aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
