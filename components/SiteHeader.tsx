import Link from "next/link";
import type { FC } from "react";
import { LogoMark } from "./LogoMark";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

export const SiteHeader: FC = () => (
  <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/94 backdrop-blur-sm md:h-16">
    {/* Primary bar */}
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-full">
      <Link
        href="/"
        data-grid-logo="true"
        className="group flex min-h-9 shrink-0 items-center gap-2.5 py-1.5 text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
      >
        <LogoMark className="h-5 w-5 shrink-0 text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:h-[1.375rem] sm:w-[1.375rem]" />
        <span className="text-base leading-6 font-semibold tracking-tight sm:text-lg sm:leading-7">
          Dekonstrukce státu
        </span>
      </Link>

      {/* Desktop navigation + theme toggle */}
      <div className="flex shrink-0 items-center gap-4">
        <SiteNav
          className="hidden items-center gap-6 text-base leading-6 md:flex"
          linkClassName="inline-flex h-8 items-center"
        />
        <span
          className="hidden h-4 w-px bg-[var(--border)] md:block"
          aria-hidden="true"
        />
        <ThemeToggle />
      </div>
    </div>

    {/* Compact mobile navigation row (wraps gracefully at 320px and under WCAG 1.4.12 text-spacing) */}
    <div className="border-t border-[var(--border)] md:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SiteNav
          className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5 py-0 text-[0.8125rem] leading-5 sm:justify-start sm:gap-x-6 sm:text-sm sm:leading-5"
          linkClassName="py-2 focus-visible:outline-offset-[-2px]"
        />
      </div>
    </div>
  </header>
);
