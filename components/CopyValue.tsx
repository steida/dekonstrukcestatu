"use client";

import { type FC, type ReactNode, useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "copied" | "error";

/** Copies text to the clipboard; the status falls back to "idle" after 2.5 s. */
const useCopyToClipboard = (
  text: string,
): { status: CopyStatus; copy: () => Promise<void> } => {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const setTransientStatus = (next: CopyStatus) => {
    setStatus(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus("idle"), 2500);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setTransientStatus("copied");
        return;
      }
      throw new Error("Clipboard API unavailable");
    } catch {
      const prevFocus =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        prevFocus?.focus({ preventScroll: true });
        setTransientStatus(ok ? "copied" : "error");
      } catch {
        prevFocus?.focus({ preventScroll: true });
        setTransientStatus("error");
      }
    }
  };

  return { status, copy: handleCopy };
};

/**
 * Renders an ordinary selectable value (account number, IBAN, press bio)
 * followed by a compact inline copy-icon button that turns into a check once
 * copied. Keeping the value outside the <button> preserves partial text
 * selection, natural multi-line wrapping, and clean paragraph semantics.
 */
export const CopyValue: FC<{
  text: string;
  label: string;
  children: ReactNode;
}> = ({ text, label, children }) => {
  const { status, copy } = useCopyToClipboard(text);

  const statusAnnouncement =
    status === "copied"
      ? `${label}: zkopírováno do schránky.`
      : status === "error"
        ? `${label}: kopírování do schránky se nezdařilo.`
        : "";

  return (
    <>
      {children}
      <button
        type="button"
        onClick={copy}
        className="ds-copy-btn no-print"
        data-status={status}
        aria-label={`Zkopírovat: ${label}`}
        title={status === "copied" ? "Zkopírováno" : `Zkopírovat: ${label}`}
      >
        <svg
          aria-hidden="true"
          className="ds-copy-btn__icon"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {status === "copied" ? (
            <path d="M3 8.5 6.5 12 13 4.5" />
          ) : (
            <>
              <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
              <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
            </>
          )}
        </svg>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {statusAnnouncement}
      </span>
    </>
  );
};
