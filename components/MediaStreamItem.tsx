import type { FC } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Cz } from "./Cz";
import type { MediaEntry } from "@/lib/media";

interface MediaStreamItemProps {
  item: MediaEntry;
  variant: "home" | "numbered";
  index?: number;
  headingAs?: "h2" | "h3";
}

export const MediaStreamItem: FC<MediaStreamItemProps> = ({ item, variant, index, headingAs }) => {
  const isHome = variant === "home";
  const Heading = headingAs ?? (isHome ? "h3" : "h2");
  const note = isHome ? (item.homeNote ?? item.note) : item.note;
  const extras = item.extras ?? [];

  const content = (
    <>
      <div className="ds-meta">
        <span className="ds-meta__accent">
          <Cz>{item.outlet}</Cz>
        </span>
        <span aria-hidden="true">/</span>
        <time dateTime={item.dateIso}>
          <Cz>{item.date}</Cz>
        </time>
      </div>
      <Heading className="ds-h3">
        <ExternalLink href={item.href} className="ds-title-link">
          <span lang={item.titleLang}>{item.titleLang ? item.title : <Cz>{item.title}</Cz>}</span>
        </ExternalLink>
      </Heading>
      {(note || extras.length > 0) && (
        <p className="ds-body">
          {note && <Cz>{note}</Cz>}
          {extras.length > 0 && (
            <>
              {note ? " " : ""}
              {extras.map((extra, idx) => (
                <span key={extra.href}>
                  {idx > 0 && " · "}
                  <ExternalLink href={extra.href} className="ds-link">
                    <Cz>{extra.label}</Cz>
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
