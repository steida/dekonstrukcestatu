"use client";

import { usePathname } from "next/navigation";
import { type FC, useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "ds-grid-overlay";

type GridStep = 8 | 4;

interface GridState {
  enabled: boolean;
  step: GridStep;
  columns: boolean;
}

const DEFAULT_STATE: GridState = {
  enabled: false,
  step: 8,
  columns: true,
};

function readStoredState(): GridState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GridState>;
    return {
      enabled: Boolean(parsed.enabled),
      step: parsed.step === 4 ? 4 : 8,
      columns: parsed.columns !== false,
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
    // Ignore storage errors (private mode / restricted storage)
  }
}

export const GridOverlay: FC = () => {
  const pathname = usePathname();
  const [state, setState] = useState<GridState>(DEFAULT_STATE);
  const [docHeight, setDocHeight] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);

  const updateState = useCallback((updater: (prev: GridState) => GridState) => {
    setState((prev) => {
      const next = updater(prev);
      writeStoredState(next);
      return next;
    });
  }, []);

  const toggleGrid = useCallback(() => {
    updateState((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, [updateState]);

  // Restore persisted state or activate via ?grid=1 / ?grid=4 URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gridParam = params.get("grid");
    if (gridParam === "1" || gridParam === "8" || gridParam === "true") {
      const next: GridState = { enabled: true, step: 8, columns: true };
      writeStoredState(next);
      setState(next);
      return;
    }
    if (gridParam === "4") {
      const next: GridState = { enabled: true, step: 4, columns: true };
      writeStoredState(next);
      setState(next);
      return;
    }
    if (gridParam === "0" || gridParam === "false") {
      writeStoredState(DEFAULT_STATE);
      setState(DEFAULT_STATE);
      return;
    }
    setState(readStoredState());
  }, []);

  // Global Easter egg triggers:
  // 1) Shift + click on header brand logo ([data-grid-logo])
  // 2) Click on subtle middle dot in footer ([data-grid-dot])
  // 3) Shift + G anywhere outside editable inputs (Esc closes)
  useEffect(() => {
    const onClickCapture = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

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

  // Keep overlay height & viewport width in sync when active
  useEffect(() => {
    if (!state.enabled) return;

    const measure = () => {
      setDocHeight(
        Math.max(
          document.documentElement.scrollHeight,
          document.body.scrollHeight,
          window.innerHeight,
        ),
      );
      setViewportWidth(window.innerWidth);
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    ro.observe(document.body);
    window.addEventListener("resize", measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [state.enabled, pathname]);

  if (!state.enabled) return null;

  const baselineBg =
    state.step === 4
      ? {
          backgroundImage: [
            "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 36%, transparent) 1px, transparent 1px)",
            "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 18%, transparent) 1px, transparent 1px)",
            "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 9%, transparent) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "100% 32px, 100% 8px, 100% 4px",
        }
      : {
          backgroundImage: [
            "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 34%, transparent) 1px, transparent 1px)",
            "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 14%, transparent) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "100% 32px, 100% 8px",
        };

  return (
    <>
      {/* Full-document Swiss baseline & column overlay */}
      <div
        aria-hidden="true"
        data-grid-overlay-root="true"
        className="no-print pointer-events-none absolute inset-x-0 top-0 z-[9998] overflow-hidden"
        style={{ height: docHeight || "100%", ...baselineBg }}
      >
        {state.columns && (
          <div className="mx-auto h-full max-w-6xl border-x border-dashed border-sky-600/35 px-4 sm:px-6 dark:border-sky-400/35">
            <div className="relative h-full border-x border-sky-600/40 dark:border-sky-400/40">
              {/* 12-column Swiss guides */}
              <div className="grid h-full grid-cols-4 gap-4 sm:grid-cols-8 sm:gap-6 lg:grid-cols-12">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-full bg-sky-600/[0.045] dark:bg-sky-400/[0.06] ${
                      i >= 8
                        ? "hidden lg:block"
                        : i >= 4
                          ? "hidden sm:block"
                          : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Swiss HUD control pill */}
      <div
        role="region"
        aria-label="Ovládání mřížky"
        className="no-print fixed right-4 bottom-4 z-[9999] flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--surface-elevated)]/95 p-1 font-mono text-xs leading-4 text-[var(--ink)] shadow-sm backdrop-blur-sm"
      >
        <span className="px-1.5 text-[var(--ink-faint)] tabular-nums">
          {viewportWidth}px
        </span>
        <span aria-hidden="true" className="h-4 w-px bg-[var(--border)]" />
        <button
          type="button"
          onClick={() =>
            updateState((prev) => ({ ...prev, step: prev.step === 8 ? 4 : 8 }))
          }
          className="inline-flex h-6 cursor-pointer items-center px-2 font-medium transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent)]"
          title="Přepnout krok 8px / 4px"
        >
          {state.step}px/32px
        </button>
        <button
          type="button"
          onClick={() =>
            updateState((prev) => ({ ...prev, columns: !prev.columns }))
          }
          className={`inline-flex h-6 cursor-pointer items-center px-2 font-medium transition-colors hover:bg-[var(--surface)] ${
            state.columns
              ? "text-[var(--accent)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
          title="Zapnout/vypnout svislé sloupce (1152px)"
        >
          Sloupce
        </button>
        <span aria-hidden="true" className="h-4 w-px bg-[var(--border)]" />
        <button
          type="button"
          onClick={() => updateState((prev) => ({ ...prev, enabled: false }))}
          aria-label="Zavřít mřížku (Esc)"
          title="Zavřít mřížku (Esc)"
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent)]"
        >
          ×
        </button>
      </div>
    </>
  );
};
