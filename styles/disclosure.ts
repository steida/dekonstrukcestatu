import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

/**
 * Framed `<details>` (chapter switcher, table of contents). The summary also needs
 * `stylex.defaultMarker()`, which `DisclosureChevron` reacts to.
 */
export const disclosure = stylex.create({
  // The inset ring paints under the children, so 1px of padding keeps them inside it.
  // In print and forced colors a border takes the place of that slot.
  box: {
    marginBlock: `0.5rlh ${sizes["--v-1"]}`,
    padding: {
      default: "1px",
      [media.printOrForcedColors]: 0,
    },
  },
  // Any `<summary>` that looks like a bar with a mark at its end.
  toggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    cursor: "pointer",
    listStyle: "none",
    userSelect: "none",
    color: colors["--ink"],
    // oxlint-disable-next-line stylex/valid-styles -- The rule does not know this one.
    "::-webkit-details-marker": {
      display: "none",
    },
  },
  summary: {
    height: "calc(1.5rlh - 2px)",
    paddingInline: "1rem",
    fontSize: fonts["--ds-step-0"],
    lineHeight: sizes["--v-1"],
    fontWeight: 600,
    transition: "background-color 150ms ease",
    backgroundColor: {
      default: null,
      ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
      [media.hover]: {
        ":hover": colors["--surface"],
        ":active": `color-mix(in srgb, ${colors["--ink"]} 10%, ${colors["--surface"]})`,
      },
    },
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
  // One line, centered in the summary. Goes with `text.metaPlain`.
  label: {
    position: "relative",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    lineHeight: sizes["--v-1"],
    overflowWrap: "break-word",
  },
  // No empty line above the first entry: the baseline lock already leaves (1rlh - 1cap)
  // above its caps. The 1px top padding is the slot of the rule drawn in it.
  body: {
    padding: `1px 1rem calc(${sizes["--v-1"]} - 1px)`,
  },
});
