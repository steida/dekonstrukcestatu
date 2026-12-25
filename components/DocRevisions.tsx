import * as stylex from "@stylexjs/stylex";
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
import { SectionHead } from "./SectionHead";
import { ExternalLink } from "./ExternalLink";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    marginBlockStart: sizes["--v-2"],
  },
});

export interface DocHistoryLink {
  readonly label: string;
  readonly href: string;
}

interface DocRevisionsProps {
  url: SitePath;
  /** Repo-relative path (e.g. `"app/danova-reforma/content.md"` or `"app/manifest/page.tsx"`) used to build the GitHub commit history link. */
  filePath?: string;
  /** Custom GitHub history links when a page spans multiple source files (e.g. Implementace). */
  historyLinks?: readonly DocHistoryLink[];
}

export const DocRevisions: FC<DocRevisionsProps> = ({
  url,
  filePath,
  historyLinks,
}) => {
  const revisions = getRevisionsForUrl(url);
  if (revisions.length === 0) return null;

  const hasExplicitFileHistory =
    Boolean(filePath) && !(historyLinks && historyLinks.length > 0);
  const resolvedHistoryLinks: readonly DocHistoryLink[] =
    historyLinks && historyLinks.length > 0
      ? historyLinks
      : filePath
        ? [{ label: "GitHubu", href: getGithubFileHistoryUrl(filePath) }]
        : [{ label: "GitHubu", href: `${GITHUB_REPO_URL}/commits/main` }];

  return (
    <Cz>
      <section
        id="zmeny"
        aria-labelledby="zmeny-nadpis"
        {...stylex.props(layout.sectionAnchor, styles.root)}
      >
        <SectionHead id="zmeny-nadpis" title="Změny">
          <a
            href="/novinky"
            {...stylex.props(text.bl, text.blLink, link.action)}
          >
            Všechny novinky <span aria-hidden="true">→</span>
          </a>
        </SectionHead>

        {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none */}
        <ol role="list" {...stylex.props(list.stream, list.streamNoTop)}>
          {revisions.map((rev) => {
            const localAnchor = getRevisionAnchorForUrl(rev, url);
            const titleHref = localAnchor
              ? `#${localAnchor}`
              : rev.target.url !== url
                ? formatRevisionTargetHref(rev.target)
                : undefined;
            return (
              <li key={rev.id} {...stylex.props(list.newsItem)}>
                <div data-grid="meta" {...stylex.props(text.meta)}>
                  <time dateTime={rev.isoDate}>
                    {formatCzechDate(rev.isoDate)}
                  </time>
                  <span aria-hidden="true" {...stylex.props(meta.separator)}>
                    /
                  </span>
                  <span
                    {...stylex.props(
                      rev.kind === "Oprava" ? text.metaAccent : text.metaMuted,
                    )}
                  >
                    {rev.kind}
                  </span>
                </div>
                <div {...stylex.props(list.newsItemBody)}>
                  <p {...stylex.props(text.bl, list.newsItemTitle)}>
                    {titleHref ? (
                      <a href={titleHref} {...stylex.props(link.title)}>
                        {rev.title}
                      </a>
                    ) : (
                      rev.title
                    )}
                  </p>
                  <p {...stylex.props(text.small, list.newsItemSummary)}>
                    {rev.summary}
                    {rev.issue !== undefined && (
                      <>
                        {" "}
                        <ExternalLink
                          href={`${GITHUB_REPO_URL}/issues/${rev.issue}`}
                          style={link.base}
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

        <p {...stylex.props(text.small, text.paragraphBelow)}>
          {resolvedHistoryLinks.length === 1 ? (
            <>
              {hasExplicitFileHistory
                ? "Historii úprav souboru najdete na "
                : "Historii úprav najdete na "}
              <ExternalLink
                href={resolvedHistoryLinks[0].href}
                style={link.base}
              >
                {resolvedHistoryLinks[0].label}
              </ExternalLink>
              .
            </>
          ) : (
            <>
              Historie na GitHubu:{" "}
              {resolvedHistoryLinks.map((historyLink, index) => (
                <Fragment key={historyLink.href}>
                  {index > 0 && <span aria-hidden="true"> · </span>}
                  <ExternalLink href={historyLink.href} style={link.base}>
                    {historyLink.label}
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
