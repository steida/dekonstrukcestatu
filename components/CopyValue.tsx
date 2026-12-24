"use client";

import * as stylex from "@stylexjs/stylex";
import { Children, type FC, type ReactNode, useEffect, useRef, useState } from "react";
import { text as textStyles } from "@/styles/text";
import { colors, media } from "@/styles/tokens.stylex";

const styles = stylex.create({
  tail: {
    whiteSpace: "nowrap",
  },
  button: {
    position: "relative",
    display: {
      default: "inline-flex",
      "@media (scripting: none)": "none",
    },
    alignItems: "center",
    justifyContent: "center",
    verticalAlign: "-0.125em",
    marginInlineStart: "0.35em",
    padding: 0,
    borderWidth: 0,
    background: "none",
    color: {
      default: colors["--ink-faint"],
      ":active": colors["--accent"],
      [media.hover]: {
        ":hover": colors["--accent"],
        ":active": colors["--accent"],
      },
    },
    lineHeight: 0,
    cursor: "copy",
    transition: "color 150ms ease",
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
    // Invisible hit area. It starts at 0 inline so it never covers the last digit
    // (Firefox would cut off a drag selection) and ends inside the card padding at 320px.
    "::after": {
      content: '""',
      position: "absolute",
      insetBlock: "-0.875rem",
      insetInline: "0 -1rem",
    },
  },
  buttonDone: {
    color: colors["--accent"],
  },
  icon: {
    display: "block",
    width: "1rem",
    height: "1rem",
  },
});

type CopyStatus = "idle" | "copied" | "error";

/** Copies text to the clipboard; the status falls back to "idle" after 2.5 s. */
const useCopyToClipboard = (text: string): { status: CopyStatus; copy: () => Promise<void> } => {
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
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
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

const MAX_COPY_TAIL_CHARS = 16;

/**
 * Splits off the final short word or digit group from `children` so it can be
 * wrapped together with the copy button in one `white-space: nowrap` span,
 * preventing the icon from wrapping alone onto an indented line on narrow screens.
 */
const splitTrailingToken = (children: ReactNode): { head: ReactNode; tail: string | null } => {
  const items = Children.toArray(children);
  const last = items.at(-1);
  if (typeof last !== "string") {
    return { head: children, tail: null };
  }
  const match = /^([\s\S]*?)(\S+\s*)$/.exec(last);
  if (!match) {
    return { head: children, tail: null };
  }
  const [, prefix, tail] = match;
  if (tail.trim().length > MAX_COPY_TAIL_CHARS) {
    return { head: children, tail: null };
  }
  const headItems = items.slice(0, -1);
  if (prefix) headItems.push(prefix);
  return { head: headItems, tail };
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
  const { head, tail } = splitTrailingToken(children);

  const statusAnnouncement =
    status === "copied"
      ? `${label}: zkopírováno do schránky.`
      : status === "error"
        ? `${label}: kopírování do schránky se nezdařilo.`
        : "";

  const copyButton = (
    <button
      type="button"
      onClick={copy}
      data-print="none"
      aria-label={`Zkopírovat: ${label}`}
      title={
        status === "copied"
          ? "Zkopírováno"
          : status === "error"
            ? "Kopírování se nezdařilo – označte text ručně"
            : undefined
      }
      {...stylex.props(styles.button, status !== "idle" && styles.buttonDone)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...stylex.props(styles.icon)}
      >
        {status === "copied" ? (
          <path d="M3 8.5 6.5 12 13 4.5" />
        ) : status === "error" ? (
          <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
            <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
          </>
        )}
      </svg>
    </button>
  );

  return (
    <>
      {head}
      {tail !== null ? (
        <span {...stylex.props(styles.tail)}>
          {tail}
          {copyButton}
        </span>
      ) : (
        copyButton
      )}
      <output aria-live="polite" {...stylex.props(textStyles.srOnly)}>
        {statusAnnouncement}
      </output>
    </>
  );
};
