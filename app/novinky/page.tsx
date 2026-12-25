import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { formatCzechDate, getStaticPageMeta } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { getNewsFeed, groupNewsByMonth } from "@/lib/news";
import { GITHUB_REPO_URL, REVISIONS_LAUNCH_DATE } from "@/lib/revisions";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/novinky"),
);

function formatRecordCount(count: number): string {
  if (count === 1) return "1 záznam";
  if (count >= 2 && count <= 4) return `${count} záznamy`;
  return `${count} záznamů`;
}

export default function NovinkyPage() {
  const items = getNewsFeed();
  const groups = groupNewsByMonth(items);

  const page = (
    <div {...stylex.props(layout.page)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Co je nového", path: "/novinky" },
        ]}
      />

      <PageHeader
        eyebrow="Přehled změn"
        title="Co je nového"
        action={
          <a href="/rss.xml" data-grid="btn-sm" {...stylex.props(button.small)}>
            RSS kanál
          </a>
        }
        lead="Chronologický přehled nových textů, videí, aktualizací a věcných oprav napříč webem Dekonstrukce státu."
      >
        <p {...stylex.props(text.small, text.paragraphBelow)}>
          Věcné aktualizace a opravy existujících textů zde eviduji od{" "}
          {formatCzechDate(REVISIONS_LAUNCH_DATE)} (dřívější úpravy a opravy
          probíhaly i před spuštěním této stránky). Úplnou historii všech změn
          najdete na{" "}
          <ExternalLink
            href={`${GITHUB_REPO_URL}/commits/main`}
            style={link.base}
          >
            GitHubu
          </ExternalLink>
          .
        </p>
      </PageHeader>

      {groups.map((group, groupIndex) => (
        <section
          key={group.key}
          {...stylex.props(
            groupIndex < groups.length - 1 && layout.sectionCompact,
          )}
        >
          <SectionHead
            title={group.label}
            note={formatRecordCount(group.items.length)}
          />

          <ol
            // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none
            role="list"
            {...stylex.props(
              list.stream,
              list.streamNoTop,
              groupIndex < groups.length - 1 && list.streamPlainEnd,
            )}
          >
            {group.items.map((item) => (
              <li
                key={item.id}
                id={item.id}
                {...stylex.props(list.newsItem, layout.sectionAnchor)}
              >
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <time dateTime={item.isoDate}>
                    {formatCzechDate(item.isoDate)}
                  </time>
                  <span aria-hidden="true" {...stylex.props(meta.separator)}>
                    /
                  </span>
                  <span
                    {...stylex.props(
                      item.isCorrection ? text.metaAccent : text.metaMuted,
                    )}
                  >
                    {item.kind}
                  </span>
                </div>
                <div {...stylex.props(list.newsItemBody)}>
                  <p {...stylex.props(text.bl, list.newsItemTitle)}>
                    {item.isExternal ? (
                      <ExternalLink href={item.href} style={link.title}>
                        {item.titlePrefix && <>{item.titlePrefix}: </>}
                        {item.titleLang ? (
                          <span lang={item.titleLang}>{item.title}</span>
                        ) : (
                          item.title
                        )}
                      </ExternalLink>
                    ) : (
                      <a href={item.href} {...stylex.props(link.title)}>
                        {item.titlePrefix && <>{item.titlePrefix}: </>}
                        {item.titleLang ? (
                          <span lang={item.titleLang}>{item.title}</span>
                        ) : (
                          item.title
                        )}
                      </a>
                    )}
                  </p>
                  {item.summary && (
                    <p {...stylex.props(text.small, list.newsItemSummary)}>
                      {item.summary}
                      {item.issue !== undefined && (
                        <>
                          {" "}
                          <ExternalLink
                            href={`${GITHUB_REPO_URL}/issues/${item.issue}`}
                            style={link.base}
                          >
                            Issue #{item.issue}
                          </ExternalLink>
                        </>
                      )}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );

  return <Cz>{page}</Cz>;
}
