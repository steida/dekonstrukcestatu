"use client";

import * as stylex from "@stylexjs/stylex";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { hover } from "@/styles/design";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  desktop: {
    display: {
      default: "none",
      [media.md]: "flex",
    },
    alignItems: "center",
    gap: "1.5rem",
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
  },
  mobile: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: {
      default: "space-between",
      [media.sm]: "flex-start",
    },
    columnGap: {
      default: "0.5rem",
      [media.sm]: "1.5rem",
    },
    fontSize: fonts["--ds-step--2"],
    lineHeight: sizes["--v-1"],
  },
  link: {
    display: "inline-flex",
    alignItems: "center",
    height: sizes["--v-1"],
    whiteSpace: "nowrap",
    fontWeight: 500,
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  linkActive: {
    color: colors["--accent"],
    textDecoration: "underline",
    textDecorationThickness: "2px",
    textUnderlineOffset: "6px",
  },
});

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
      {...stylex.props(variant === "mobile" ? styles.mobile : styles.desktop)}
    >
      {NAV_ITEMS.map((item) => {
        const isExact = pathname === item.href;
        const isActive =
          item.match.length > 0 &&
          item.match.some(
            (prefix) =>
              pathname === prefix || pathname.startsWith(`${prefix}/`),
          );
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={isExact ? "page" : isActive ? "true" : undefined}
            {...stylex.props(
              hover.mutedToAccent,
              styles.link,
              isActive && styles.linkActive,
            )}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
};
