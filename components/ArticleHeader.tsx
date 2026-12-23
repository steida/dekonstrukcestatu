import { Fragment, type FC, type ReactNode } from "react";
import { formatCzechDate } from "@/lib/documents";
import type { PlainDateIso } from "@/lib/types";
import { Cz } from "./Cz";

interface ArticleHeaderProps {
  rubric: string;
  title: string;
  /** Optional short lead/perex rendered below the title inside the header. */
  lead?: ReactNode;
  /** Optional items rendered before the date (e.g. author name or page count). */
  leadingMeta?: readonly (string | false | null | undefined)[];
  isoDate: PlainDateIso;
  /** Optional substantive update date (`YYYY-MM-DD`, rendered when later than `isoDate`). */
  modifiedIsoDate?: PlainDateIso;
  /** Optional anchor href (e.g. `"#zmeny"`) linking to the document's revision history. */
  revisionsHref?: string;
  readingMinutes?: number;
}

const EMPTY_LEADING_META: readonly (string | false | null | undefined)[] = [];

export const ArticleHeader: FC<ArticleHeaderProps> = ({
  rubric,
  title,
  lead,
  leadingMeta = EMPTY_LEADING_META,
  isoDate,
  modifiedIsoDate,
  revisionsHref,
  readingMinutes,
}) => {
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
              <a href={revisionsHref} className="ds-meta__link">
                aktualizováno{" "}
                <time dateTime={modifiedIsoDate}>{formatCzechDate(modifiedIsoDate)}</time>
              </a>
            ) : (
              <span>
                aktualizováno{" "}
                <time dateTime={modifiedIsoDate}>{formatCzechDate(modifiedIsoDate)}</time>
              </span>
            ),
          },
        ]
      : revisionsHref
        ? [
            {
              key: "revisions",
              node: (
                <a href={revisionsHref} className="ds-meta__link">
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
    <header className="ds-article-head">
      <div className="ds-meta">
        <span className="ds-meta__accent">
          <Cz>{rubric}</Cz>
        </span>
        {/* A real space keeps the rubric apart where the flex gap does not
            apply (no :has() support, reader modes, plain text); white space
            between flex items is not rendered. */}{" "}
        <span className="ds-meta__rest">
          {restItems.map((item, index) => (
            <Fragment key={item.key}>
              {index > 0 && (
                <>
                  {/* The visual "/" is hidden from screen readers, so they
                      get a comma instead of words running together. */}
                  <span className="sr-only">, </span>
                  <span aria-hidden="true">/</span>
                </>
              )}
              {item.node}
            </Fragment>
          ))}
        </span>
      </div>
      <h1 className="ds-h1">
        <Cz>{title}</Cz>
      </h1>
      {lead && (
        <p className="ds-body">
          <Cz>{lead}</Cz>
        </p>
      )}
    </header>
  );
};
