"use client";

import { type FC, type ReactNode, useState } from "react";

interface HeroHeadingProps {
  children: ReactNode;
}

export const HeroHeading: FC<HeroHeadingProps> = ({ children }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <h1 className="ds-h1-hero">
        <button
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
      <ul id="dekonstrukce" className="ds-hero__def-list" hidden={!open}>
        {children}
      </ul>
    </>
  );
};
