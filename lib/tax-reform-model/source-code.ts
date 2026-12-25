// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import fs from "node:fs";
import path from "node:path";
import { getSingletonHighlighter } from "shiki";

export const MODEL_DATE = "20. 12. 2026";

export type ModelSourceKey = "engine" | "data";

export interface ModelSourceMeta {
  engineLineCount: number;
  dataLineCount: number;
  modelDate: string;
}

export interface HighlightedModelSourceFile {
  html: string;
  lineCount: number;
}

const SHIKI_LIGHT_THEME = "github-light-high-contrast";
const SHIKI_DARK_THEME = "vesper";

const SHIKI_COLOR_REPLACEMENTS: Record<string, Record<string, string>> = {
  [SHIKI_DARK_THEME]: {
    "#8b8b8b94": "#a0988d",
    "#65737e": "#a0988d",
  },
};

const SOURCE_FILES: Readonly<Record<ModelSourceKey, string>> = {
  engine: "engine.ts",
  data: "data.ts",
};

function readModelSource(key: ModelSourceKey): string {
  const filePath = path.join(
    process.cwd(),
    "lib",
    "tax-reform-model",
    SOURCE_FILES[key],
  );
  return fs.readFileSync(filePath, "utf8").trimEnd();
}

/**
 * Vrátí lehká metadata pro SSR stránku bez vkládání 729 KB Shiki HTML do
 * samotného dokumentu (zdrojáky se stahují líně až po rozkliknutí <details>).
 */
export function getModelSourceMeta(): ModelSourceMeta {
  return {
    engineLineCount: readModelSource("engine").split("\n").length,
    dataLineCount: readModelSource("data").split("\n").length,
    modelDate: MODEL_DATE,
  };
}

/**
 * Při buildu zvýrazní jeden reálný soubor výpočetního jádra přes Shiki pro
 * statický JSON endpoint (nulová režie v klientském JS, 100% shoda s kódem).
 */
export async function loadHighlightedModelSource(
  key: ModelSourceKey,
): Promise<HighlightedModelSourceFile> {
  const code = readModelSource(key);
  const highlighter = await getSingletonHighlighter({
    themes: [SHIKI_LIGHT_THEME, SHIKI_DARK_THEME],
    langs: ["ts"],
  });

  const html = highlighter.codeToHtml(code, {
    lang: "ts",
    themes: {
      light: SHIKI_LIGHT_THEME,
      dark: SHIKI_DARK_THEME,
    },
    defaultColor: false,
    colorReplacements: SHIKI_COLOR_REPLACEMENTS,
    // The default limit of 500 ms per line miscolors code when the build machine is busy.
    tokenizeTimeLimit: 0,
  });

  return {
    html,
    lineCount: code.split("\n").length,
  };
}
