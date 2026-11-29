"use client";

import { type FC, useEffect } from "react";

export const PrintPostcardsButton: FC = () => {
  useEffect(() => {
    return () => {
      document.body.removeAttribute("data-print-postcards");
    };
  }, []);

  const handlePrint = () => {
    document.body.setAttribute("data-print-postcards", "true");

    const mediaQuery = window.matchMedia?.("print");
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        cleanup();
      }
    };
    const cleanup = () => {
      document.body.removeAttribute("data-print-postcards");
      window.removeEventListener("afterprint", cleanup);
      mediaQuery?.removeEventListener?.("change", onMediaChange);
    };

    window.addEventListener("afterprint", cleanup, { once: true });
    mediaQuery?.addEventListener?.("change", onMediaChange);

    window.print();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="ds-btn-sm ds-btn-sm--elevated no-print"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="ds-btn-sm__icon"
        aria-hidden="true"
      >
        <path d="M6 9V2h12v7" />
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <rect width="12" height="8" x="6" y="14" />
      </svg>
      Vytisknout pohlednice
    </button>
  );
};
