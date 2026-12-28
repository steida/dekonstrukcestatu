import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Cz } from "./Cz";
import { SiteLink } from "./SiteLink";
import type { MediaEntry } from "@/lib/media";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";

interface MediaStreamItemProps {
  item: MediaEntry;
  index: number;
  headingAs?: "h2" | "h3";
}

export const MediaStreamItem: FC<MediaStreamItemProps> = ({
  item,
  index,
  headingAs = "h2",
}) => {
  const Heading = headingAs;
  const note = item.note;
  const extras = item.extras ?? [];

  return (
    <li {...stylex.props(list.numberedItem)}>
      <span {...stylex.props(text.bl, list.numberedItemNum)}>
        {String(index + 1).padStart(2, "0")}
      </span>
      <div {...stylex.props(list.numberedItemBody)}>
        <div data-grid="meta" {...stylex.props(text.meta)}>
          <span {...stylex.props(text.metaAccent)}>
            <Cz>{item.outlet}</Cz>
          </span>
          <span aria-hidden="true" {...stylex.props(meta.separator)}>
            /
          </span>
          <time dateTime={item.dateIso}>
            <Cz>{item.date}</Cz>
          </time>
        </div>
        <Heading {...stylex.props(text.h3, text.headingAfterMeta)}>
          <ExternalLink href={item.href} style={link.title}>
            <span lang={item.titleLang}>
              {item.titleLang ? item.title : <Cz>{item.title}</Cz>}
            </span>
          </ExternalLink>
        </Heading>
        {(note || extras.length > 0) && (
          <p {...stylex.props(text.body)}>
            {note && <Cz>{note}</Cz>}
            {extras.length > 0 && (
              <>
                {note ? " " : ""}
                {extras.map((extra, idx) => (
                  <span key={extra.href}>
                    {idx > 0 && " · "}
                    <SiteLink
                      href={extra.href}
                      ariaLabel={extra.ariaLabel}
                      style={extra.subtle ? link.title : [link.base, link.ink]}
                    >
                      <Cz>{extra.label}</Cz>
                    </SiteLink>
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
