import { Fragment, type FC, type ReactNode } from "react";
import { czechNbsp } from "@/lib/czech-typography";

interface ArticleHeaderProps {
  rubric: string;
  title: string;
  /** Optional items rendered before the date (e.g. author name or page count). */
  leadingMeta?: (string | false | null | undefined)[];
  date: string;
  isoDate: string;
  /** Optional prefix before `<time>`, e.g. `"Aktualizováno"`. */
  datePrefix?: string;
  readingMinutes?: number;
}

export const ArticleHeader: FC<ArticleHeaderProps> = ({
  rubric,
  title,
  leadingMeta = [],
  date,
  isoDate,
  datePrefix,
  readingMinutes,
}) => {
  const timeEl = <time dateTime={isoDate}>{czechNbsp(date)}</time>;
  const dateEl = datePrefix ? (
    <span>
      {datePrefix} {timeEl}
    </span>
  ) : (
    timeEl
  );

  const restItems: ReactNode[] = [
    ...leadingMeta
      .filter((item): item is string => Boolean(item))
      .map((item) => <span key={item}>{item}</span>),
    dateEl,
    ...(readingMinutes !== undefined
      ? [
          <span key="reading-time">
            cca{"\u00A0"}
            {readingMinutes}
            {"\u00A0"}min{"\u00A0"}čtení
          </span>,
        ]
      : []),
  ];

  return (
    <header className="ds-article-head">
      <div className="ds-meta">
        <span className="ds-meta__accent">{czechNbsp(rubric)}</span>
        {/* A real space keeps the rubric apart where the flex gap does not
            apply (no :has() support, reader modes, plain text); white space
            between flex items is not rendered. */}{" "}
        <span className="ds-meta__rest">
          {restItems.map((item, index) => (
            <Fragment key={index}>
              {index > 0 && (
                <>
                  {/* The visual "/" is hidden from screen readers, so they
                      get a comma instead of words running together. */}
                  <span className="sr-only">, </span>
                  <span aria-hidden="true">/</span>
                </>
              )}
              {item}
            </Fragment>
          ))}
        </span>
      </div>
      <h1 className="ds-h1">{czechNbsp(title)}</h1>
    </header>
  );
};
