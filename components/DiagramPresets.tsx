import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { Cz } from "./Cz";
import { selected } from "@/styles/design";
import { colors, fonts, media } from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

const styles = stylex.create({
  group: {
    maxWidth: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.4rem",
  },
  // Diagrams override the side padding on a phone where their labels would leave ragged rows.
  button: {
    flex: { default: null, [media.belowSm]: "1 1 auto" },
    minWidth: 0,
    maxWidth: "100%",
    padding: { default: "0.32rem 0.36rem", [media.sm]: "0.3rem 0.6rem" },
    borderWidth: "1.5px",
    borderStyle: "solid",
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step--2"],
    fontWeight: 600,
    lineHeight: 1.25,
    textAlign: "center",
    overflowWrap: "break-word",
    cursor: "pointer",
    transition:
      "border-color 160ms ease, background-color 160ms ease, color 160ms ease",
  },
  buttonIdle: {
    borderColor: {
      default: colors["--border-strong"],
      ":active": colors["--b-blue"],
      [media.hover]: {
        ":hover": colors["--ink"],
        ":active": colors["--b-blue"],
      },
    },
    backgroundColor: {
      default: colors["--surface-elevated"],
      ":active": colors["--b-blue-tint"],
    },
    color: { default: colors["--ink"], ":active": colors["--b-blue"] },
  },
  buttonActive: {
    borderColor: {
      default: colors["--b-blue"],
      [media.forcedColors]: "Highlight",
    },
    backgroundColor: colors["--surface"],
    color: colors["--b-blue"],
  },
});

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
