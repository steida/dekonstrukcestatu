"use client";

import { type FC, useEffect, useState } from "react";
import { GRID_CHANGE_EVENT, readStoredGridEnabled } from "./GridOverlay";

export const GridToggleButton: FC<{
  showLabel?: string;
  hideLabel?: string;
}> = ({ showLabel = "Zobrazit mřížku", hideLabel = "Skrýt mřížku" }) => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(readStoredGridEnabled());
    const onGridChange = (e: Event) => {
      const detail = (e as CustomEvent<{ enabled?: boolean }>).detail;
      setEnabled(Boolean(detail?.enabled));
    };
    window.addEventListener(GRID_CHANGE_EVENT, onGridChange);
    return () => window.removeEventListener(GRID_CHANGE_EVENT, onGridChange);
  }, []);

  return (
    <button
      type="button"
      data-grid-toggle="true"
      className={
        enabled ? "ds-btn-sm ds-btn-sm--active no-print" : "ds-btn-sm no-print"
      }
    >
      {enabled ? hideLabel : showLabel}
    </button>
  );
};
