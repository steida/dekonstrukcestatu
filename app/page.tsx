import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Image from "next/image";
import { Cz } from "@/components/Cz";
import { DanovaReformaLead } from "@/components/DanovaReformaLead";
import { ExternalLink } from "@/components/ExternalLink";
import { SiteLink } from "@/components/SiteLink";
import {
  AUTHOR_PERSON_LD,
  JsonLd,
  ORGANIZATION_LD,
  WEBSITE_LD,
} from "@/components/JsonLd";
import { BLOG_FEED } from "@/lib/blog-feed";
import { CINEMA_PATH } from "@/lib/cinema";
import {
  formatCzechDate,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { DOPLNENI_LABEL } from "@/lib/doplneni";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { getHomepageLatestNews } from "@/lib/news";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";
import { HeroHeading } from "./HeroHeading";
import { button } from "@/styles/button";
import { layout, ruled } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import {
  colors,
  fonts,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/"),
);

export default function HomePage() {
  const latestNews = getHomepageLatestNews(3);
  const page = (
    <div {...stylex.props(layout.page)}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [ORGANIZATION_LD, AUTHOR_PERSON_LD, WEBSITE_LD],
        }}
      />

      {/* Editorial hero – 12-column typographic grid (8 cols copy + 4 cols portrait) */}
      <section
        data-hero="root"
        {...stylex.props(
          layout.grid,
          ruled.underStrong,
          hero.root,
          stylex.defaultMarker(),
        )}
      >
        <p data-grid="eyebrow" {...stylex.props(text.eyebrow, hero.eyebrow)}>
          Nezávislý think&#8209;tank
        </p>

        <div data-hero="statement" {...stylex.props(hero.statement)}>
          <HeroHeading>
            <li {...stylex.props(text.small)}>
              <strong {...stylex.props(text.strong)}>V běžné řeči:</strong>{" "}
              Rozebrat složitý celek na části, aby bylo vidět, jak funguje.
            </li>
            <li {...stylex.props(text.small)}>
              <strong {...stylex.props(text.strong)}>Ve filozofii:</strong>{" "}
              Odhalit skryté předpoklady a rozpory v tom, co se tváří jako
              samozřejmost.
            </li>
            <li {...stylex.props(text.small)}>
              <strong {...stylex.props(text.strong)}>V architektuře:</strong>{" "}
              Narušit zažitý řád a tvary, na které si všichni zvykli jen ze
              setrvačnosti.
            </li>
          </HeroHeading>
          <p {...stylex.props(text.lead, hero.lead)}>
            Máme problém. Ten problém je složitost státu. Stát se stal tak
            složitým, že je téměř nemožné jej chápat, diskutovat, řídit. Když
            jeden hlas rozhoduje o všem, nerozhoduje skoro o ničem.
          </p>
          <p {...stylex.props(text.lead, hero.lead)}>
            Cílem Dekonstrukce státu je stát&nbsp;zjednodušit.
          </p>
        </div>

        <div
          aria-hidden="true"
          data-grid="hero__portrait-wrap"
          data-hero="portrait"
          {...stylex.props(hero.portrait)}
        >
          <span {...stylex.props(hero.portraitFrame)}>
            <picture {...stylex.props(hero.portraitPicture, hero.lightOnly)}>
              <source
                media="(width < 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-hero-light.webp"
                srcSet="/images/daniel-steigerwald-hero-light-1x.webp 1x, /images/daniel-steigerwald-hero-light-125x.webp 1.25x, /images/daniel-steigerwald-hero-light-15x.webp 1.5x, /images/daniel-steigerwald-hero-light.webp 2x"
                alt="Daniel Steigerwald – zakladatel think-tanku Dekonstrukce státu"
                width={544}
                height={340}
                decoding="sync"
                {...stylex.props(hero.image)}
              />
            </picture>
            <picture {...stylex.props(hero.portraitPicture, hero.darkOnly)}>
              <source
                media="(width < 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-hero-dark.webp"
                srcSet="/images/daniel-steigerwald-hero-dark-1x.webp 1x, /images/daniel-steigerwald-hero-dark-125x.webp 1.25x, /images/daniel-steigerwald-hero-dark-15x.webp 1.5x, /images/daniel-steigerwald-hero-dark.webp 2x"
                alt=""
                aria-hidden="true"
                width={544}
                height={340}
                decoding="sync"
                {...stylex.props(hero.image)}
              />
            </picture>
          </span>
        </div>

        <p
          data-hero="byline"
          {...stylex.props(text.body, text.bodyMuted, hero.byline)}
        >
          <span
            aria-hidden="true"
            data-grid="hero__avatar-wrap"
            {...stylex.props(hero.avatar)}
          >
            <picture {...stylex.props(hero.avatarPicture, hero.lightOnly)}>
              <source
                media="(min-width: 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-avatar-light.webp"
                alt=""
                width={320}
                height={160}
                decoding="sync"
                {...stylex.props(hero.image)}
              />
            </picture>
            <picture {...stylex.props(hero.avatarPicture, hero.darkOnly)}>
              <source
                media="(min-width: 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-avatar-dark.webp"
                alt=""
                width={320}
                height={160}
                decoding="sync"
                {...stylex.props(hero.image)}
              />
            </picture>
          </span>
          <span {...stylex.props(hero.bylineText)}>
            Založil a píše{" "}
            <strong {...stylex.props(text.strong)}>Daniel Steigerwald</strong>
          </span>
        </p>
      </section>

      {/* Latest news – compact 3-row strip above Publikace */}
      <aside
        aria-label="Co je nového"
        {...stylex.props(ruled.under, latest.root)}
      >
        {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none */}
        <ol role="list" {...stylex.props(latest.list)}>
          {latestNews.map((item) => (
            <li key={item.id} {...stylex.props(latest.row)}>
              <span
                {...stylex.props(
                  text.bl,
                  text.metaPlain,
                  latest.printUntrimmed,
                )}
              >
                <time dateTime={item.isoDate}>
                  {formatCzechDate(item.isoDate)}
                </time>
                <span aria-hidden="true">&#160;/ </span>
                <span
                  {...stylex.props(
                    item.isCorrection ? text.metaAccent : text.metaMuted,
                  )}
                >
                  {item.kind}
                </span>
              </span>
              <SiteLink
                href={item.href}
                icon="↗"
                style={[
                  text.bl,
                  text.blLink,
                  link.title,
                  hover.inkToAccent,
                  latest.title,
                  latest.hitBox,
                  latest.printUntrimmed,
                ]}
              >
                {item.titlePrefix && <>{item.titlePrefix}: </>}
                {item.titleLang ? (
                  <span lang={item.titleLang}>{item.title}</span>
                ) : (
                  item.title
                )}
              </SiteLink>
            </li>
          ))}
        </ol>
        <a
          href="/novinky"
          {...stylex.props(
            text.bl,
            text.blLink,
            link.action,
            latest.all,
            latest.hitBox,
            latest.printUntrimmed,
          )}
        >
          Všechny novinky&#160;<span aria-hidden="true">→</span>
        </a>
      </aside>

      {/* Publikace – flagship pillars of Dekonstrukce státu */}
      <section id="publikace" {...stylex.props(layout.section)}>
        <div {...stylex.props(section.head, ruled.under, section.headRuled)}>
          <div>
            <h2 {...stylex.props(text.h2)}>Publikace</h2>
            <p {...stylex.props(text.body, text.bodyMuted)}>
              Hlavní programové a výzkumné texty Dekonstrukce státu.
            </p>
          </div>
          <a
            href="/publikace"
            {...stylex.props(text.bl, text.blLink, link.action)}
          >
            Všechny publikace <span aria-hidden="true">→</span>
          </a>
        </div>

        <div {...stylex.props(card.stack)}>
          {/* Flagship 1: Daňová reforma – side-by-side 6+6 grid columns on desktop */}
          <article
            data-grid="card card--flagship"
            {...stylex.props(tile.framed, card.root, card.flagship)}
          >
            <div {...stylex.props(card.body, tile.padded)}>
              <div>
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <span {...stylex.props(text.metaAccent)}>Publikace</span>
                </div>
                <h3 {...stylex.props(text.h2, text.headingAfterMeta)}>
                  <a href="/danova-reforma" {...stylex.props(link.title)}>
                    Daňová reforma podle Dekonstrukce státu
                  </a>
                </h3>
                <p
                  {...stylex.props(
                    text.body,
                    text.bodyMuted,
                    text.paragraphBelow,
                  )}
                >
                  <DanovaReformaLead />
                </p>
              </div>

              <div {...stylex.props(ruled.top, card.actions)}>
                <a
                  href="/danova-reforma"
                  {...stylex.props(text.bl, text.blLink, link.primary)}
                >
                  Číst publikaci <span aria-hidden="true">→</span>
                </a>
                <a
                  href="/danova-reforma/doplneni"
                  {...stylex.props(text.bl, text.blLink, link.secondary)}
                >
                  {DOPLNENI_LABEL}
                </a>
                <a
                  href="/danova-reforma/vyzkum"
                  {...stylex.props(text.bl, text.blLink, link.secondary)}
                >
                  Studie (01–
                  {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})
                </a>
                <a
                  href={CINEMA_PATH}
                  {...stylex.props(text.bl, text.blLink, link.secondary)}
                >
                  Film (2:48)
                </a>
              </div>
            </div>

            <a
              href="/danova-reforma"
              aria-hidden="true"
              tabIndex={-1}
              data-grid="banner-link"
              {...stylex.props(card.banner, stylex.defaultMarker())}
            >
              <Image
                src="/images/danova-reforma-header.webp"
                alt="Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici"
                width={1600}
                height={640}
                loading="eager"
                decoding="sync"
                {...stylex.props(card.bannerImage)}
              />
            </a>

            <div
              data-grid="card__companion"
              {...stylex.props(card.companion, tile.padded)}
            >
              <div {...stylex.props(card.companionCopy)}>
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <span {...stylex.props(text.metaAccent)}>
                    Implementace pro Česko
                  </span>
                </div>
                <p {...stylex.props(text.body, text.bodyMuted)}>
                  <Cz>
                    Jak čistý model přenést do Česka: sedm čísel a kalkulačka na
                    datech MF&#160;ČR a ČSÚ, která spočítá dopad na rozpočet,{" "}
                    {CANONICAL_HOUSEHOLDS.length}
                    &#160;domácností i váš příjem.
                  </Cz>
                </p>
              </div>
              <a
                href="/danova-reforma/implementace"
                {...stylex.props(text.bl, text.blLink, link.primary)}
              >
                Číst implementaci&#160;<span aria-hidden="true">→</span>
              </a>
            </div>
          </article>

          {/* Flagship 2: Manifest (understated draft status) */}
          <article
            data-grid="card"
            {...stylex.props(tile.framed, card.root, card.row, tile.padded)}
          >
            <div {...stylex.props(card.rowCopy)}>
              <div data-grid="meta" {...stylex.props(text.meta)}>
                <span {...stylex.props(text.metaMuted)}>Základní program</span>
                <span aria-hidden="true" {...stylex.props(meta.separator)}>
                  /
                </span>
                <span>Pracovní návrh&#160;·&#160;2020</span>
              </div>
              <h3 {...stylex.props(text.h2, text.headingAfterMeta)}>
                <a href="/manifest" {...stylex.props(link.title)}>
                  Manifest dekonstrukce státu
                </a>
              </h3>
              <p {...stylex.props(text.body, text.bodyMuted)}>
                Proč se stát nedá řídit jedním volebním hlasem, komu stát
                doopravdy patří a jak jeho agendy postupně vrátit občanům.
              </p>
            </div>
            <a
              href="/manifest"
              {...stylex.props(text.bl, text.blLink, link.primary)}
            >
              Číst manifest <span aria-hidden="true">→</span>
            </a>
          </article>
        </div>
      </section>

      {/* Blog – compact pointer to essays, forensic audits & fact-checks */}
      <section id="blog" {...stylex.props(layout.section, ruled.top)}>
        <div {...stylex.props(section.head)}>
          <div>
            <h2 {...stylex.props(text.h2)}>Blog</h2>
            <p {...stylex.props(text.body, text.bodyMuted)}>
              Eseje, forenzní pitvy cizích studií a fact-checky k aktuálním
              návrhům.
            </p>
          </div>
          <div {...stylex.props(section.headActions)}>
            <a
              href="/blog"
              {...stylex.props(text.bl, text.blLink, link.action)}
            >
              Vše na blogu ({BLOG_FEED.length}){" "}
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="/rss.xml"
              {...stylex.props(
                text.bl,
                text.blLink,
                link.action,
                hover.mutedToAccent,
              )}
            >
              RSS
            </a>
          </div>
        </div>
      </section>

      {/* Kniha & odkazy – 12-column grid split (7 + 5 cols) */}
      <section {...stylex.props(layout.section, ruled.top)}>
        <div {...stylex.props(layout.grid)}>
          <div {...stylex.props(book.column)}>
            <div {...stylex.props(book.copy)}>
              <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
                Kniha
              </p>
              <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
                Kniha Dekonstrukce státu
              </h2>
              <p {...stylex.props(text.body, text.bodyMuted)}>
                Rozpracovaný knižní projekt o složitosti státu a možnostech jeho
                postupné dekonstrukce – jednotlivé kapitoly a výzkumné podklady
                průběžně vycházejí otevřeně přímo tady na webu.
              </p>
              <p {...stylex.props(text.body, book.nextParagraph)}>
                <ExternalLink
                  href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                  style={link.listItem}
                  icon="↗"
                >
                  startovac.cz/projekty/kniha-dekonstrukce-statu
                </ExternalLink>
              </p>
            </div>
            <a
              href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden="true"
              tabIndex={-1}
              data-grid="book-cover-link"
              {...stylex.props(book.cover)}
            >
              <Image
                src="/kniha.webp"
                alt="Obálka knihy Dekonstrukce státu – Daniel Steigerwald"
                width={400}
                height={400}
                {...stylex.props(layout.fillImage)}
              />
            </a>
          </div>

          <div {...stylex.props(links.column)}>
            <p
              data-grid="eyebrow"
              {...stylex.props(text.eyebrow, text.eyebrowMuted)}
            >
              Odkazy
            </p>
            <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
              Sledovat a číst zdroje
            </h2>
            <ul>
              <li {...stylex.props(text.bl, links.item)}>
                <ExternalLink
                  href="https://x.com/dekonstrukcecz"
                  style={[link.listItem, link.listItemSpaced]}
                  icon="↗"
                >
                  x.com/dekonstrukcecz
                </ExternalLink>
                <span {...stylex.props(links.note)}>
                  <span {...stylex.props(text.nowrap)}>
                    –&#160;think&#8209;tank
                  </span>{" "}
                  (nové texty)
                </span>
              </li>
              <li {...stylex.props(text.bl, links.item)}>
                <ExternalLink
                  href="https://x.com/steidacz"
                  style={[link.listItem, link.listItemSpaced]}
                  icon="↗"
                >
                  x.com/steidacz
                </ExternalLink>
                <span {...stylex.props(links.note)}>
                  <span {...stylex.props(text.nowrap)}>–&#160;autor</span>{" "}
                  (komentáře a diskuse)
                </span>
              </li>
              <li {...stylex.props(text.bl, links.item)}>
                <ExternalLink
                  href="https://github.com/steida/dekonstrukcestatu"
                  style={[link.listItem, link.listItemSpaced]}
                  icon="↗"
                >
                  github.com/steida/dekonstrukcestatu
                </ExternalLink>
                <span {...stylex.props(links.note)}>
                  <span {...stylex.props(text.nowrap)}>–&#160;otevřené</span>{" "}
                  zdrojové texty
                </span>
              </li>
              <li {...stylex.props(text.bl, links.item)}>
                <a
                  href="/rss.xml"
                  {...stylex.props(link.listItem, link.listItemSpaced)}
                >
                  RSS kanál&#160;<span aria-hidden="true">→</span>
                </a>
                <span {...stylex.props(links.note)}>
                  <span {...stylex.props(text.nowrap)}>–&#160;odběr</span>{" "}
                  novinek
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Podpora – compact CTA linking to dedicated /podpora page */}
      <section
        id="podpora"
        {...stylex.props(layout.section, layout.sectionStrong)}
      >
        <div data-grid="cta-box" {...stylex.props(tile.cta)}>
          <div>
            <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
              Dobrovolná podpora
            </p>
            <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
              Podpořte nezávislý výzkum
            </h2>
            <p {...stylex.props(text.body, text.bodyMuted)}>
              Dekonstrukce státu funguje bez jakýchkoli peněz od státu (dotací,
              grantů ani státních zakázek). Pokud vám texty a analýzy dávají
              smysl, můžete mou práci podpořit dobrovolným příspěvkem.
            </p>
          </div>
          <a
            href="/podpora"
            data-grid="btn"
            {...stylex.props(button.primary, button.primaryCta)}
          >
            Podpořit mou práci{" "}
            <span aria-hidden="true" {...stylex.props(button.arrow)}>
              →
            </span>
          </a>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}

