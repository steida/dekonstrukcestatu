import type { FC } from "react";
import type { TocItem } from "@/lib/markdown";
import { Cz } from "./Cz";
import { DisclosureChevron } from "./DisclosureChevron";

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
        <DisclosureChevron />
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
                <Cz>{item.text}</Cz>
              </a>
              {children.length > 0 && (
                <ol className="ds-toc__sublist">
                  {children.map((sub) => (
                    <li key={sub.id}>
                      <a
                        href={`#${sub.id}`}
                        className="ds-toc__link ds-toc__link--sub ds-bl"
                      >
                        <Cz>{sub.text}</Cz>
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
