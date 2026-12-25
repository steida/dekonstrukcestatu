"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, type ReactNode, useEffect, useRef, useState } from "react";
import { button } from "@/styles/button";
import { text } from "@/styles/text";
import { colors, media } from "@/styles/tokens.stylex";

const styles = stylex.create({
  // Looks like plain text until it is hovered, focused or open.
  trigger: {
    display: "inline",
    boxSizing: "content-box",
    appearance: "none",
    textRendering: "inherit",
    overflowWrap: "break-word",
    textDecoration: "underline",
    textDecorationColor: {
      default: "transparent",
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": `color-mix(in srgb, ${colors["--accent"]} 42%, transparent)`,
        ":active": colors["--accent"],
      },
    },
    textDecorationThickness: "2px",
    textUnderlineOffset: "0.14em",
    transition: "color 150ms ease, text-decoration-color 150ms ease",
  },
  triggerOpen: {
    textDecorationColor: colors["--accent"],
  },
});

interface HeroHeadingProps {
  children: ReactNode;
}

export const HeroHeading: FC<HeroHeadingProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const hero = triggerRef.current?.closest<HTMLElement>('[data-hero="root"]');
    const statement = triggerRef.current?.closest<HTMLElement>(
      '[data-hero="statement"]',
    );
    const list = listRef.current;
    if (!hero || !statement || !list) return;

    if (!open) {
      hero.style.removeProperty("--ds-portrait-locked-h");
      return;
    }

    const syncPortraitHeight = () => {
      const portrait = hero.querySelector<HTMLElement>(
        '[data-hero="portrait"]',
      );
      if (!portrait || getComputedStyle(portrait).display === "none") {
        hero.style.removeProperty("--ds-portrait-locked-h");
        return;
      }
      const listStyle = getComputedStyle(list);
      const listOuterHeight =
        list.getBoundingClientRect().height +
        parseFloat(listStyle.marginTop) +
        parseFloat(listStyle.marginBottom);
      const byline = hero.querySelector<HTMLElement>('[data-hero="byline"]');
      const spanBottom = (byline ?? statement).getBoundingClientRect().bottom;
      const closedHeight =
        spanBottom - portrait.getBoundingClientRect().top - listOuterHeight;
      if (closedHeight > 0) {
        hero.style.setProperty("--ds-portrait-locked-h", `${closedHeight}px`);
      }
    };

    syncPortraitHeight();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncPortraitHeight);
    observer.observe(statement);
    const byline = hero.querySelector<HTMLElement>('[data-hero="byline"]');
    if (byline) observer.observe(byline);
    return () => observer.disconnect();
  }, [open]);

  return (
    <>
      <h1 data-grid="h1-hero" {...stylex.props(text.h1Hero)}>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls="dekonstrukce"
          onClick={() => setOpen((prev) => !prev)}
          {...stylex.props(
            button.reset,
            styles.trigger,
            open && styles.triggerOpen,
          )}
        >
          Dekonstrukce
        </button>{" "}
        státu
      </h1>
      <ul ref={listRef} id="dekonstrukce" hidden={!open}>
        {children}
      </ul>
    </>
  );
};
