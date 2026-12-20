import type { FC } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Cz } from "./Cz";
import type { MediaEntry } from "@/lib/media";

interface MediaStreamItemProps {
  item: MediaEntry;
  index: number;
  headingAs?: "h2" | "h3";
}

export const MediaStreamItem: FC<MediaStreamItemProps> = ({ item, index, headingAs = "h2" }) => {
  const Heading = headingAs;
  const note = item.note;
  const extras = item.extras ?? [];

  return (
    <li className="ds-numbered-item">
      <span className="ds-numbered-item__num ds-bl">{String(index + 1).padStart(2, "0")}</span>
      <div className="ds-numbered-item__body">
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
      </div>
    </li>
  );
};
