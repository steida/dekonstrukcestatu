import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { MediaStreamItem } from "@/components/MediaStreamItem";
import { CINEMA_ASSETS, CINEMA_PATH } from "@/lib/cinema";
import { getStaticPageMeta } from "@/lib/documents";
import { CURATED_MEDIA, UPCOMING_TALKS } from "@/lib/media";
import { buildStaticPageMetadata } from "@/lib/metadata";
import styles from "./media.module.css";

export const metadata: Metadata = buildStaticPageMetadata(getStaticPageMeta("/media"));

export default function MediaPage() {
  const page = (
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Média", path: "/media" },
        ]}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Vybraná vystoupení</p>
        <h1 className="ds-h1">Média, rozhovory a&nbsp;přednášky</h1>
        <p className="ds-lead ds-lead--muted">
          Výběr debat, rozhovorů a přednášek k tématům Dekonstrukce státu – složitost státu, daňová
          jednoduchost, demonopolizace a zdravé peníze.
        </p>
      </header>

      <section id="kino" className="ds-section--compact">
        <div className="ds-group-head">
          <h2 className="ds-eyebrow">Kino a&nbsp;video</h2>
        </div>
        <Link href={CINEMA_PATH} className={styles.feature}>
          <span className={styles.thumb}>
            <Image
              src={`${CINEMA_ASSETS}/nahledy/koruna.webp`}
              width={600}
              height={300}
              unoptimized
              alt=""
            />
          </span>
          <div>
            <p className="ds-meta">Filmová satira · 9 scén · 2:48</p>
            <h3 className="ds-h3">
              Daně na dvě pohlednice <span aria-hidden="true">→</span>
            </h3>
          </div>
        </Link>
      </section>

      {UPCOMING_TALKS.length > 0 && (
        <section id="nadchazejici" className="ds-section--compact">
          <div className="ds-group-head">
            <h2 className="ds-eyebrow">Nadcházející přednášky</h2>
            <span className="ds-eyebrow ds-eyebrow--muted">
              {UPCOMING_TALKS.length} v&nbsp;přípravě
            </span>
          </div>

          <div className="ds-stream ds-stream--no-top">
            {UPCOMING_TALKS.map((talk) => (
              <article key={talk.id} id={talk.id} className="ds-stream__item">
                <div className="ds-meta">
                  <span className="ds-meta__accent">
                    <Cz>{talk.label}</Cz>
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>
                    <Cz>{talk.whenWhere}</Cz>
                  </span>
                </div>
                <h3 className="ds-h3">
                  <Cz>{talk.title}</Cz>
                </h3>
                <p className="ds-body">
                  <Cz>{talk.annotation}</Cz>
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="ds-group-head">
          <h2 className="ds-eyebrow">Záznamy a&nbsp;rozhovory</h2>
          <span className="ds-eyebrow ds-eyebrow--muted">{CURATED_MEDIA.length} záznamů</span>
        </div>

        <ol className="ds-stream ds-stream--no-top">
          {CURATED_MEDIA.map((item, index) => (
            <MediaStreamItem key={item.href} item={item} index={index} headingAs="h3" />
          ))}
        </ol>
      </section>

      <section className="ds-section">
        <aside aria-label="Pozvání do médií a na přednášky" className="ds-cta-box">
          <div className="ds-cta-box__copy">
            <p className="ds-eyebrow">Pozvání do médií a na přednášky</p>
            <p className="ds-body">
              Chcete mě pozvat do podcastu, na debatu nebo na přednášku? Napište mi na{" "}
              <a href="mailto:info@dekonstrukcestatu.cz" className="ds-link ds-link--mono">
                info@
                <wbr />
                dekonstrukcestatu.cz
              </a>{" "}
              nebo se podívejte na připravené okruhy a bio v Press Kitu.
            </p>
          </div>
          <Link href="/o-autorovi#press-kit" className="ds-btn">
            O autorovi &amp; Press Kit <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
