import { Fragment, type FC } from "react";
import { formatCzechDate } from "@/lib/documents";
import {
  formatRevisionTargetHref,
  getGithubFileHistoryUrl,
  getRevisionAnchorForUrl,
  getRevisionsForUrl,
  GITHUB_REPO_URL,
} from "@/lib/revisions";
import type { SitePath } from "@/lib/types";
import { Cz } from "./Cz";
import { ExternalLink } from "./ExternalLink";

export interface DocHistoryLink {
  readonly label: string;
  readonly href: string;
}

interface DocRevisionsProps {
  url: SitePath;
  /** Repo-relative path (e.g. `doc.filePath` or `"app/manifest/page.tsx"`) used to build the GitHub commit history link. */
  filePath?: string;
  /** Custom GitHub history links when a page spans multiple source files (e.g. Implementace). */
  historyLinks?: readonly DocHistoryLink[];
}

export const DocRevisions: FC<DocRevisionsProps> = ({ url, filePath, historyLinks }) => {
  const revisions = getRevisionsForUrl(url);
  if (revisions.length === 0) return null;

  const hasExplicitFileHistory = Boolean(filePath) && !(historyLinks && historyLinks.length > 0);
  const resolvedHistoryLinks: readonly DocHistoryLink[] =
    historyLinks && historyLinks.length > 0
      ? historyLinks
      : filePath
        ? [{ label: "GitHubu", href: getGithubFileHistoryUrl(filePath) }]
        : [{ label: "GitHubu", href: `${GITHUB_REPO_URL}/commits/main` }];

  return (
    <Cz>
      <section id="zmeny" aria-labelledby="zmeny-nadpis" className="ds-revisions ds-section-anchor">
        <div className="ds-group-head">
          <h2 id="zmeny-nadpis" className="ds-eyebrow">
            Změny
          </h2>
          <a href="/novinky" className="ds-action-link ds-bl">
            Všechny novinky <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none */}
        <ol role="list" className="ds-stream ds-stream--no-top">
          {revisions.map((rev) => {
            const localAnchor = getRevisionAnchorForUrl(rev, url);
            const titleHref = localAnchor
              ? `#${localAnchor}`
              : rev.target.url !== url
                ? formatRevisionTargetHref(rev.target)
                : undefined;
            return (
              <li key={rev.id} className="ds-news-item">
                <div className="ds-meta">
                  <time dateTime={rev.isoDate}>{formatCzechDate(rev.isoDate)}</time>
                  <span aria-hidden="true">/</span>
                  <span className={rev.kind === "Oprava" ? "ds-meta__accent" : "ds-meta__muted"}>
                    {rev.kind}
                  </span>
                </div>
                <div className="ds-news-item__body">
                  <p className="ds-news-item__title ds-bl">
                    {titleHref ? (
                      <a href={titleHref} className="ds-title-link">
                        {rev.title}
                      </a>
                    ) : (
                      rev.title
                    )}
                  </p>
                  <p className="ds-small ds-news-item__summary">
                    {rev.summary}
                    {rev.issue !== undefined && (
                      <>
                        {" "}
                        <ExternalLink
                          href={`${GITHUB_REPO_URL}/issues/${rev.issue}`}
                          className="ds-link"
                        >
                          Issue #{rev.issue}
                        </ExternalLink>
                      </>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="ds-small ds-revisions__foot">
          {resolvedHistoryLinks.length === 1 ? (
            <>
              {hasExplicitFileHistory
                ? "Historii úprav souboru najdete na "
                : "Historii úprav najdete na "}
              <ExternalLink href={resolvedHistoryLinks[0].href} className="ds-link">
                {resolvedHistoryLinks[0].label}
              </ExternalLink>
              .
            </>
          ) : (
            <>
              Historie na GitHubu:{" "}
              {resolvedHistoryLinks.map((link, index) => (
                <Fragment key={link.href}>
                  {index > 0 && <span aria-hidden="true"> · </span>}
                  <ExternalLink href={link.href} className="ds-link">
                    {link.label}
                  </ExternalLink>
                </Fragment>
              ))}
              .
            </>
          )}
        </p>
      </section>
    </Cz>
  );
};
