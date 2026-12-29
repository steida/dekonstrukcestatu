# `utils/` — kandidáti pro knihovnu Evolu

Obecné, na doméně Dekonstrukce státu nezávislé pomocné funkce a Evolu typy.
Soubory tady slouží tomu, aby se nemusely psát v každém projektu znovu a daly se
časem přesunout přímo do knihovny [Evolu](https://www.evolu.dev/) (`@evolu/common`
nebo `@evolu/web`).

## Přehled

- [`slug.ts`](slug.ts) — `slugify(text)`: čistý převod textu na URL-safe ASCII
  slug (NFKD + odstranění diakritiky + speciální evropská latinka `ß, ø, ł, đ, ð,
  þ, æ, œ, ı`, kterou NFKD nerozloží). Kandidát pro `@evolu/common` (`String.ts`).
- [`history.ts`](history.ts) — `replaceUrl(nextUrl)`: bezpečný wrapper nad
  `window.history.replaceState`, který zachovává `window.history.state` (nerozbíjí
  interní stav routeru) a chytá `SecurityError` (Safari throttling u posuvníků,
  sandboxed iframe, opaque origin). Kandidát pro `@evolu/web`.
- [`types.ts`](types.ts) — obecné Evolu `Type` primitivy a validátor:
  - `parseOrThrow(type, value, label)` — validace přes `{ errors: "all" }` a
    `typeErrorToIssues` s čitelným výpisem cest ke všem chybám (`LABEL[1].field: …`).
  - `YearMonthIso`, `IsoPartialDate`, `IsoTimestamp` — ISO kalendářní a RFC 3339
    typy nad `PlainDateIso`.
  - `Slug`, `HttpsUrl`, `Bcp47Lang` — obecné formátové brandy.
  - Kandidáti pro `@evolu/common` (`Type.ts` / `Time.ts` / `String.ts`; pro
    upstream stačí nahradit české chybové hlášky výchozím formátováním Evolu).