const darkScheme = "@media (prefers-color-scheme: dark)";
const inDarkTheme = ":is(.dark *)";
// Without JavaScript <html> has no theme class and the system scheme decides.
const notInLightTheme = ":is(:root:not(.light) *)";

const hero = stylex.create({
  // Marked with stylex.defaultMarker() for the open state of portrait.
  root: {
    rowGap: 0,
    paddingBlockEnd: sizes["--v-2"],
  },
  eyebrow: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    gridRow: {
      default: null,
      [media.lg]: "1",
    },
  },
  statement: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    containerType: "inline-size",
    maxWidth: {
      default: sizes["--ds-measure"],
      [media.lg]: "none",
    },
    gridRow: {
      default: null,
      [media.lg]: "2",
    },
  },
  lead: {
    marginBlockStart: sizes["--v-1"],
  },
  // Phones and tablets show the avatar beside the byline, desktop the portrait.
  // The portrait spans all 3 rows: its top meets the eyebrow cap height, its
  // bottom the byline baseline. 17rem keeps it in column 12, clear of column 8.
  portrait: {
    display: {
      default: "none",
      [media.lg]: "block",
    },
    position: "relative",
    // An open definition must not stretch the portrait. HeroHeading measures
    // the closed height, the fallback holds until then.
    alignSelf: {
      default: "stretch",
      [media.lg]: {
        [stylex.when.ancestor(':has([aria-expanded="true"])')]: "start",
      },
    },
    height: {
      default: null,
      [media.lg]: {
        [stylex.when.ancestor(':has([aria-expanded="true"])')]:
          "var(--ds-portrait-locked-h, calc(10.5rlh + 0.5cap))",
        [supports.textBoxTrim]: {
          [stylex.when.ancestor(':has([aria-expanded="true"])')]:
            "var(--ds-portrait-locked-h, calc(10rlh + 1cap))",
        },
      },
    },
    gridColumn: {
      default: null,
      [media.lg]: "9 / span 4",
    },
    gridRow: {
      default: null,
      [media.lg]: "1 / span 3",
    },
    justifySelf: {
      default: null,
      [media.lg]: "end",
    },
    width: {
      default: null,
      [media.lg]: "100%",
    },
    maxWidth: {
      default: null,
      [media.lg]: "17rem",
    },
    fontFamily: {
      default: null,
      [media.lg]: fonts["--font-mono"],
    },
    fontSize: {
      default: null,
      [media.lg]: fonts["--ds-step--2"],
    },
    fontWeight: {
      default: null,
      [media.lg]: "600",
    },
    marginBlockStart: {
      default: null,
      [media.lg]: {
        default: "calc((1rlh - 1cap) / 2)",
        [supports.textBoxTrim]: sizes["--bl-lock"],
      },
    },
  },
  portraitFrame: {
    position: "absolute",
    inset: 0,
    containerType: "size",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "flex-end",
  },
  portraitPicture: {
    width: "min(100cqw, calc(100cqh * 4 / 5))",
    aspectRatio: "4 / 5",
    overflow: "hidden",
  },
  // A flex container is not trimmed, so below 64em the trim moves to the text
  // beside the avatar: its baselines stay on the 1rlh grid.
  byline: {
    textBox: {
      default: "normal",
      [media.lg]: "trim-both cap alphabetic",
    },
    paddingBlockStart: {
      default: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
      [media.belowLg]: {
        [supports.textBoxTrim]: 0,
      },
    },
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 8",
    },
    marginBlockStart: sizes["--v-1"],
    display: {
      default: "flex",
      [media.lg]: "block",
    },
    alignItems: "flex-start",
    gap: "0.75rem",
    gridRow: {
      default: null,
      [media.lg]: "3",
    },
  },
  bylineText: {
    textBox: {
      default: "trim-both cap alphabetic",
      [media.lg]: "normal",
    },
    paddingBlockStart: {
      default: null,
      [media.belowLg]: {
        [supports.textBoxTrim]: sizes["--bl-lock"],
      },
    },
  },
  avatar: {
    flex: "none",
    display: {
      default: "block",
      [media.lg]: "none",
    },
    width: sizes["--v-2"],
    height: sizes["--v-2"],
    overflow: "hidden",
  },
  avatarPicture: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  lightOnly: {
    display: {
      default: "block",
      [inDarkTheme]: "none",
      [darkScheme]: { [notInLightTheme]: "none" },
      [media.print]: "block !important",
    },
  },
  darkOnly: {
    display: {
      default: "none",
      [inDarkTheme]: "block",
      [darkScheme]: { [notInLightTheme]: "block" },
      [media.print]: "none !important",
    },
  },
  // Each image holds two poses side by side, the browser picks one at random.
  image: {
    display: "block",
    width: "200%",
    maxWidth: "none",
    height: "100%",
    translate: stylex.firstThatWorks(
      "random(--ds-hero-pose, -50%, 0%, 50%) 0",
      "0% 0",
    ),
  },
});

