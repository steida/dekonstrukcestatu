import type { FC } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { czechNbsp } from "@/lib/czech-typography";
import type { MediaEntry } from "@/lib/media";

interface MediaStreamItemProps {
  item: MediaEntry;
  variant: "home" | "numbered";
  index?: number;
}

export const MediaStreamItem: FC<MediaStreamItemProps> = ({
  item,
  variant,
  index,
}) => {
  const isHome = variant === "home";
  const Heading = isHome ? "h3" : "h2";
  const note = isHome ? (item.homeNote ?? item.note) : item.note;
  const extras = item.extras ?? [];

  const content = (
    <>
      <div className="ds-meta">
        <span className="ds-meta__accent">{czechNbsp(item.outlet)}</span>
        <span aria-hidden="true">/</span>
        <time dateTime={item.dateIso}>{czechNbsp(item.date)}</time>
      </div>
      <Heading className="ds-h3">
        <ExternalLink href={item.href} className="ds-title-link">
          <span lang={item.titleLang}>
            {item.titleLang ? item.title : czechNbsp(item.title)}
          </span>
        </ExternalLink>
      </Heading>
      {(note || extras.length > 0) && (
        <p className="ds-body">
          {note && czechNbsp(note)}
          {extras.length > 0 && (
            <>
              {note ? " " : ""}
              {extras.map((extra, idx) => (
                <span key={extra.href}>
                  {idx > 0 && " · "}
                  <ExternalLink href={extra.href} className="ds-link">
                    {czechNbsp(extra.label)}
                  </ExternalLink>
                </span>
              ))}
            </>
          )}
        </p>
      )}
    </>
  );

  if (!isHome) {
    return (
      <li className="ds-numbered-item">
        <span className="ds-numbered-item__num ds-bl">
          {String((index ?? 0) + 1).padStart(2, "0")}
        </span>
        <div className="ds-numbered-item__body">{content}</div>
      </li>
    );
  }

  return <li className="ds-stream__item">{content}</li>;
};
