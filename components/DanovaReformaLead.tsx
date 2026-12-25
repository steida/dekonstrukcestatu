// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import type { Styles } from "@/styles/types";
import { Cz } from "./Cz";

export const DanovaReformaLead: FC<{ strongStyle?: Styles }> = ({
  strongStyle,
}) => (
  <Cz>
    Čistý daňový model od nuly: dvě pohlednice a dva parametry (
    <strong {...stylex.props(strongStyle)}>X</strong> a{" "}
    <strong {...stylex.props(strongStyle)}>Y{"\u00A0"}%</strong>) pro levici i
    pravici. Každá koruna daněná jednou a jednotně.
  </Cz>
);
