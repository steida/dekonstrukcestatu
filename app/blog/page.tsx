import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { BLOG_FEED } from "@/lib/blog-feed";
import {
  formatCzechDate,
  getStaticPageMeta,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_ESSAY,
} from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { media } from "@/styles/tokens.stylex";

const styles = stylex.create({
  chapters: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.mdToLg]: "repeat(2, minmax(0, 1fr))",
      [media.lg]: "repeat(3, minmax(0, 1fr))",
    },
  },
});

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/blog"),
);

export default function BlogPage() {
  const page = (
    <div {...stylex.props(layout.page)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />

      <PageHeader
        eyebrow="Eseje, audity a komentáře"
        title="Blog"
        style={layout.pageHeadBeforeList}
        action={
          <a href="/rss.xml" data-grid="btn-sm" {...stylex.props(button.small)}>
            RSS kanál
          </a>
        }
        lead={
          <>
            Průběžné eseje, forenzní pitvy cizích studií a fact-checky k
            aktuálním návrhům. Hlavní programové a výzkumné texty najdete v
            sekci{" "}
            <a href="/publikace" {...stylex.props(link.base)}>
              Publikace
            </a>
            .
          </>
        }
      />

      <div {...stylex.props(list.stream, list.streamNoTop)}>
        {BLOG_FEED.map((entry) => (
          <article key={entry.doc.url} {...stylex.props(list.streamItem)}>
            <div data-grid="meta" {...stylex.props(text.meta)}>
              <time dateTime={entry.doc.isoDate}>
                {formatCzechDate(entry.doc.isoDate)}
              </time>
              <span aria-hidden="true" {...stylex.props(meta.separator)}>
                /
              </span>
              <span {...stylex.props(text.metaAccent)}>
                {entry.doc.category}
              </span>
            </div>
            <h2
              {...stylex.props(
                text.h2,
                text.headingAfterMeta,
                list.streamItemH2,
              )}
            >
              <a href={entry.doc.url} {...stylex.props(link.title)}>
                {entry.doc.title}
              </a>
            </h2>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              {entry.doc.description}
            </p>
            <div {...stylex.props(list.streamLinks)}>
              <a
                href={entry.doc.url}
                {...stylex.props(text.bl, text.blLink, link.primary)}
              >
                {entry.primaryLabel} <span aria-hidden="true">→</span>
              </a>
              {entry.links?.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  {...stylex.props(text.bl, text.blLink, link.secondary)}
                >
                  {label}
                </a>
              ))}
            </div>
            {entry.doc === PITVA_PAQ_ESSAY && (
              <div {...stylex.props(layout.subblock)}>
                <p
                  data-grid="eyebrow"
                  {...stylex.props(text.eyebrow, text.eyebrowMuted)}
                >
                  Podkladový audit po kapitolách (01–
                  {String(PITVA_PAQ_CHAPTERS.length).padStart(2, "0")})
                </p>
                <ul {...stylex.props(tile.grid, styles.chapters)}>
                  {PITVA_PAQ_CHAPTERS.map((chapter) => (
                    <li key={chapter.url}>
                      <a
                        href={chapter.url}
                        data-grid="tile"
                        {...stylex.props(
                          tile.base,
                          tile.solo,
                          stylex.defaultMarker(),
                        )}
                      >
                        <div
                          data-grid="tile__title"
                          {...stylex.props(
                            text.bl,
                            tile.title,
                            tile.titleSolo,
                            tile.titleInLink,
                          )}
                        >
                          <span {...stylex.props(tile.code)}>
                            {chapter.code}
                          </span>
                          {chapter.shortTitle}
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
