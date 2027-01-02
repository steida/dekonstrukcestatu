// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithoutRef } from "react";
import { control } from "@/styles/design";
import type { Styles } from "@/styles/types";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

const selectStyles = stylex.create({
  wrap: {
    position: "relative",
    isolation: "isolate",
    display: "grid",
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    alignItems: "center",
  },
  wrapInline: {
    display: "inline-grid",
    width: "auto",
  },
  control: {
    appearance: "none",
    borderRadius: 0,
    width: "100%",
    minWidth: 0,
    maxWidth: "100%",
    minHeight: sizes["--v-1"],
    height: sizes["--v-1"],
    paddingBlock: 0,
    paddingInlineStart: "0.625rem",
    paddingInlineEnd: "2rem",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    backgroundColor: {
      default: colors["--bg"],
      ":active:not(:disabled)": colors["--surface"],
    },
    boxShadow: {
      default: null,
      [media.screenColors]: {
        default: `inset 0 0 0 1px ${colors["--border-strong"]}`,
        ":active:not(:disabled)": `inset 0 0 0 1px ${colors["--b-blue"]}`,
        [media.hover]: {
          ":hover:not(:disabled)": `inset 0 0 0 1px ${colors["--ink"]}`,
          ":active:not(:disabled)": `inset 0 0 0 1px ${colors["--b-blue"]}`,
        },
      },
    },
    fontFamily: fonts["--font-sans"],
    fontSize: `max(1rem, ${fonts["--ds-step--1"]})`,
    fontWeight: 600,
    lineHeight: sizes["--v-1"],
    color: colors["--ink"],
    fontVariantNumeric: "tabular-nums",
    cursor: {
      default: "pointer",
      ":disabled": "not-allowed",
    },
    opacity: {
      default: null,
      ":disabled": 0.5,
    },
    transition: {
      default: "box-shadow 140ms ease, background-color 140ms ease",
      [media.reducedMotion]: "none",
    },
    outlineColor: {
      default: null,
      [media.screenColors]: {
        ":focus-visible": colors["--b-blue"],
      },
    },
  },
  chevron: {
    position: "absolute",
    insetInlineEnd: "0.55rem",
    top: "50%",
    transform: "translateY(-50%)",
    width: "0.95rem",
    height: "0.95rem",
    color: colors["--ink-muted"],
    pointerEvents: "none",
    zIndex: 2,
  },
  chevronDisabled: {
    opacity: 0.5,
  },
});

export interface SelectProps extends Omit<
  ComponentPropsWithoutRef<"select">,
  "className" | "style"
> {
  /** Size to option content (clamped to 100%) for inline bars; defaults to full width. */
  readonly inline?: boolean;
  /** Optional StyleX styles applied to the outer wrapper. */
  readonly wrapStyle?: Styles;
  /** Optional StyleX styles applied to the `<select>` control itself. */
  readonly controlStyle?: Styles;
}

/**
 * Shared Bauhaus wrapper around a native `<select>`: sharp corners, `appearance: none`,
 * `>= 16px` font size (no iOS auto-zoom), `1rlh` height, and a `currentColor` SVG chevron.
 */
export function Select({
  inline = false,
  wrapStyle,
  controlStyle,
  ...props
}: SelectProps) {
  return (
    <span
      data-grid="select-wrap"
      {...stylex.props(
        selectStyles.wrap,
        inline && selectStyles.wrapInline,
        wrapStyle,
      )}
    >
      <select
        // React ignores values the browser restores before hydration, so the select would disagree with the page.
        autoComplete="off"
        data-grid="input"
        {...props}
        {...stylex.props(
          control.framed,
          control.focusInside,
          selectStyles.control,
          controlStyle,
        )}
      />
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
        {...stylex.props(
          selectStyles.chevron,
          props.disabled && selectStyles.chevronDisabled,
        )}
      >
        <path
          d="M4 6.25 8 10.25 12 6.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
