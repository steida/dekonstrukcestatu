import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BlogStreamItem } from "@/components/BlogStreamItem";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import { HeroHeading } from "@/components/HeroHeading";
import { AUTHOR_PERSON_LD, JsonLd, ORGANIZATION_LD, WEBSITE_LD } from "@/components/JsonLd";
import { MediaStreamItem } from "@/components/MediaStreamItem";
import { BLOG_FEED } from "@/lib/blog-feed";
import { getStaticPageMeta, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { FEATURED_MEDIA } from "@/lib/media";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";

export const metadata: Metadata = buildStaticPageMetadata(getStaticPageMeta("/"));

export default function HomePage() {
  const implementaceMeta = getStaticPageMeta("/danova-reforma/implementace");
  const implementaceDate = implementaceMeta.modifiedDate ?? implementaceMeta.date;
  const implementaceIsoDate = implementaceMeta.modifiedIsoDate ?? implementaceMeta.isoDate;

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

        <Link
          href="/o-autorovi"
          className="ds-hero__portrait-link"
          aria-label="Daniel Steigerwald – O autorovi a Press Kit"
        >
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
        </Link>

        <p className="ds-body ds-hero__byline">
          <Link
            href="/o-autorovi"
            className="ds-hero__avatar-link"
            aria-hidden="true"
            tabIndex={-1}
          >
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
          </Link>
          <span>
            Založil a píše <strong className="ds-body--ink">Daniel Steigerwald</strong>
            {" – "}
            <Link href="/o-autorovi" className="ds-link">
              O autorovi &amp; Press Kit&#160;
              <span aria-hidden="true">→</span>
            </Link>
          </span>
        </p>
      </section>

      {/* Publikace – flagship pillars of Dekonstrukce státu */}
      <section id="publikace" className="ds-section">
        <div className="ds-section__head ds-section__head--ruled">
          <div>
            <h2 className="ds-h2">Publikace</h2>
            <p className="ds-body">Hlavní programové a výzkumné texty Dekonstrukce státu.</p>
          </div>
          <Link href="/publikace" className="ds-action-link ds-bl">
            Všechny publikace <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="ds-stack-1">
          {/* Flagship 1: Daňová reforma – side-by-side 6+6 grid columns on desktop */}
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
                  Dvě pohlednice, dva parametry (<strong>X</strong> a <strong>Y %</strong>). Jak by
                  vypadal nejméně škodlivý daňový systém odolný vůči bipolární poruše státu – od
                  modelu Halla a Rabushky až po ankap okénko.
                </p>
              </div>

              <div className="ds-card__actions">
                <Link href="/danova-reforma" className="ds-card__action-primary ds-bl">
                  Číst publikaci <span aria-hidden="true">→</span>
                </Link>
                <Link href="/danova-reforma/doplneni" className="ds-card__action-secondary ds-bl">
                  Doplnění #1–#10
                </Link>
                <Link href="/danova-reforma/vyzkum" className="ds-card__action-secondary ds-bl">
                  Studie (01–
                  {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})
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
                alt="Daňová reforma podle Dekonstrukce státu – Pošlete finančáku pohlednici"
                width={1600}
                height={640}
                loading="eager"
                className="ds-banner-img"
              />
            </Link>

            <div className="ds-card__companion">
              <div className="ds-card__companion-copy">
                <div className="ds-meta">
                  <span className="ds-meta__accent">Implementace pro Česko</span>
                  <span aria-hidden="true">/</span>
                  <time dateTime={implementaceIsoDate}>
                    <Cz>{implementaceDate}</Cz>
                  </time>
                </div>
                <p className="ds-body">
                  <Cz>
                    Jak čistý model přenést do reálného Česka uprostřed EU: sedm čísel a kalkulačka
                    na datech MF&#160;ČR a ČSÚ, která spočítá dopad na rozpočet,{" "}
                    {CANONICAL_HOUSEHOLDS.length}
                    &#160;domácností i váš příjem.
                  </Cz>
                </p>
              </div>
              <Link href="/danova-reforma/implementace" className="ds-card__action-primary ds-bl">
                Číst implementaci&#160;<span aria-hidden="true">→</span>
              </Link>
            </div>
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
                Proč se stát nedá řídit jedním volebním hlasem, komu stát doopravdy patří a jak jeho
                agendy postupně vrátit občanům.
              </p>
            </div>
            <Link href="/manifest" className="ds-card__action-primary ds-bl">
              Číst manifest <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      {/* Blog – editorial stream for essays, audits & commentaries */}
      <section id="blog" className="ds-section ds-section--ruled">
        <div className="ds-section__head">
          <div>
            <h2 className="ds-h2">Blog</h2>
            <p className="ds-body">
              Eseje, forenzní pitvy cizích studií a komentáře k aktuálním návrhům.
            </p>
          </div>
          <div className="ds-section__head-actions">
            <Link href="/blog" className="ds-action-link ds-bl">
              Vše na blogu <span aria-hidden="true">→</span>
            </Link>
            {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- Static XML feed in public/, not a Next.js route */}
            <a href="/rss.xml" className="ds-action-link ds-action-link--muted ds-bl">
              RSS
            </a>
          </div>
        </div>

        <ul className="ds-stream">
          {BLOG_FEED.map((entry) => (
            <BlogStreamItem key={entry.doc.url} entry={entry} variant="home" />
          ))}
        </ul>
      </section>

      {/* Rozhovory a přednášky – Curated TOP 6 */}
      <section className="ds-section ds-section--ruled">
        <div className="ds-section__head">
          <h2 className="ds-h2">Rozhovory a přednášky</h2>
          <Link href="/media" className="ds-action-link ds-bl">
            Všechna vystoupení <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="ds-stream">
          {FEATURED_MEDIA.map((item) => (
            <MediaStreamItem key={item.href} item={item} variant="home" />
          ))}
        </ul>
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
              aria-label="Kniha Dekonstrukce státu na Startovači (otevře se v novém okně)"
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
                {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- Static XML feed in public/, not a Next.js route */}
                <a href="/rss.xml" className="ds-links-list__a">
                  RSS kanál
                </a>
                <span className="ds-links-list__note">
                  <span className="ds-nowrap">–&#160;odběr</span> nových textů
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
          <Link href="/podpora" className="ds-btn">
            Podpořit mou práci <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
