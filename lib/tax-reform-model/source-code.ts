// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import fs from "node:fs";
import path from "node:path";
import { getSingletonHighlighter } from "shiki";

export const MODEL_DATE = "20. 12. 2026";

const SHIKI_LIGHT_THEME = "github-light-high-contrast";
const SHIKI_DARK_THEME = "vesper";

const SHIKI_COLOR_REPLACEMENTS: Record<string, Record<string, string>> = {
  [SHIKI_DARK_THEME]: {
    "#8b8b8b94": "#a0988d",
    "#65737e": "#a0988d",
  },
};

export interface HighlightedModelSource {
  engineHtml: string;
  engineLineCount: number;
  dataHtml: string;
  dataLineCount: number;
  modelDate: string;
}

/**
 * Načte při buildu reálné soubory výpočetního jádra a zvýrazní je přes Shiki
 * (nulová režie v klientském JS, 100% shoda zobrazeného kódu s běžícím výpočtem).
 */
export async function loadHighlightedModelSources(): Promise<HighlightedModelSource> {
  const modelDir = path.join(process.cwd(), "lib", "tax-reform-model");
  const engineCode = fs.readFileSync(path.join(modelDir, "engine.ts"), "utf8");
  const dataCode = fs.readFileSync(path.join(modelDir, "data.ts"), "utf8");

  const highlighter = await getSingletonHighlighter({
    themes: [SHIKI_LIGHT_THEME, SHIKI_DARK_THEME],
    langs: ["ts"],
  });

  const highlight = (code: string) =>
    highlighter.codeToHtml(code.trimEnd(), {
      lang: "ts",
      themes: {
        light: SHIKI_LIGHT_THEME,
        dark: SHIKI_DARK_THEME,
      },
      defaultColor: false,
      colorReplacements: SHIKI_COLOR_REPLACEMENTS,
    });

  return {
    engineHtml: highlight(engineCode),
    engineLineCount: engineCode.trimEnd().split("\n").length,
    dataHtml: highlight(dataCode),
    dataLineCount: dataCode.trimEnd().split("\n").length,
    modelDate: MODEL_DATE,
  };
}
