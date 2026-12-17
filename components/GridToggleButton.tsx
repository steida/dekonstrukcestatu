"use client";

import { type FC, useSyncExternalStore } from "react";
import { getGridEnabledSnapshot, subscribeGridState } from "./GridOverlay";

const getServerGridEnabled = () => false;

export const GridToggleButton: FC<{
  showLabel?: string;
  hideLabel?: string;
}> = ({ showLabel = "Zobrazit mřížku", hideLabel = "Skrýt mřížku" }) => {
  const enabled = useSyncExternalStore(
    subscribeGridState,
    getGridEnabledSnapshot,
    getServerGridEnabled,
  );

  return (
    <button
      type="button"
      data-grid-toggle="true"
      className={enabled ? "ds-btn-sm ds-btn-sm--active no-print" : "ds-btn-sm no-print"}
    >
      {enabled ? hideLabel : showLabel}
    </button>
  );
};
