import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import type { BlogFeedEntry } from "@/lib/blog-feed";
import { formatCzechDate } from "@/lib/documents";
import { Cz } from "./Cz";
import { link as linkStyles } from "@/styles/link";
import { list } from "@/styles/list";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";

interface BlogStreamItemProps {
  entry: BlogFeedEntry;
  children?: ReactNode;
}

export const BlogStreamItem: FC<BlogStreamItemProps> = ({
  entry,
  children,
}) => {
  const links = entry.links ?? [];

  return (
    <article {...stylex.props(list.streamItem)}>
      <div data-grid="meta" {...stylex.props(text.meta)}>
        <time dateTime={entry.doc.isoDate}>
          {formatCzechDate(entry.doc.isoDate)}
        </time>
        <span aria-hidden="true" {...stylex.props(meta.separator)}>
          /
        </span>
        <span {...stylex.props(text.metaAccent)}>
          <Cz>{entry.doc.category}</Cz>
        </span>
      </div>
      <h2 {...stylex.props(text.h2, text.headingAfterMeta, list.streamItemH2)}>
        <a href={entry.doc.url} {...stylex.props(linkStyles.title)}>
          <Cz>{entry.doc.title}</Cz>
        </a>
      </h2>
      <p {...stylex.props(text.body, list.streamItemBody)}>
        <Cz>{entry.doc.description}</Cz>
      </p>
      <div {...stylex.props(list.streamLinks)}>
        <a
          href={entry.doc.url}
          {...stylex.props(text.bl, text.blLink, linkStyles.primary)}
        >
          <Cz>{entry.primaryLabel}</Cz> <span aria-hidden="true">→</span>
        </a>
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            {...stylex.props(text.bl, text.blLink, linkStyles.secondary)}
          >
            <Cz>{link.label}</Cz>
          </a>
        ))}
      </div>
      {children}
    </article>
  );
};