const latest = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.lg]: "minmax(0, 1fr) auto",
    },
    rowGap: {
      default: 0,
      [media.print]: "0.35rem",
    },
    paddingBlock: {
      default: `0 ${sizes["--v-1"]}`,
      [media.print]: "0.75rem",
      [media.screen]: {
        [supports.noTextBoxTrim]: "0.5rlh",
      },
    },
    columnGap: {
      default: null,
      [media.lg]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.lg]: "start",
    },
  },
  list: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    rowGap: {
      default: 0,
      [media.print]: "0.35rem",
    },
    minWidth: 0,
  },
  row: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: `${sizes["--ds-date-col"]} minmax(0, 1fr)`,
    },
    minWidth: 0,
    columnGap: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.belowMd]: {
        [media.print]: "baseline",
      },
      [media.md]: {
        default: "start",
        [media.print]: "baseline",
      },
    },
  },
  // Trimmed on screen, plain text lines in print.
  printUntrimmed: {
    lineHeight: {
      default: sizes["--v-1"],
      [media.print]: "1.25",
    },
    textBox: {
      default: "trim-both cap alphabetic",
      [media.print]: "normal",
    },
    paddingBlockStart: {
      default: `calc(var(--bl-pad, 0rlh) + ${sizes["--bl-lock"]})`,
      [media.print]: 0,
    },
  },
  // A hit box of at least 1rlh, shifted 0.25rlh down: descenders and taps just
  // below the baseline stay inside while the baselines keep the 1rlh grid.
  hitBox: {
    "--bl-pad": {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "-0.25rlh",
      },
    },
    marginBlock: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "0.25rlh -0.25rlh",
      },
    },
    paddingBlockEnd: {
      default: null,
      [media.screen]: {
        [supports.textBoxTrim]: "0.25rlh",
      },
    },
    "::after": {
      insetBlock: {
        default: null,
        [media.screen]: {
          [supports.textBoxTrim]: {
            ":focus-visible": `calc(${sizes["--bl-lock"]} - 0.25rlh - 0.25em) calc(0.25rlh - 0.3em)`,
          },
        },
      },
    },
  },
  title: {
    textWrap: "balance",
    display: "block",
    justifySelf: "start",
    minWidth: 0,
    fontSize: fonts["--ds-step-0"],
  },
  all: {
    justifySelf: {
      default: "start",
      [media.lg]: "end",
    },
  },
});

