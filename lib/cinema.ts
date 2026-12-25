// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import { HttpsUrl, SitePath } from "./types.ts";

export const CINEMA_PATH: SitePath = SitePath.orThrow(
  "/media/dane-na-dve-pohlednice",
);
export const CINEMA_ASSETS: HttpsUrl = HttpsUrl.orThrow(
  "https://media.dekonstrukcestatu.cz/dane-na-dve-pohlednice",
);
