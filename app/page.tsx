import type { Metadata } from "next";
import Image from "next/image";
import { Cz } from "@/components/Cz";
import { DanovaReformaLead } from "@/components/DanovaReformaLead";
import { ExternalLink } from "@/components/ExternalLink";
import { HeroHeading } from "@/components/HeroHeading";
import { AUTHOR_PERSON_LD, JsonLd, ORGANIZATION_LD, WEBSITE_LD } from "@/components/JsonLd";
import { BLOG_FEED } from "@/lib/blog-feed";
import { CINEMA_PATH } from "@/lib/cinema";
import { formatCzechDate, getStaticPageMeta, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { getHomepageLatestNews } from "@/lib/news";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";

export const metadata: Metadata = buildStaticPageMetadata(getStaticPageMeta("/"));

export default function HomePage() {
  const latestNews = getHomepageLatestNews(3);
  const page = (
    <div className="ds-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [ORGANIZATION_LD, AUTHOR_PERSON_LD, WEBSITE_LD],
        }}
      />

      {/* Editorial hero – 12-column typographic grid (8 cols copy + 4 cols portrait) */}
      <section className="ds-grid ds-hero">
        <p className="ds-eyebrow ds-hero__eyebrow">Nezávislý think&#8209;tank</p>

        <div className="ds-hero__statement">
          <HeroHeading>
            <li className="ds-small">
              <strong>V běžné řeči:</strong> Rozebrat složitý celek na části, aby bylo vidět, jak
              funguje.
            </li>
            <li className="ds-small">
              <strong>Ve filozofii:</strong> Odhalit skryté předpoklady a rozpory v tom, co se tváří
              jako samozřejmost.
            </li>
            <li className="ds-small">
              <strong>V architektuře:</strong> Narušit zažitý řád a tvary, na které si všichni
              zvykli jen ze setrvačnosti.
            </li>
          </HeroHeading>
          <p className="ds-lead">
            Máme problém. Ten problém je složitost státu. Stát se stal tak složitým, že je téměř
            nemožné jej chápat, diskutovat, řídit. Když jeden hlas rozhoduje o všem, nerozhoduje
            skoro o ničem.
          </p>
          <p className="ds-lead">Cílem Dekonstrukce státu je stát&nbsp;zjednodušit.</p>
        </div>

        <div className="ds-hero__portrait-wrap" aria-hidden="true">
          <span className="ds-hero__portrait-frame">
            <picture className="ds-picture ds-hero__portrait-picture ds-hero__portrait-picture--light">
              <source
                media="(max-width: 63.99em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-hero-light.webp"
                srcSet="/images/daniel-steigerwald-hero-light-1x.webp 1x, /images/daniel-steigerwald-hero-light-125x.webp 1.25x, /images/daniel-steigerwald-hero-light-15x.webp 1.5x, /images/daniel-steigerwald-hero-light.webp 2x"
                alt="Daniel Steigerwald – zakladatel think-tanku Dekonstrukce státu"
                width={544}
                height={340}
                loading="lazy"
                className="ds-hero__portrait"
              />
            </picture>
            <picture className="ds-picture ds-hero__portrait-picture ds-hero__portrait-picture--dark">
              <source
                media="(max-width: 63.99em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-hero-dark.webp"
                srcSet="/images/daniel-steigerwald-hero-dark-1x.webp 1x, /images/daniel-steigerwald-hero-dark-125x.webp 1.25x, /images/daniel-steigerwald-hero-dark-15x.webp 1.5x, /images/daniel-steigerwald-hero-dark.webp 2x"
                alt=""
                aria-hidden="true"
                width={544}
                height={340}
                loading="lazy"
                className="ds-hero__portrait"
              />
            </picture>
          </span>
        </div>

        <p className="ds-body ds-hero__byline">
          <span className="ds-hero__avatar-wrap" aria-hidden="true">
            <picture className="ds-picture ds-hero__avatar-picture ds-hero__avatar-picture--light">
              <source
                media="(min-width: 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-avatar-light.webp"
                alt=""
                width={320}
                height={160}
                loading="lazy"
                className="ds-hero__avatar"
              />
            </picture>
            <picture className="ds-picture ds-hero__avatar-picture ds-hero__avatar-picture--dark">
              <source
                media="(min-width: 64em)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              />
              <img
                src="/images/daniel-steigerwald-avatar-dark.webp"
                alt=""
                width={320}
                height={160}
                loading="lazy"
                className="ds-hero__avatar"
              />
            </picture>
          </span>
          <span className="ds-hero__byline-text">
            Založil a píše <strong className="ds-body--ink">Daniel Steigerwald</strong>
          </span>
        </p>
      </section>

      {/* Latest news – compact 3-row strip above Publikace */}
      <aside aria-label="Co je nového" className="ds-latest">
        {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none */}
        <ol role="list" className="ds-latest__list">
          {latestNews.map((item) => (
            <li key={item.id} className="ds-latest__row">
              <span className="ds-latest__meta ds-bl">
                <time dateTime={item.isoDate}>{formatCzechDate(item.isoDate)}</time>
                <span aria-hidden="true">&#160;/ </span>
                <span className={item.isCorrection ? "ds-meta__accent" : "ds-meta__muted"}>
                  {item.kind}
                </span>
              </span>
              {item.isExternal ? (
                <ExternalLink href={item.href} className="ds-title-link ds-latest__title ds-bl">
                  {item.titlePrefix && <>{item.titlePrefix}: </>}
                  {item.titleLang ? <span lang={item.titleLang}>{item.title}</span> : item.title}
                </ExternalLink>
              ) : (
                <a href={item.href} className="ds-title-link ds-latest__title ds-bl">
                  {item.titlePrefix && <>{item.titlePrefix}: </>}
                  {item.titleLang ? <span lang={item.titleLang}>{item.title}</span> : item.title}
                </a>
              )}
            </li>
          ))}
        </ol>
        <a href="/novinky" className="ds-action-link ds-latest__all ds-bl">
          Všechny novinky&#160;<span aria-hidden="true">→</span>
        </a>
      </aside>

      {/* Publikace – flagship pillars of Dekonstrukce státu */}
      <section id="publikace" className="ds-section">
        <div className="ds-section__head ds-section__head--ruled">
          <div>
            <h2 className="ds-h2">Publikace</h2>
            <p className="ds-body">Hlavní programové a výzkumné texty Dekonstrukce státu.</p>
          </div>
          <a href="/publikace" className="ds-action-link ds-bl">
            Všechny publikace <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="ds-stack-1">
          {/* Flagship 1: Daňová reforma – side-by-side 6+6 grid columns on desktop */}
          <article className="ds-card ds-card--flagship">
            <div className="ds-card__body">
              <div>
                <div className="ds-meta">
                  <span className="ds-meta__accent">Publikace</span>
                </div>
                <h3 className="ds-h2">
                  <a href="/danova-reforma" className="ds-title-link">
                    Daňová reforma podle Dekonstrukce státu
                  </a>
                </h3>
                <p className="ds-body">
                  <DanovaReformaLead />
                </p>
              </div>

              <div className="ds-card__actions">
                <a href="/danova-reforma" className="ds-card__action-primary ds-bl">
                  Číst publikaci <span aria-hidden="true">→</span>
                </a>
                <a href="/danova-reforma/doplneni" className="ds-card__action-secondary ds-bl">
                  Doplnění #1–#10
                </a>
                <a href="/danova-reforma/vyzkum" className="ds-card__action-secondary ds-bl">
                  Studie (01–
                  {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})
                </a>
                <a href={CINEMA_PATH} className="ds-card__action-secondary ds-bl">
                  Film (2:48)
                </a>
              </div>
            </div>

            <a href="/danova-reforma" className="ds-banner-link" aria-hidden="true" tabIndex={-1}>
              <Image
                src="/images/danova-reforma-header.webp"
                alt="Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici"
                width={1600}
                height={640}
                loading="eager"
                className="ds-banner-img"
              />
            </a>

            <div className="ds-card__companion">
              <div className="ds-card__companion-copy">
                <div className="ds-meta">
                  <span className="ds-meta__accent">Implementace pro Česko</span>
                </div>
                <p className="ds-body">
                  <Cz>
                    Jak čistý model přenést do Česka: sedm čísel a kalkulačka na datech MF&#160;ČR a
                    ČSÚ, která spočítá dopad na rozpočet, {CANONICAL_HOUSEHOLDS.length}
                    &#160;domácností i váš příjem.
                  </Cz>
                </p>
              </div>
              <a href="/danova-reforma/implementace" className="ds-card__action-primary ds-bl">
                Číst implementaci&#160;<span aria-hidden="true">→</span>
              </a>
            </div>
          </article>

          {/* Flagship 2: Manifest (understated draft status) */}
          <article className="ds-card ds-card--row">
            <div className="ds-card--row__copy">
              <div className="ds-meta">
                <span className="ds-meta__muted">Základní program</span>
                <span aria-hidden="true">/</span>
                <span>Pracovní návrh&#160;·&#160;2020</span>
              </div>
              <h3 className="ds-h2">
                <a href="/manifest" className="ds-title-link">
                  Manifest dekonstrukce státu
                </a>
              </h3>
              <p className="ds-body">
                Proč se stát nedá řídit jedním volebním hlasem, komu stát doopravdy patří a jak jeho
                agendy postupně vrátit občanům.
              </p>
            </div>
            <a href="/manifest" className="ds-card__action-primary ds-bl">
              Číst manifest <span aria-hidden="true">→</span>
            </a>
          </article>
        </div>
      </section>

      {/* Blog – compact pointer to essays, forensic audits & fact-checks */}
      <section id="blog" className="ds-section ds-section--ruled">
        <div className="ds-section__head ds-home-blog__head">
          <div>
            <h2 className="ds-h2">Blog</h2>
            <p className="ds-body">
              Eseje, forenzní pitvy cizích studií a fact-checky k aktuálním návrhům.
            </p>
          </div>
          <div className="ds-section__head-actions">
            <a href="/blog" className="ds-action-link ds-bl">
              Vše na blogu ({BLOG_FEED.length}) <span aria-hidden="true">→</span>
            </a>
            <a href="/rss.xml" className="ds-action-link ds-action-link--muted ds-bl">
              RSS
            </a>
          </div>
        </div>
      </section>

      {/* Kniha & odkazy – 12-column grid split (7 + 5 cols) */}
      <section className="ds-section ds-section--ruled">
        <div className="ds-grid">
          <div className="ds-book-col">
            <div className="ds-book-copy">
              <p className="ds-eyebrow">Kniha</p>
              <h2 className="ds-h2">Kniha Dekonstrukce státu</h2>
              <p className="ds-body">
                Rozpracovaný knižní projekt o složitosti státu a možnostech jeho postupné
                dekonstrukce – jednotlivé kapitoly a výzkumné podklady průběžně vycházejí otevřeně
                přímo tady na webu.
              </p>
              <p className="ds-body">
                <ExternalLink
                  href="https://www.startovac.cz/projekty/kniha-dekonstrukce-statu"
                  className="ds-link"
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
              className="ds-book-cover-link"
            >
              <Image
                src="/kniha.webp"
                alt="Obálka knihy Dekonstrukce státu – Daniel Steigerwald"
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
                <ExternalLink href="https://x.com/dekonstrukcecz" className="ds-links-list__a">
                  x.com/dekonstrukcecz
                </ExternalLink>
                <span className="ds-links-list__note">
                  <span className="ds-nowrap">–&#160;think&#8209;tank</span> (nové texty)
                </span>
              </li>
              <li className="ds-links-list__item ds-bl">
                <ExternalLink href="https://x.com/steidacz" className="ds-links-list__a">
                  x.com/steidacz
                </ExternalLink>
                <span className="ds-links-list__note">
                  <span className="ds-nowrap">–&#160;autor</span> (komentáře a diskuse)
                </span>
              </li>
              <li className="ds-links-list__item ds-bl">
                <ExternalLink
                  href="https://github.com/steida/dekonstrukcestatu"
                  className="ds-links-list__a"
                >
                  github.com/steida/dekonstrukcestatu
                </ExternalLink>
                <span className="ds-links-list__note">
                  <span className="ds-nowrap">–&#160;otevřené</span> zdrojové texty
                </span>
              </li>
              <li className="ds-links-list__item ds-bl">
                <a href="/rss.xml" className="ds-links-list__a">
                  RSS kanál
                </a>
                <span className="ds-links-list__note">
                  <span className="ds-nowrap">–&#160;odběr</span> novinek
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Podpora – compact CTA linking to dedicated /podpora page */}
      <section id="podpora" className="ds-section ds-section--strong">
        <div className="ds-cta-box">
          <div className="ds-cta-box__copy">
            <p className="ds-eyebrow">Dobrovolná podpora</p>
            <h2 className="ds-h2">Podpořte nezávislý výzkum</h2>
            <p className="ds-body">
              Dekonstrukce státu funguje bez jakýchkoli peněz od státu (dotací, grantů ani státních
              zakázek). Pokud vám texty a analýzy dávají smysl, můžete mou práci podpořit
              dobrovolným příspěvkem.
            </p>
          </div>
          <a href="/podpora" className="ds-btn">
            Podpořit mou práci <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
