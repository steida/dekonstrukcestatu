"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { type FC, type ReactNode, useEffect } from "react";
import { GridOverlay } from "./GridOverlay";

// Syncs manual overrides back to "system" once the OS theme matches the chosen theme.
const ThemeWatcher: FC = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const onMediaChange = () => {
      const systemTheme = media.matches ? "dark" : "light";
      // Only a manual choice is reset, so "system" is not rewritten on every load.
      if (theme !== "system" && resolvedTheme === systemTheme) {
        setTheme("system");
      }
    };

    onMediaChange();
    media.addEventListener("change", onMediaChange);

    return () => {
      media.removeEventListener("change", onMediaChange);
    };
  }, [theme, resolvedTheme, setTheme]);

  return null;
};

export const Providers: FC<{ children: ReactNode }> = ({ children }) => (
  <ThemeProvider
    attribute="class"
    defaultTheme="system"
    disableTransitionOnChange
  >
    <ThemeWatcher />
    <GridOverlay />
    {children}
  </ThemeProvider>
);
