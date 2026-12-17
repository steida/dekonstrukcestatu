"use client";

import { type FC, useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "ds-grid-overlay";
export const GRID_CHANGE_EVENT = "ds-grid-change";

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

export function readStoredGridEnabled(): boolean {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    return Boolean((JSON.parse(raw) as Partial<GridState>).enabled);
  } catch {
    return false;
  }
}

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
  window.dispatchEvent(
    new CustomEvent(GRID_CHANGE_EVENT, { detail: { enabled: state.enabled } }),
  );
}

export const GridOverlay: FC = () => {
  const [state, setState] = useState<GridState | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [rlhPx, setRlhPx] = useState(30);

  const updateState = useCallback((updater: (prev: GridState) => GridState) => {
    setState((prev) => updater(prev ?? DEFAULT_STATE));
  }, []);

  const toggleGrid = useCallback(() => {
    updateState((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, [updateState]);

  // Restore persisted state or activate via ?grid=1 / ?grid=half (&cols=1) URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gridParam = params.get("grid");
    const colsParam = params.get("cols") === "1";
    if (gridParam === "1" || gridParam === "true" || gridParam === "rlh") {
      setState({ enabled: true, mode: "1rlh", columns: colsParam });
      return;
    }
    if (gridParam === "half" || gridParam === "0.5") {
      setState({ enabled: true, mode: "half", columns: colsParam });
      return;
    }
    if (gridParam === "0" || gridParam === "false") {
      setState(DEFAULT_STATE);
      return;
    }
    setState(readStoredState());
  }, []);

  // Persist grid state to sessionStorage and notify listeners after commit
  useEffect(() => {
    if (state === null) return;
    writeStoredState(state);
  }, [state]);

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
        toggleGrid();
        return;
      }

      if (e.shiftKey && target.closest("[data-grid-logo]")) {
        e.preventDefault();
        e.stopPropagation();
        toggleGrid();
        return;
      }

      if (target.closest("[data-grid-dot]")) {
        e.preventDefault();
        e.stopPropagation();
        toggleGrid();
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
        toggleGrid();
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
        updateState((prev) =>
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
  }, [toggleGrid, updateState]);

  const enabled = state?.enabled ?? false;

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

  if (!state?.enabled) return null;

  const baselineBg =
    state.mode === "half"
      ? {
          backgroundImage: [
            "linear-gradient(to bottom, color-mix(in srgb, var(--ink) 14%, transparent) 1px, transparent 1px)",
            "linear-gradient(to bottom, color-mix(in srgb, var(--ink) 6%, transparent) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "100% 1rlh, 100% 0.5rlh",
        }
      : {
          backgroundImage:
            "linear-gradient(to bottom, color-mix(in srgb, var(--ink) 12%, transparent) 1px, transparent 1px)",
          backgroundSize: "100% 1rlh",
        };

  return (
    <>
      <div
        aria-hidden="true"
        data-grid-overlay-root="true"
        className="no-print"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 10,
          overflow: "hidden",
          ...baselineBg,
        }}
      />

      {state.columns && (
        <div
          aria-hidden="true"
          data-grid-overlay-columns="true"
          className="no-print"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 9998,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "var(--ds-container)",
              height: "100%",
              marginInline: "auto",
              paddingInline: "var(--ds-pad-x)",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: 0,
                borderLeft:
                  "1px dashed color-mix(in srgb, var(--ink) 20%, transparent)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: 0,
                borderRight:
                  "1px dashed color-mix(in srgb, var(--ink) 20%, transparent)",
              }}
            />
            <div
              className="ds-grid"
              style={{
                height: "100%",
                rowGap: 0,
                boxShadow:
                  "inset 1px 0 0 color-mix(in srgb, var(--ink) 24%, transparent), inset -1px 0 0 color-mix(in srgb, var(--ink) 24%, transparent)",
              }}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className={
                    i >= 4 ? "ds-grid-overlay__col--desktop" : undefined
                  }
                  style={{
                    height: "100%",
                    background:
                      "color-mix(in srgb, var(--ink) 4.5%, transparent)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div
        role="region"
        aria-label="Ovládání mřížky"
        className="no-print"
        style={{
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
          border: "1px solid var(--border-strong)",
          background:
            "color-mix(in srgb, var(--surface-elevated) 95%, transparent)",
          backdropFilter: "blur(6px)",
          fontFamily: "var(--font-mono)",
          fontSize: "0.75rem",
          lineHeight: "1rem",
          color: "var(--ink)",
        }}
      >
        <span
          style={{
            paddingInline: "0.375rem",
            color: "var(--ink-faint)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {viewportWidth}px · 1rlh={rlhPx}px
        </span>
        <span
          aria-hidden="true"
          style={{ width: 1, height: "1rem", background: "var(--border)" }}
        />
        <button
          type="button"
          onClick={() =>
            updateState((prev) => ({
              ...prev,
              mode: prev.mode === "1rlh" ? "half" : "1rlh",
            }))
          }
          style={{
            height: "1.5rem",
            paddingInline: "0.5rem",
            border: 0,
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
            fontWeight: 500,
          }}
          title="Přepnout 1rlh / 0.5rlh"
        >
          {state.mode === "1rlh" ? "1rlh" : "0.5rlh"}
        </button>
        <button
          type="button"
          aria-pressed={state.columns}
          onClick={() =>
            updateState((prev) => ({ ...prev, columns: !prev.columns }))
          }
          style={{
            height: "1.5rem",
            paddingInline: "0.5rem",
            border: 0,
            background: "transparent",
            color: state.columns ? "var(--accent)" : "var(--ink-muted)",
            cursor: "pointer",
            fontWeight: 500,
          }}
          title="Zapnout/vypnout sloupcovou mřížku"
        >
          <span className="ds-grid-overlay__label--mobile">4 col</span>
          <span className="ds-grid-overlay__label--desktop">12 col</span>
        </button>
        <span
          aria-hidden="true"
          style={{ width: 1, height: "1rem", background: "var(--border)" }}
        />
        <button
          type="button"
          onClick={() => updateState((prev) => ({ ...prev, enabled: false }))}
          aria-label="Zavřít mřížku (Esc)"
          title="Zavřít mřížku (Esc)"
          style={{
            width: "1.5rem",
            height: "1.5rem",
            border: 0,
            background: "transparent",
            color: "var(--ink-muted)",
            cursor: "pointer",
          }}
        >
          ×
        </button>
      </div>
    </>
  );
};
