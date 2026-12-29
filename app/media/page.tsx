import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Image from "next/image";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { SiteLink } from "@/components/SiteLink";
import { CINEMA_ASSETS, CINEMA_PATH } from "@/lib/cinema";
import { getStaticPageMeta } from "@/lib/documents";
import { CURATED_MEDIA, UPCOMING_TALKS } from "@/lib/media";
import { buildStaticPageMetadata } from "@/lib/metadata";
import {
  KEYNES_VS_HAYEK_PATH,
  VIDEO_KEYNES_HAYEK_1,
  videoAssetUrl,
} from "@/lib/videos";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, sizes } from "@/styles/tokens.stylex";

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/media"),
);

const styles = stylex.create({
  film: {
    display: "grid",
    gridTemplateColumns: {
      default: "1fr",
      "@media (width > 34em)": "min(27%, 10rlh) minmax(0, 1fr)",
    },
    alignItems: "start",
    columnGap: sizes["--ds-card-pad"],
    paddingBlock: sizes["--v-1"],
  },
  filmThumb: {
    display: "block",
    width: "100%",
    height: sizes["--v-4"],
    overflow: "hidden",
  },
  filmTitle: {
    color: {
      default: colors["--accent"],
      [stylex.when.ancestor(":active")]: colors["--accent-hover"],
    },
    transition: "color 150ms ease, text-decoration-color 150ms ease",
  },
});

export default function MediaPage() {
  const page = (
    <div {...stylex.props(layout.page)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Média", path: "/media" },
        ]}
      />

      <PageHeader
        eyebrow="Vybraná vystoupení"
        title={<>Média, rozhovory a&nbsp;přednášky</>}
        lead="Výběr debat, rozhovorů a přednášek k tématům Dekonstrukce státu – složitost státu, daňová jednoduchost, demonopolizace a zdravé peníze."
      />

      <section id="kino" {...stylex.props(layout.sectionCompact)}>
        <SectionHead title={<>Kino a&nbsp;video</>} />
        <div
          {...stylex.props(list.stream, list.streamNoTop, list.streamPlainEnd)}
        >
          <a
            href={CINEMA_PATH}
            {...stylex.props(
              list.streamItem,
              styles.film,
              stylex.defaultMarker(),
            )}
          >
            <span data-grid="media-thumb" {...stylex.props(styles.filmThumb)}>
              <Image
                src={`${CINEMA_ASSETS}/nahledy/koruna.webp`}
                width={600}
                height={300}
                unoptimized
                alt=""
                {...stylex.props(layout.fillImage)}
              />
            </span>
            <div>
              <p data-grid="meta" {...stylex.props(text.meta)}>
                Filmová satira · 9 scén · 2:48
              </p>
              <h3
                {...stylex.props(
                  text.h3,
                  text.headingAfterMeta,
                  hover.underlineInLink,
                  styles.filmTitle,
                )}
              >
                Daně na dvě pohlednice <span aria-hidden="true">→</span>
              </h3>
            </div>
          </a>
          <a
            href={KEYNES_VS_HAYEK_PATH}
            {...stylex.props(
              list.streamItem,
              styles.film,
              stylex.defaultMarker(),
            )}
          >
            <span data-grid="media-thumb" {...stylex.props(styles.filmThumb)}>
              <Image
                src={videoAssetUrl(
                  VIDEO_KEYNES_HAYEK_1.slug,
                  VIDEO_KEYNES_HAYEK_1.poster,
                )}
                width={640}
                height={360}
                unoptimized
                alt=""
                {...stylex.props(layout.fillImage)}
              />
            </span>
            <div>
              <p data-grid="meta" {...stylex.props(text.meta)}>
                Ekonomická klasika · EconStories · 2 díly · 15:00
              </p>
              <h3
                {...stylex.props(
                  text.h3,
                  text.headingAfterMeta,
                  hover.underlineInLink,
                  styles.filmTitle,
                )}
              >
                Keynes vs. Hayek <span aria-hidden="true">→</span>
              </h3>
            </div>
          </a>
        </div>
      </section>

      {UPCOMING_TALKS.length > 0 && (
        <section id="nadchazejici" {...stylex.props(layout.sectionCompact)}>
          <SectionHead
            title="Nadcházející přednášky"
            note={<>{UPCOMING_TALKS.length} v&nbsp;přípravě</>}
          />

          <div
            {...stylex.props(
              list.stream,
              list.streamNoTop,
              list.streamPlainEnd,
            )}
          >
            {UPCOMING_TALKS.map((talk) => (
              <article
                key={talk.id}
                id={talk.id}
                {...stylex.props(list.streamItem)}
              >
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <span {...stylex.props(text.metaAccent)}>{talk.label}</span>
                  <span aria-hidden="true" {...stylex.props(meta.separator)}>
                    /
                  </span>
                  <span>{talk.whenWhere}</span>
                </div>
                <h3 {...stylex.props(text.h3, text.headingAfterMeta)}>
                  {talk.title}
                </h3>
                <p {...stylex.props(text.body)}>{talk.annotation}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHead
          title={<>Záznamy a&nbsp;rozhovory</>}
          note={<>{CURATED_MEDIA.length} záznamů</>}
        />

        <ol {...stylex.props(list.stream, list.streamNoTop)}>
          {CURATED_MEDIA.map((item, index) => (
            <li key={item.href} {...stylex.props(list.numberedItem)}>
              <span {...stylex.props(text.bl, list.numberedItemNum)}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div {...stylex.props(list.numberedItemBody)}>
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <span {...stylex.props(text.metaAccent)}>{item.outlet}</span>
                  <span aria-hidden="true" {...stylex.props(meta.separator)}>
                    /
                  </span>
                  <time dateTime={item.dateIso}>{item.date}</time>
                </div>
                <h3 {...stylex.props(text.h3, text.headingAfterMeta)}>
                  <ExternalLink href={item.href} style={link.title}>
                    <span lang={item.titleLang}>{item.title}</span>
                  </ExternalLink>
                </h3>
                {(item.note || item.extras) && (
                  <p {...stylex.props(text.body)}>
                    {item.note}
                    {item.note && item.extras && " "}
                    {item.extras?.map((extra, idx) => (
                      <span key={extra.href}>
                        {idx > 0 && " · "}
                        <SiteLink
                          href={extra.href}
                          ariaLabel={extra.ariaLabel}
                          style={
                            extra.subtle ? link.title : [link.base, link.ink]
                          }
                        >
                          {extra.label}
                        </SiteLink>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section {...stylex.props(layout.section)}>
        <aside
          aria-label="Pozvání do médií a na přednášky"
          data-grid="cta-box"
          {...stylex.props(tile.cta)}
        >
          <div>
            <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
              Pozvání do médií a na přednášky
            </p>
            <p {...stylex.props(text.body)}>
              Chcete mě pozvat do podcastu, na debatu nebo na přednášku? Napište
              mi na{" "}
              <a
                href="mailto:info@dekonstrukcestatu.cz"
                {...stylex.props(link.base, link.mono)}
              >
                info@
                <wbr />
                dekonstrukcestatu.cz
              </a>{" "}
              nebo se podívejte na připravené okruhy a bio v Press Kitu.
            </p>
          </div>
          <a
            href="/o-autorovi#press-kit"
            data-grid="btn"
            {...stylex.props(button.primary, button.primaryCta)}
          >
            O autorovi &amp; Press Kit{" "}
            <span aria-hidden="true" {...stylex.props(button.arrow)}>
              →
            </span>
          </a>
        </aside>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