const section = stylex.create({
  head: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    justifyContent: "space-between",
    columnGap: sizes["--ds-gutter"],
  },
  headRuled: {
    paddingBlockEnd: sizes["--v-1"],
    marginBlockEnd: sizes["--v-1"],
  },
  headActions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "1rem",
    rowGap: 0,
  },
});

const card = stylex.create({
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: sizes["--v-1"],
  },
  root: {
    background: colors["--surface-elevated"],
    transition: "box-shadow 150ms ease",
    "--box-border": {
      default: null,
      [media.hover]: {
        ":hover": colors["--border-strong"],
      },
    },
  },
  flagship: {
    boxShadow: "none",
    position: "relative",
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.lg]: "repeat(12, minmax(0, 1fr))",
    },
    "--box-edge": `inset 0 2px 0 ${colors["--rule-strong"]}`,
    columnGap: {
      default: null,
      [media.lg]: sizes["--ds-gutter"],
    },
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "2px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--rule-strong"],
    // The frame sits above the opaque banner, so its rules are never painted over.
    "::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      boxShadow: `var(--box-edge), inset 0 0 0 1px var(--box-border, ${colors["--border"]})`,
      transition: "box-shadow 150ms ease",
      display: {
        default: null,
        [media.printOrForcedColors]: "none",
      },
    },
  },
  row: {
    display: "flex",
    flexDirection: {
      default: "column",
      [media.md]: "row",
    },
    justifyContent: "space-between",
    gap: sizes["--v-1"],
    alignItems: {
      default: null,
      [media.md]: "flex-end",
    },
    breakInside: {
      default: null,
      [media.print]: "avoid",
    },
    pageBreakInside: {
      default: null,
      [media.print]: "avoid",
    },
    paddingInline: sizes["--ds-card-pad"],
  },
  rowCopy: {
    maxWidth: sizes["--ds-measure"],
  },
  // Trimmed text leaves (1rlh - 1cap) above its caps and 0 below its baseline.

  body: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gridColumn: {
      default: null,
      [media.lg]: "1 / span 6",
    },
    paddingInlineStart: sizes["--ds-card-pad"],
    paddingInlineEnd: {
      default: sizes["--ds-card-pad"],
      [media.lg]: 0,
    },
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "1rem",
    marginBlockStart: sizes["--v-1"],
  },
  companion: {
    gridColumn: {
      default: "1 / -1",
      [media.lg]: "1 / span 6",
    },
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 0,
    background: colors["--surface"],
    boxShadow: {
      default: rules["--rule-top"],
      [media.printOrForcedColors]: "none",
    },
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border-strong"],
    marginInlineEnd: {
      default: null,
      [media.lg]: `calc(-1 * ${sizes["--ds-gutter"]})`,
    },
    paddingInlineStart: sizes["--ds-card-pad"],
    paddingInlineEnd: {
      default: sizes["--ds-card-pad"],
      [media.lg]: sizes["--ds-gutter"],
    },
  },
  companionCopy: {
    width: "100%",
    maxWidth: sizes["--ds-measure"],
    minWidth: 0,
  },
  // Marked with stylex.defaultMarker() for bannerImage.
  banner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    containerType: "inline-size",
    background: colors["--cover-bg"],
    boxShadow: {
      default: null,
      [media.belowLg]: {
        default: rules["--rule-top"],
        [media.printOrForcedColors]: "none",
      },
      [media.lg]: {
        default: `inset 1px 0 0 ${colors["--border"]}`,
        [media.printOrForcedColors]: "none",
      },
    },
    overflow: "hidden",
    borderTopWidth: {
      default: 0,
      [media.belowLg]: { [media.printOrForcedColors]: "1px" },
    },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
    gridColumn: {
      default: null,
      [media.lg]: "7 / span 6",
    },
    gridRow: {
      default: null,
      [media.lg]: "1 / span 2",
    },
    borderLeftWidth: {
      default: 0,
      [media.lg]: { [media.printOrForcedColors]: "1px" },
    },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--border"],
  },
  bannerImage: {
    display: "block",
    width: {
      default: "100%",
      [media.lg]: "130%",
    },
    height: {
      default: "round(nearest, 40cqi, 1rlh)",
      [media.lg]: "auto",
    },
    objectFit: "contain",
    objectPosition: "center",
    transition: "opacity 150ms ease",
    opacity: {
      default: null,
      [stylex.when.ancestor(":active")]: "0.84",
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "0.92",
        [stylex.when.ancestor(":active")]: "0.84",
      },
    },
    // The light raster cover glares on the dark background.
    filter: {
      default: null,
      [inDarkTheme]: "brightness(0.85)",
      [darkScheme]: { [notInLightTheme]: "brightness(0.85)" },
      [media.print]: "none !important",
    },
    maxWidth: {
      default: null,
      [media.lg]: "none",
    },
    flexShrink: {
      default: null,
      [media.lg]: 0,
    },
  },
});

