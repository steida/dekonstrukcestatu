// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import type { TocItem } from "./markdown.ts";

/**
 * Sections of the calculator on /danova-reforma/implementace, in page order.
 * The headings and the table of contents both read them. In its own file,
 * because the calculator is a client component.
 */
export const CALCULATOR_SECTIONS = {
  calculator: {
    id: "kalkulacka",
    text: "Kalkulačka daňové reformy",
    level: 2,
  },
  postcards: {
    id: "pohlednice",
    text: "Daňové přiznání na dvě pohlednice",
    level: 3,
  },
  households: {
    id: "dopad-na-domacnosti",
    text: "Dopad na konkrétní domácnosti",
    level: 3,
  },
  me: { id: "calc-me-heading", text: "Jak to vyjde mně?", level: 3 },
  publicFinance: {
    id: "tri-radky-verejnych-financi",
    text: "Tři řádky veřejných financí",
    level: 3,
  },
  politicalReality: {
    id: "politicka-realita",
    text: "Problém politické reality",
    level: 3,
  },
  verification: {
    id: "overeni-vypoctu",
    text: "Nevěřte mi, přepočítejte si to",
    level: 3,
  },
} as const satisfies Record<string, TocItem>;
