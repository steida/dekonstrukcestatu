"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type FC, useEffect, useRef } from "react";

export type TaxSectionKey = "clanek" | "doplneni" | "vyzkum" | "implementace";

const TABS: {
  key: TaxSectionKey;
  href: string;
  label: string;
  badge?: string;
}[] = [
  { key: "clanek", href: "/danova-reforma", label: "Daňová reforma" },
  {
    key: "doplneni",
    href: "/danova-reforma/doplneni",
    label: "Doplnění #1–#10",
  },
  {
    key: "vyzkum",
    href: "/danova-reforma/vyzkum",
    label: "Výzkum H–R (5)",
  },
  {
    key: "implementace",
    href: "/danova-reforma/implementace",
    label: "Implementace",
  },
];

export const TaxSubNav: FC<{ active: TaxSectionKey }> = ({ active }) => {
  const rawPathname = usePathname() || "/";
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;
  const listRef = useRef<HTMLUListElement>(null);
  const tabRefs = useRef<Partial<Record<TaxSectionKey, HTMLAnchorElement | null>>>({});

  useEffect(() => {
    const list = listRef.current;
    const item = tabRefs.current[active];
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;

    const fadePad = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.5;
    const listRect = list.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.left < listRect.left + fadePad) {
      list.scrollLeft += itemRect.left - listRect.left - fadePad;
    } else if (itemRect.right > listRect.right - fadePad) {
      list.scrollLeft += itemRect.right - listRect.right + fadePad;
    }
  }, [active]);

  return (
    <nav aria-label="Sekce daňové reformy" className="ds-subnav no-print">
      <ul ref={listRef} className="ds-subnav__list scroll-fade-x">
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          const isExact = pathname === tab.href;
          return (
            <li key={tab.key}>
              <Link
                ref={(el) => {
                  tabRefs.current[tab.key] = el;
                }}
                href={tab.href}
                aria-current={isExact ? "page" : isActive ? "true" : undefined}
                data-active={isActive ? "true" : undefined}
                className="ds-subnav__link"
              >
                {tab.label}
                {tab.badge && <span className="ds-version-tag">{tab.badge}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
