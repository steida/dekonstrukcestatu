import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { Cz } from "./Cz";
import { ruled } from "@/styles/layout";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: "1.5rem",
    marginBlockStart: sizes["--v-2"],
    paddingBlockStart: sizes["--v-1"],
  },
});

interface BottomNavLink {
  href: string;
  label: string;
}

interface BottomNavProps {
  ariaLabel?: string;
  prev: BottomNavLink;
  next: BottomNavLink;
}

export const BottomNav: FC<BottomNavProps> = ({
  ariaLabel = "Navigace mezi sekcemi",
  prev,
  next,
}) => (
  <nav
    aria-label={ariaLabel}
    data-print="none"
    {...stylex.props(ruled.topMed, styles.root)}
  >
    <a
      href={prev.href}
      {...stylex.props(
        text.bl,
        text.blLink,
        link.primary,
        link.primaryBottomNav,
      )}
    >
      <span aria-hidden="true">←&#160;</span>
      <Cz>{prev.label}</Cz>
    </a>
    <a
      href={next.href}
      {...stylex.props(
        text.bl,
        text.blLink,
        link.primary,
        link.primaryBottomNav,
      )}
    >
      <Cz>{next.label}</Cz>
      <span aria-hidden="true">&#160;→</span>
    </a>
  </nav>
);
