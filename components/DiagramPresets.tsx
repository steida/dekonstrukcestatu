import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { Cz } from "./Cz";
import { selected } from "@/styles/button";
import { presets as styles } from "@/styles/figure";
import type { Styles } from "@/styles/types";

export interface DiagramPreset {
  readonly key: string | number;
  readonly label: string;
  readonly isActive: boolean;
  readonly onSelect: () => void;
}

/** Buttons that set a diagram to a prepared state. */
export const DiagramPresets: FC<{
  /** The name of the group, or the id of the element that names it. */
  name: { readonly label: string } | { readonly labelId: string };
  presets: readonly DiagramPreset[];
  style?: Styles;
  buttonStyle?: Styles;
}> = ({ name, presets, style, buttonStyle }) => (
  <div
    {...stylex.props(styles.group, style)}
    role="group"
    aria-label={"label" in name ? name.label : undefined}
    aria-labelledby={"labelId" in name ? name.labelId : undefined}
  >
    {presets.map((preset) => (
      <button
        key={preset.key}
        type="button"
        aria-pressed={preset.isActive}
        data-grid="diagram-preset"
        {...stylex.props(
          styles.button,
          buttonStyle,
          preset.isActive
            ? [selected.ring, selected.underline, styles.buttonActive]
            : styles.buttonIdle,
        )}
        onClick={preset.onSelect}
      >
        <Cz>{preset.label}</Cz>
      </button>
    ))}
  </div>
);
