"use client";

import { type FC, useEffect, useState, useSyncExternalStore } from "react";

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
  if (next.enabled === prev.enabled && next.mode === prev.mode && next.columns === prev.columns) {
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
  const state = useSyncExternalStore(subscribeGridState, getClientGridState, getServerGridState);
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

      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "g") {
        e.preventDefault();
        toggleGridState();
        return;
      }

      if (e.key === "Escape") {
        if (
          e.defaultPrevented ||
          document.querySelector("dialog:modal, [role='dialog'][aria-modal='true']")
        ) {
          return;
        }
        updateGridState((prev) => (prev.enabled ? { ...prev, enabled: false } : prev));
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
                borderLeft: "1px dashed color-mix(in srgb, var(--ink) 20%, transparent)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: 0,
                borderRight: "1px dashed color-mix(in srgb, var(--ink) 20%, transparent)",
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
              {GRID_COLUMNS.map((col) => (
                <div
                  key={col}
                  className={col > 4 ? "ds-grid-overlay__col--desktop" : undefined}
                  style={{
                    height: "100%",
                    background: "color-mix(in srgb, var(--ink) 4.5%, transparent)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <section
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
          background: "color-mix(in srgb, var(--surface-elevated) 95%, transparent)",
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
          className="ds-grid-overlay__btn"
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
          className="ds-grid-overlay__btn ds-grid-overlay__btn--muted"
          aria-pressed={state.columns}
          onClick={() => updateGridState((prev) => ({ ...prev, columns: !prev.columns }))}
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
          className="ds-grid-overlay__btn ds-grid-overlay__btn--close"
          onClick={() => updateGridState((prev) => ({ ...prev, enabled: false }))}
          aria-label="Zavřít mřížku (Esc)"
          title="Zavřít mřížku (Esc)"
        >
          ×
        </button>
      </section>
    </>
  );
};
