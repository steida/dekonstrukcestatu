"use client";

import * as stylex from "@stylexjs/stylex";
import { type FC, useEffect, useState, useSyncExternalStore } from "react";
import { layout } from "@/styles/layout";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";
import "./GridOverlay.css";

const styles = stylex.create({
  layer: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    overflow: "hidden",
  },
  rows: {
    zIndex: 10,
    backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${colors["--ink"]} 12%, transparent) 1px, transparent 1px)`,
    backgroundSize: "100% 1rlh",
  },
  halfRows: {
    backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${colors["--ink"]} 14%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, ${colors["--ink"]} 6%, transparent) 1px, transparent 1px)`,
    backgroundSize: "100% 1rlh, 100% 0.5rlh",
  },
  columns: {
    zIndex: 9998,
  },
  container: {
    position: "relative",
    width: "100%",
    maxWidth: sizes["--ds-container"],
    height: "100%",
    marginInline: "auto",
    paddingInline: sizes["--ds-pad-x"],
    boxSizing: "border-box",
  },
  edge: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 0,
  },
  edgeLeft: {
    left: 0,
    borderLeftWidth: "1px",
    borderLeftStyle: "dashed",
    borderLeftColor: `color-mix(in srgb, ${colors["--ink"]} 20%, transparent)`,
  },
  edgeRight: {
    right: 0,
    borderRightWidth: "1px",
    borderRightStyle: "dashed",
    borderRightColor: `color-mix(in srgb, ${colors["--ink"]} 20%, transparent)`,
  },
  columnGrid: {
    height: "100%",
    rowGap: 0,
    boxShadow: `inset 1px 0 0 color-mix(in srgb, ${colors["--ink"]} 24%, transparent), inset -1px 0 0 color-mix(in srgb, ${colors["--ink"]} 24%, transparent)`,
  },
  column: {
    height: "100%",
    background: `color-mix(in srgb, ${colors["--ink"]} 4.5%, transparent)`,
  },
  // The grid has 4 columns on phones and 12 from the md breakpoint up.
  columnFromMd: {
    display: {
      default: "none",
      [media.md]: "block",
    },
  },
  labelBelowMd: {
    display: {
      default: null,
      [media.md]: "none",
    },
  },
  labelFromMd: {
    display: {
      default: "none",
      [media.md]: "inline",
    },
  },
  toolbar: {
    position: "fixed",
    right: "1rem",
    bottom: "1rem",
    zIndex: 9999,
    display: "flex",
    flexWrap: "wrap",
    maxWidth: "calc(100vw - 2rem)",
    alignItems: "center",
    gap: "0.25rem",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    background: `color-mix(in srgb, ${colors["--surface-elevated"]} 95%, transparent)`,
    backdropFilter: "blur(6px)",
    fontFamily: fonts["--font-mono"],
    fontSize: "0.75rem",
    lineHeight: "1rem",
    color: colors["--ink"],
  },
  viewport: {
    paddingInline: "0.375rem",
    color: colors["--ink-faint"],
    fontVariantNumeric: "tabular-nums",
  },
  separator: {
    width: 1,
    height: "1rem",
    background: colors["--border"],
  },
  button: {
    height: "1.5rem",
    paddingInline: "0.5rem",
    borderWidth: 0,
    backgroundColor: {
      default: "transparent",
      ":active": colors["--surface"],
      [media.hover]: {
        ":hover": colors["--surface"],
      },
    },
    color: {
      default: "inherit",
      ":active": colors["--ink"],
      [media.hover]: {
        ":hover": colors["--ink"],
      },
    },
    cursor: "pointer",
    fontWeight: 500,
    transition: "color 150ms ease, background-color 150ms ease",
  },
  buttonMuted: {
    color: {
      default: colors["--ink-muted"],
      ":active": colors["--ink"],
      [media.hover]: {
        ":hover": colors["--ink"],
      },
    },
  },
  buttonPressed: {
    color: colors["--accent"],
  },
  buttonClose: {
    width: "1.5rem",
    paddingInline: 0,
    fontWeight: 400,
  },
});

