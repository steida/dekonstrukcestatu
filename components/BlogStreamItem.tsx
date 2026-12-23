import type { FC, ReactNode } from "react";
import type { BlogFeedEntry } from "@/lib/blog-feed";
import { formatCzechDate } from "@/lib/documents";
import { Cz } from "./Cz";

interface BlogStreamItemProps {
  entry: BlogFeedEntry;
  children?: ReactNode;
}

export const BlogStreamItem: FC<BlogStreamItemProps> = ({ entry, children }) => {
  const links = entry.links ?? [];

  return (
    <article className="ds-stream__item">
      <div className="ds-meta">
        <time dateTime={entry.doc.isoDate}>{formatCzechDate(entry.doc.isoDate)}</time>
        <span aria-hidden="true">/</span>
        <span className="ds-meta__accent">
          <Cz>{entry.doc.category}</Cz>
        </span>
      </div>
      <h2 className="ds-h2">
        <a href={entry.doc.url} className="ds-title-link">
          <Cz>{entry.doc.title}</Cz>
        </a>
      </h2>
      <p className="ds-body">
        <Cz>{entry.doc.description}</Cz>
      </p>
      <div className="ds-stream__links">
        <a href={entry.doc.url} className="ds-card__action-primary ds-bl">
          <Cz>{entry.primaryLabel}</Cz> <span aria-hidden="true">→</span>
        </a>
        {links.map((link) => (
          <a key={link.href} href={link.href} className="ds-card__action-secondary ds-bl">
            <Cz>{link.label}</Cz>
          </a>
        ))}
      </div>
      {children}
    </article>
  );
};
