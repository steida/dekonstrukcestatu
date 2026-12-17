"use client";

import { type FC, type ReactNode, useEffect, useRef, useState } from "react";

interface HeroHeadingProps {
  children: ReactNode;
}

export const HeroHeading: FC<HeroHeadingProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const hero = triggerRef.current?.closest<HTMLElement>(".ds-hero");
    const statement = triggerRef.current?.closest<HTMLElement>(".ds-hero__statement");
    const list = listRef.current;
    if (!hero || !statement || !list) return;

    if (!open) {
      hero.style.removeProperty("--ds-portrait-locked-h");
      return;
    }

    const syncPortraitHeight = () => {
      const portrait = hero.querySelector<HTMLElement>(".ds-hero__portrait-link");
      if (!portrait || getComputedStyle(portrait).display === "none") {
        hero.style.removeProperty("--ds-portrait-locked-h");
        return;
      }
      const listStyle = getComputedStyle(list);
      const listOuterHeight =
        list.getBoundingClientRect().height +
        parseFloat(listStyle.marginTop) +
        parseFloat(listStyle.marginBottom);
      const byline = hero.querySelector<HTMLElement>(".ds-hero__byline");
      const spanBottom = (byline ?? statement).getBoundingClientRect().bottom;
      const closedHeight = spanBottom - portrait.getBoundingClientRect().top - listOuterHeight;
      if (closedHeight > 0) {
        hero.style.setProperty("--ds-portrait-locked-h", `${closedHeight}px`);
      }
    };

    syncPortraitHeight();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncPortraitHeight);
    observer.observe(statement);
    const byline = hero.querySelector<HTMLElement>(".ds-hero__byline");
    if (byline) observer.observe(byline);
    return () => observer.disconnect();
  }, [open]);

  return (
    <>
      <h1 className="ds-h1-hero">
        <button
          ref={triggerRef}
          type="button"
          className="ds-hero__def-trigger"
          aria-expanded={open}
          aria-controls="dekonstrukce"
          onClick={() => setOpen((prev) => !prev)}
        >
          Dekonstrukce
        </button>{" "}
        státu
      </h1>
      <ul ref={listRef} id="dekonstrukce" className="ds-hero__def-list" hidden={!open}>
        {children}
      </ul>
    </>
  );
};