const STORAGE_KEY = "ds-grid-overlay";

type GridMode = "1rlh" | "half";

interface GridState {
  enabled: boolean;
  mode: GridMode;
  columns: boolean;
}

const DEFAULT_STATE: GridState = {
  enabled: false,
  mode: "1rlh",
  columns: false,
};

const GRID_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

let cachedState: GridState | null = null;
const stateListeners = new Set<() => void>();

function readStoredState(): GridState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GridState>;
    return {
      enabled: Boolean(parsed.enabled),
      mode: parsed.mode === "half" ? "half" : "1rlh",
      columns: Boolean(parsed.columns),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function readInitialState(): GridState {
  const params = new URLSearchParams(window.location.search);
  const gridParam = params.get("grid");
  const colsParam = params.get("cols") === "1";
  if (gridParam === "1" || gridParam === "true" || gridParam === "rlh") {
    return { enabled: true, mode: "1rlh", columns: colsParam };
  }
  if (gridParam === "half" || gridParam === "0.5") {
    return { enabled: true, mode: "half", columns: colsParam };
  }
  if (gridParam === "0" || gridParam === "false") {
    return DEFAULT_STATE;
  }
  return readStoredState();
}

function getClientGridState(): GridState {
  cachedState ??= readInitialState();
  return cachedState;
}

const getServerGridState = (): GridState => DEFAULT_STATE;

export function subscribeGridState(listener: () => void): () => void {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

export function getGridEnabledSnapshot(): boolean {
  return getClientGridState().enabled;
}

function setGridState(next: GridState): void {
  const prev = getClientGridState();
  if (
    next.enabled === prev.enabled &&
    next.mode === prev.mode &&
    next.columns === prev.columns
  ) {
    return;
  }
  cachedState = next;
  for (const listener of stateListeners) {
    listener();
  }
}

function updateGridState(updater: (prev: GridState) => GridState): void {
  setGridState(updater(getClientGridState()));
}

function toggleGridState(): void {
  updateGridState((prev) => ({ ...prev, enabled: !prev.enabled }));
}

function writeStoredState(state: GridState): void {
  try {
    if (!state.enabled) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

export const GridOverlay: FC = () => {
  const state = useSyncExternalStore(
    subscribeGridState,
    getClientGridState,
    getServerGridState,
  );
  const [viewportWidth, setViewportWidth] = useState(0);
  const [rlhPx, setRlhPx] = useState(30);

  // Persist grid state to sessionStorage after commit
  useEffect(() => {
    writeStoredState(state);
  }, [state]);

  // Chrome can render a page before it is opened, and Back can bring one from the
  // browser's memory. Both may hold a grid state older than the last toggle.
  useEffect(() => {
    const onPrerenderingChange = () => {
      const next = readInitialState();
      setGridState(next);
      // What a prerendered page stored before it was opened is thrown away.
      writeStoredState(next);
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setGridState(readStoredState());
    };

    document.addEventListener("prerenderingchange", onPrerenderingChange);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("prerenderingchange", onPrerenderingChange);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  // Mirror enabled state onto <body> so CSS targets body[data-grid-enabled]
  // instead of expensive global body:has([data-grid-overlay-root]) selectors.
  useEffect(() => {
    document.body.toggleAttribute("data-grid-enabled", state.enabled);
    return () => {
      document.body.removeAttribute("data-grid-enabled");
    };
  }, [state.enabled]);

  // Global triggers:
  // 1) Any interactive [data-grid-toggle] button (e.g. GridToggleButton in articles)
  // 2) Shift + click on header brand logo ([data-grid-logo])
  // 3) Click on subtle middle dot in footer ([data-grid-dot])
  // 4) Shift + G anywhere outside editable inputs (Esc closes)
  useEffect(() => {
    const onClickCapture = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      if (target.closest("[data-grid-toggle]")) {
        e.preventDefault();
        e.stopPropagation();
        toggleGridState();
        return;
      }

      if (e.shiftKey && target.closest("[data-grid-logo]")) {
        e.preventDefault();
        e.stopPropagation();
        toggleGridState();
        return;
      }

      if (target.closest("[data-grid-dot]")) {
        e.preventDefault();
        e.stopPropagation();
        toggleGridState();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      const isEditable =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isEditable) return;

      if (
        e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === "g"
      ) {
        e.preventDefault();
        toggleGridState();
        return;
      }

      if (e.key === "Escape") {
        if (
          e.defaultPrevented ||
          document.querySelector(
            "dialog:modal, [role='dialog'][aria-modal='true']",
          )
        ) {
          return;
        }
        updateGridState((prev) =>
          prev.enabled ? { ...prev, enabled: false } : prev,
        );
      }
    };

    document.addEventListener("click", onClickCapture, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const enabled = state.enabled;

  // The readout only; the overlay itself is sized by CSS (inset: 0 on body).
  useEffect(() => {
    if (!enabled) return;

    const measure = () => {
      setViewportWidth(window.innerWidth);
      const computedRlh = Number.parseFloat(
        window.getComputedStyle(document.documentElement).lineHeight,
      );
      if (Number.isFinite(computedRlh)) {
        setRlhPx(Math.round(computedRlh * 10) / 10);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [enabled]);

  if (!state.enabled) return null;

  return (
    <>
      <div
        aria-hidden="true"
        data-grid-overlay-root="true"
        data-print="none"
        {...stylex.props(
          styles.layer,
          styles.rows,
          state.mode === "half" && styles.halfRows,
        )}
      />

      {state.columns && (
        <div
          aria-hidden="true"
          data-grid-overlay-columns="true"
          data-print="none"
          {...stylex.props(styles.layer, styles.columns)}
        >
          <div {...stylex.props(styles.container)}>
            <div {...stylex.props(styles.edge, styles.edgeLeft)} />
            <div {...stylex.props(styles.edge, styles.edgeRight)} />
            <div {...stylex.props(layout.grid, styles.columnGrid)}>
              {GRID_COLUMNS.map((col) => (
                <div
                  key={col}
                  {...stylex.props(
                    styles.column,
                    col > 4 && styles.columnFromMd,
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <section
        aria-label="Ovládání mřížky"
        data-print="none"
        {...stylex.props(styles.toolbar)}
      >
        <span {...stylex.props(styles.viewport)}>
          {viewportWidth}px · 1rlh={rlhPx}px
        </span>
        <span aria-hidden="true" {...stylex.props(styles.separator)} />
        <button
          type="button"
          {...stylex.props(styles.button)}
          onClick={() =>
            updateGridState((prev) => ({
              ...prev,
              mode: prev.mode === "1rlh" ? "half" : "1rlh",
            }))
          }
          title="Přepnout 1rlh / 0.5rlh"
        >
          {state.mode === "1rlh" ? "1rlh" : "0.5rlh"}
        </button>
        <button
          type="button"
          {...stylex.props(
            styles.button,
            state.columns ? styles.buttonPressed : styles.buttonMuted,
          )}
          aria-pressed={state.columns}
          onClick={() =>
            updateGridState((prev) => ({ ...prev, columns: !prev.columns }))
          }
          title="Zapnout/vypnout sloupcovou mřížku"
        >
          <span {...stylex.props(styles.labelBelowMd)}>4 col</span>
          <span {...stylex.props(styles.labelFromMd)}>12 col</span>
        </button>
        <span aria-hidden="true" {...stylex.props(styles.separator)} />
        <button
          type="button"
          {...stylex.props(
            styles.button,
            styles.buttonMuted,
            styles.buttonClose,
          )}
          onClick={() =>
            updateGridState((prev) => ({ ...prev, enabled: false }))
          }
          aria-label="Zavřít mřížku (Esc)"
          title="Zavřít mřížku (Esc)"
        >
          ×
        </button>
      </section>
    </>
  );
};
