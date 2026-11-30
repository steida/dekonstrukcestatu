import Link from "next/link";
import type { FC, ReactNode } from "react";
import type { BlogFeedEntry } from "@/lib/blog-feed";
import { czechNbsp } from "@/lib/czech-typography";

interface BlogStreamItemProps {
  entry: BlogFeedEntry;
  variant: "home" | "blog";
  children?: ReactNode;
}

export const BlogStreamItem: FC<BlogStreamItemProps> = ({
  entry,
  variant,
  children,
}) => {
  const isHome = variant === "home";
  const Tag = isHome ? "li" : "article";
  const Heading = isHome ? "h3" : "h2";
  const headingClass = isHome ? "ds-h3" : "ds-h2";

  const category = isHome
    ? (entry.home?.category ?? entry.doc.category)
    : entry.doc.category;
  const description = isHome
    ? (entry.home?.description ?? entry.doc.description)
    : entry.doc.description;
  const links = isHome ? (entry.home?.links ?? entry.links ?? []) : (entry.links ?? []);

  return (
    <Tag className="ds-stream__item">
      <div className="ds-meta">
        <time dateTime={entry.doc.isoDate}>{czechNbsp(entry.doc.date)}</time>
        <span aria-hidden="true">/</span>
        <span className="ds-meta__accent">{czechNbsp(category)}</span>
      </div>
      <Heading className={headingClass}>
        <Link href={entry.doc.url} className="ds-title-link">
          {czechNbsp(entry.doc.title)}
        </Link>
      </Heading>
      <p className="ds-body">{czechNbsp(description)}</p>
      <div className="ds-stream__links">
        <Link href={entry.doc.url} className="ds-card__action-primary ds-bl">
          {czechNbsp(entry.primaryLabel)} <span aria-hidden="true">→</span>
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="ds-card__action-secondary ds-bl"
          >
            {czechNbsp(link.label)}
          </Link>
        ))}
      </div>
      {children}
    </Tag>
  );
};