const book = stylex.create({
  column: {
    gridColumn: {
      default: "1 / -1",
      [media.md]: "1 / span 7",
    },
    display: "flex",
    flexDirection: {
      default: "column",
      [media.sm]: "row",
    },
    gap: {
      default: sizes["--v-1"],
      [media.sm]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.sm]: "flex-start",
    },
  },
  copy: {
    flex: "1",
    minWidth: 0,
  },
  nextParagraph: {
    marginBlockStart: sizes["--v-1"],
  },
  cover: {
    display: "block",
    width: sizes["--v-4"],
    height: sizes["--v-4"],
    flexShrink: 0,
    background: colors["--surface"],
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    transition: "opacity 150ms ease",
    marginBlockStart: {
      default: null,
      [media.sm]: sizes["--v-1"],
    },
    opacity: {
      default: null,
      ":active": "0.8",
      [media.hover]: {
        ":hover": "0.9",
        ":active": "0.8",
      },
    },
  },
});

const links = stylex.create({
  column: {
    gridColumn: {
      default: "1 / -1",
      [media.md]: "8 / span 5",
    },
    paddingBlockStart: {
      default: sizes["--v-1"],
      [media.md]: 0,
    },
    boxShadow: {
      default: null,
      [media.belowMd]: {
        default: rules["--rule-top"],
        [media.printOrForcedColors]: "none",
      },
    },
    paddingInlineStart: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    borderLeftWidth: { default: 0, [media.md]: "1px" },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--border"],
    borderTopWidth: {
      default: 0,
      [media.belowMd]: { [media.printOrForcedColors]: "1px" },
    },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  item: {
    display: "block",
  },
  // A smaller inline box with the inherited 1rlh leading sits lower and grows
  // its line by 0.5px. A line height of 1 keeps it inside.
  note: {
    fontSize: fonts["--ds-step--1"],
    lineHeight: 1,
    color: colors["--ink-muted"],
  },
});
