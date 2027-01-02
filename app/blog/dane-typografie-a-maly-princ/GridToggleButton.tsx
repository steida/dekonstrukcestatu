"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, useSyncExternalStore } from "react";
import { button } from "@/styles/design";
import {
  getGridEnabledSnapshot,
  subscribeGridState,
} from "@/components/GridOverlay";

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
      data-grid={enabled ? "btn-sm btn-sm--active" : "btn-sm"}
      data-print="none"
      {...stylex.props(button.small, enabled && button.smallActive)}
    >
      {enabled ? hideLabel : showLabel}
    </button>
  );
};
