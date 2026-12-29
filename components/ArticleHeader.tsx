import * as stylex from "@stylexjs/stylex";
import { Fragment, type FC, type ReactNode } from "react";
import { type DocMeta, formatCzechDate } from "@/lib/documents";
import { getRevisionsForUrl } from "@/lib/revisions";
import { Cz } from "./Cz";
import { ruled } from "@/styles/layout";
import { link } from "@/styles/link";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  // Its rule ends where the text ends; code, CTA cards and figures are the only wider elements.
  root: {
    maxWidth: sizes["--ds-measure"],
    paddingBlockEnd: sizes["--v-1"],
    marginBlockEnd: {
      default: sizes["--v-1"],
      // The table of contents follows.
      ":has(+ details)": "0.5rlh",
    },
  },
  rootEssay: {
    marginInline: "auto",
  },
  lead: {
    marginBlockStart: sizes["--v-1"],
  },
});

interface ArticleHeaderProps {
  doc: Pick<DocMeta, "url" | "title" | "isoDate" | "modifiedIsoDate">;
  rubric: string;
  /** Optional short lead/perex rendered below the title inside the header. */
  lead?: ReactNode;
  /** Optional items rendered before the date (e.g. author name or page count). */
  leadingMeta?: readonly (string | false | null | undefined)[];
  readingMinutes?: number;
  /** Standalone essay: the header is centered like the reading measure of its text. */
  essay?: boolean;
}

const EMPTY_LEADING_META: readonly (string | false | null | undefined)[] = [];

export const ArticleHeader: FC<ArticleHeaderProps> = ({
  doc: { url, title, isoDate, modifiedIsoDate },
  rubric,
  lead,
  leadingMeta = EMPTY_LEADING_META,
  readingMinutes,
  essay = false,
}) => {
  // `DocRevisions` below the text.
  const revisionsHref =
    getRevisionsForUrl(url).length > 0 ? "#zmeny" : undefined;
  const showUpdated = Boolean(modifiedIsoDate && modifiedIsoDate > isoDate);

  const restItems: { key: string; node: ReactNode }[] = [
    ...leadingMeta
      .filter((item): item is string => Boolean(item))
      .map((item) => ({ key: `meta-${item}`, node: <span>{item}</span> })),
    {
      key: "date",
      node: <time dateTime={isoDate}>{formatCzechDate(isoDate)}</time>,
    },
    ...(showUpdated && modifiedIsoDate
      ? [
          {
            key: "updated",
            node: revisionsHref ? (
              <a href={revisionsHref} {...stylex.props(link.base, meta.link)}>
                aktualizováno{" "}
                <time dateTime={modifiedIsoDate}>
                  {formatCzechDate(modifiedIsoDate)}
                </time>
              </a>
            ) : (
              <span>
                aktualizováno{" "}
                <time dateTime={modifiedIsoDate}>
                  {formatCzechDate(modifiedIsoDate)}
                </time>
              </span>
            ),
          },
        ]
      : revisionsHref
        ? [
            {
              key: "revisions",
              node: (
                <a href={revisionsHref} {...stylex.props(link.base, meta.link)}>
                  změny
                </a>
              ),
            },
          ]
        : []),
    ...(readingMinutes !== undefined
      ? [
          {
            key: "reading-time",
            node: (
              <span>
                cca{"\u00A0"}
                {readingMinutes}
                {"\u00A0"}min{"\u00A0"}čtení
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <header
      {...stylex.props(
        ruled.underStrong,
        styles.root,
        essay && styles.rootEssay,
      )}
    >
      <div data-grid="meta" {...stylex.props(text.meta, text.metaSplit)}>
        <span {...stylex.props(text.metaPart, text.metaAccent)}>
          <Cz>{rubric}</Cz>
        </span>
        {/* A real space keeps the rubric apart where the flex gap does not
            apply (reader modes, plain text); white space between flex items
            is not rendered. */}{" "}
        <span {...stylex.props(text.metaPart)}>
          {restItems.map((item, index) => (
            <Fragment key={item.key}>
              {index > 0 && (
                <>
                  {/* The visual "/" is hidden from screen readers, so they
                      get a comma instead of words running together. */}
                  <span {...stylex.props(text.srOnly, meta.spokenComma)}>
                    ,{" "}
                  </span>
                  <span aria-hidden="true" {...stylex.props(meta.separator)}>
                    /
                  </span>
                </>
              )}
              {item.node}
            </Fragment>
          ))}
        </span>
      </div>
      <h1 data-grid="h1" {...stylex.props(text.h1, text.headingAfterMeta)}>
        <Cz>{title}</Cz>
      </h1>
      {lead && (
        <p {...stylex.props(text.body, text.bodyMuted, styles.lead)}>
          <Cz>{lead}</Cz>
        </p>
      )}
    </header>
  );
};
