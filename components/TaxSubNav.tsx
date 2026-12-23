"use client";

import { usePathname } from "next/navigation";
import type { FC } from "react";

export type TaxSectionKey = "clanek" | "doplneni" | "implementace" | "vyzkum";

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
    key: "implementace",
    href: "/danova-reforma/implementace",
    label: "Implementace",
  },
  {
    key: "vyzkum",
    href: "/danova-reforma/vyzkum",
    label: "Výzkum",
  },
];

const SCROLL_TO_ACTIVE_TAB = `document.currentScript.previousElementSibling
  .querySelector("[data-active]")
  .scrollIntoView({ block: "nearest", inline: "nearest" })`;

export const TaxSubNav: FC<{ active: TaxSectionKey }> = ({ active }) => {
  const rawPathname = usePathname() || "/";
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;

  return (
    <nav aria-label="Sekce daňové reformy" className="ds-subnav no-print">
      <ul className="ds-subnav__list scroll-fade-x">
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          const isExact = pathname === tab.href;
          return (
            <li key={tab.key}>
              <a
                href={tab.href}
                aria-current={isExact ? "page" : isActive ? "true" : undefined}
                data-active={isActive ? "true" : undefined}
                className="ds-subnav__link"
              >
                {tab.label}
                {tab.badge && <span className="ds-version-tag">{tab.badge}</span>}
              </a>
            </li>
          );
        })}
      </ul>
      {/* Inline, so that a phone shows the active tab from the first paint */}
      <script dangerouslySetInnerHTML={{ __html: SCROLL_TO_ACTIVE_TAB }} />
    </nav>
  );
};
