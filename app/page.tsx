import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Image from "next/image";
import { book, card, hero, latest, links, section } from "./page.styles";
import { Cz } from "@/components/Cz";
import { DanovaReformaLead } from "@/components/DanovaReformaLead";
import { ExternalLink } from "@/components/ExternalLink";
import { HeroHeading } from "@/components/HeroHeading";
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
import { buildStaticPageMetadata } from "@/lib/metadata";
import { getHomepageLatestNews } from "@/lib/news";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";
import { button } from "@/styles/button";
import { layout, ruled } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";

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

        <p data-hero="byline" {...stylex.props(text.body, hero.byline)}>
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
            <strong {...stylex.props(text.bodyInk)}>Daniel Steigerwald</strong>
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
              {item.isExternal ? (
                <ExternalLink
                  href={item.href}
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
                </ExternalLink>
              ) : (
                <a
                  href={item.href}
                  {...stylex.props(
                    text.bl,
                    text.blLink,
                    link.title,
                    hover.inkToAccent,
                    latest.title,
                    latest.hitBox,
                    latest.printUntrimmed,
                  )}
                >
                  {item.titlePrefix && <>{item.titlePrefix}: </>}
                  {item.titleLang ? (
                    <span lang={item.titleLang}>{item.title}</span>
                  ) : (
                    item.title
                  )}
                </a>
              )}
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
            <p {...stylex.props(text.body)}>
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
                <p {...stylex.props(text.body, text.paragraphBelow)}>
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
                  Doplnění #1–#10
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
                <p {...stylex.props(text.body)}>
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
              <p {...stylex.props(text.body)}>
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
            <p {...stylex.props(text.body)}>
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
                hover.underlineOnPress,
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
              <p {...stylex.props(text.body)}>
                Rozpracovaný knižní projekt o složitosti státu a možnostech jeho
                postupné dekonstrukce – jednotlivé kapitoly a výzkumné podklady
                průběžně vycházejí otevřeně přímo tady na webu.
              </p>
              <p {...stylex.props(text.body, book.nextParagraph)}>
                <ExternalLink
                  href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                  style={link.base}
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
                  RSS kanál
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
          <div {...stylex.props(tile.ctaCopy)}>
            <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
              Dobrovolná podpora
            </p>
            <h2 {...stylex.props(text.h2, text.headingAfterMeta)}>
              Podpořte nezávislý výzkum
            </h2>
            <p {...stylex.props(text.body)}>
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
