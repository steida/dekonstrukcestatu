"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FC } from "react";

const NAV_ITEMS = [
  {
    href: "/publikace",
    label: "Publikace",
    match: ["/publikace", "/danova-reforma", "/manifest"],
  },
  { href: "/blog", label: "Blog", match: ["/blog"] },
  { href: "/media", label: "Média", match: ["/media"] },
  { href: "/o-autorovi", label: "O autorovi", match: ["/o-autorovi"] },
  { href: "/podpora", label: "Podpora", match: ["/podpora"] },
] as const;

export const SiteNav: FC<{ variant?: "desktop" | "mobile" }> = ({
  variant = "desktop",
}) => {
  const rawPathname = usePathname() || "/";
  const pathname =
    rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;

  return (
    <nav
      aria-label="Hlavní navigace"
      className={variant === "mobile" ? "ds-nav--mobile" : "ds-nav--desktop"}
    >
      {NAV_ITEMS.map((item) => {
        const isExact = pathname === item.href;
        const isActive =
          item.match.length > 0 &&
          item.match.some(
            (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
          );
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isExact ? "page" : isActive ? "true" : undefined}
            data-active={isActive ? "true" : undefined}
            className="ds-nav__link"
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};
