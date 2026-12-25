import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { BlogStreamItem } from "@/components/BlogStreamItem";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { BLOG_FEED } from "@/lib/blog-feed";
import {
  getStaticPageMeta,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_ESSAY,
} from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { media } from "@/styles/tokens.stylex";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";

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
          <BlogStreamItem key={entry.doc.url} entry={entry}>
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
          </BlogStreamItem>
        ))}
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
