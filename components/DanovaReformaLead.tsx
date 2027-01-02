// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { text } from "@/styles/design";
import { Cz } from "./Cz";

export const DanovaReformaLead: FC = () => (
  <Cz>
    Čistý daňový model od nuly: dvě pohlednice a dva parametry (
    <strong {...stylex.props(text.strong)}>X</strong> a{" "}
    <strong {...stylex.props(text.strong)}>Y{"\u00A0"}%</strong>) pro levici i
    pravici. Každá koruna daněná jednou a jednotně.
  </Cz>
);
