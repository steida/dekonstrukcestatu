import type { FC } from "react";
import type { TocItem } from "@/lib/markdown";

interface TocGroup {
  item: TocItem;
  children: TocItem[];
}

function groupTocItems(items: TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const item of items) {
    if (
      item.level === 3 &&
      groups.length > 0 &&
      groups[groups.length - 1].item.level === 2
    ) {
      groups[groups.length - 1].children.push(item);
    } else {
      groups.push({ item, children: [] });
    }
  }
  return groups;
}

export const TableOfContents: FC<{
  items: TocItem[];
  defaultOpen?: boolean;
  label?: string;
}> = ({ items, defaultOpen = false, label = "Kapitoly článku" }) => {
  if (items.length < 3) return null;

  const groups = groupTocItems(items);

  return (
    <details open={defaultOpen} className="ds-toc toc-box no-print">
      <summary className="ds-disclosure__summary">
        <span className="ds-meta">
          <span className="ds-meta__accent">{label}</span>
          <span className="sr-only">, </span>
          <span aria-hidden="true">·</span>
          <span>{items.length}</span>
        </span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="ds-disclosure__chevron"
          aria-hidden="true"
        >
          <path
            d="m5 7.5 5 5 5-5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <nav aria-label={label} className="ds-disclosure__body">
        <ol className="ds-toc__list">
          {groups.map(({ item, children }) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={
                  item.level === 3
                    ? "ds-toc__link ds-toc__link--sub ds-bl"
                    : "ds-toc__link ds-bl"
                }
              >
                {item.text}
              </a>
              {children.length > 0 && (
                <ol className="ds-toc__sublist">
                  {children.map((sub) => (
                    <li key={sub.id}>
                      <a
                        href={`#${sub.id}`}
                        className="ds-toc__link ds-toc__link--sub ds-bl"
                      >
                        {sub.text}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
};
