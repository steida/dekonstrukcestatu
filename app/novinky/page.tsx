import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { formatCzechDate, getStaticPageMeta } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { getNewsFeed, groupNewsByMonth } from "@/lib/news";
import { GITHUB_REPO_URL, REVISIONS_LAUNCH_DATE } from "@/lib/revisions";

export const metadata: Metadata = buildStaticPageMetadata(getStaticPageMeta("/novinky"));

function formatRecordCount(count: number): string {
  if (count === 1) return "1 záznam";
  if (count >= 2 && count <= 4) return `${count} záznamy`;
  return `${count} záznamů`;
}

export default function NovinkyPage() {
  const items = getNewsFeed();
  const groups = groupNewsByMonth(items);

  const page = (
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Co je nového", path: "/novinky" },
        ]}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Přehled změn</p>
        <div className="ds-page-head__row">
          <h1 className="ds-h1">Co je nového</h1>
          <a href="/rss.xml" className="ds-btn-sm">
            RSS kanál
          </a>
        </div>
        <p className="ds-lead ds-lead--muted">
          Chronologický přehled nových textů, videí, aktualizací a věcných oprav napříč webem
          Dekonstrukce státu.
        </p>
        <p className="ds-small ds-news-note">
          Věcné aktualizace a opravy existujících textů zde eviduji od{" "}
          {formatCzechDate(REVISIONS_LAUNCH_DATE)} (dřívější úpravy a opravy probíhaly i před
          spuštěním této stránky). Úplnou historii všech změn najdete na{" "}
          <ExternalLink href={`${GITHUB_REPO_URL}/commits/main`} className="ds-link">
            GitHubu
          </ExternalLink>
          .
        </p>
      </header>

      {groups.map((group, groupIndex) => (
        <section
          key={group.key}
          className={groupIndex < groups.length - 1 ? "ds-section--compact" : undefined}
        >
          <div className="ds-group-head">
            <h2 className="ds-eyebrow">{group.label}</h2>
            <span className="ds-eyebrow ds-eyebrow--muted">
              {formatRecordCount(group.items.length)}
            </span>
          </div>

          {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none */}
          <ol role="list" className="ds-stream ds-stream--no-top">
            {group.items.map((item) => (
              <li key={item.id} id={item.id} className="ds-news-item ds-section-anchor">
                <div className="ds-meta">
                  <time dateTime={item.isoDate}>{formatCzechDate(item.isoDate)}</time>
                  <span aria-hidden="true">/</span>
                  <span className={item.isCorrection ? "ds-meta__accent" : "ds-meta__muted"}>
                    {item.kind}
                  </span>
                </div>
                <div className="ds-news-item__body">
                  <p className="ds-news-item__title ds-bl">
                    {item.isExternal ? (
                      <ExternalLink href={item.href} className="ds-title-link">
                        {item.titlePrefix && <>{item.titlePrefix}: </>}
                        {item.titleLang ? (
                          <span lang={item.titleLang}>{item.title}</span>
                        ) : (
                          item.title
                        )}
                      </ExternalLink>
                    ) : (
                      <a href={item.href} className="ds-title-link">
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
                    <p className="ds-small ds-news-item__summary">
                      {item.summary}
                      {item.issue !== undefined && (
                        <>
                          {" "}
                          <ExternalLink
                            href={`${GITHUB_REPO_URL}/issues/${item.issue}`}
                            className="ds-link"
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
