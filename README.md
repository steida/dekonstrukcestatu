# Dekonstrukce státu

Zdrojové texty a statický web projektu **Dekonstrukce státu** ([www.dekonstrukcestatu.cz](https://www.dekonstrukcestatu.cz)) — nezávislého think-tanku Daniela Steigerwalda zaměřeného na odstraňování složitosti státu, daňovou jednoduchost a institucionální reformy. Projekt funguje bez jakýchkoli státních peněz (dotací, veřejných grantů i zakázek).

## Připomínky, chyby a námitky

Našli jste faktickou či početní chybu, překlep nebo máte námitku? **Otevřete [GitHub Issue](https://github.com/steida/dekonstrukcestatu/issues)** ([založit nové issue](https://github.com/steida/dekonstrukcestatu/issues/new)).

**Pull requesty prosím neposílejte** — nepotřebuji pomoc s kódem, ale zpětnou vazbu k obsahu, a ten stejně musí projít přeze mě. V době AI agentů otevřené pull requesty snadno přinášejí záplavu automaticky generovaných úprav, které zbytečně zabírají čas při revizi. Podněty z issues si projdu a zapracuji sám.

Nejvíc pomůže uvést konkrétní pasáž nebo tabulku, primární zdroj (PDF, data Eurostatu, OECD, MF ČR či paragraf zákona) nebo vlastní výpočet.

Stránka `/manifest` ([`app/manifest/page.tsx`](app/manifest/page.tsx)) je záměrně zmrazený původní pracovní návrh z roku 2020 — případné poznámky k ní patří také do issues.

## Struktura obsahu (`content/`)

Adresář [`content/`](content) je jediný zdroj pravdy pro publikované články, studie a fact-checky a zrcadlí veřejnou strukturu URL 1:1:

```text
content/
├── danova-reforma/                                 → /danova-reforma
│   ├── index.md                                    → /danova-reforma
│   ├── doplneni.md                                 → /danova-reforma/doplneni
│   └── vyzkum/                                     → /danova-reforma/vyzkum/<slug>
│       ├── 05-hr-mechanika-a-okrajove-pripady.md
│       ├── 06-hr-praxe-ve-svete-a-historie.md
│       ├── 07-hr-cesko-eu-a-makro-cisla.md
│       ├── 08-hr-kritika-a-protiargumenty.md
│       └── 09-hr-dph-obchod-a-hacky.md
└── blog/                                           → /blog
    ├── dane-typografie-a-maly-princ.md             → /blog/dane-typografie-a-maly-princ
    ├── dekonstrukce-statu-vs-chytrejsi-dane.md     → /blog/dekonstrukce-statu-vs-chytrejsi-dane
    ├── danime-praci-ale-majetek-temer-vubec.md     → /blog/danime-praci-ale-majetek-temer-vubec
    ├── fact-check-danovy-raj-evropy.md             → /blog/fact-check-danovy-raj-evropy
    ├── fact-check-svarcsystem.md                   → /blog/fact-check-svarcsystem
    ├── milionarska-dan-chudym-nepomaha-co-tedy.md  → /blog/milionarska-dan-chudym-nepomaha-co-tedy
    ├── filmove-pobidky-musk-a-panek.md             → /blog/filmove-pobidky-musk-a-panek
    ├── proc-stat-dani-uz-zdanene.md                → /blog/proc-stat-dani-uz-zdanene
    ├── spravedlive-dane.md                         → /blog/spravedlive-dane
    ├── diagrams/                                   → SVG ilustrace a diagramy k blogovým esejím
    │   ├── bumerang-milionarske-dane.svg
    │   ├── cesta-koruny.svg
    │   ├── cesta-koruny-pohlednice.svg
    │   ├── dan-z-inflace.svg
    │   ├── dnesni-cesko-prace-a-firmy.svg
    │   ├── fiskalni-mlha.svg
    │   ├── fixni-kolac.svg
    │   ├── matylda-hlavicka.svg
    │   ├── pokuta-za-kolisavy-prijem.svg
    │   ├── redukce-chaosu.svg
    │   ├── schody-vs-krivka.svg
    │   ├── technicky-vykres.svg
    │   └── tenka-spicka-rozpoctu.svg
    └── zjednodusovaci-a-komplikatori/              → /blog/zjednodusovaci-a-komplikatori
        ├── index.md                                → /blog/zjednodusovaci-a-komplikatori
        ├── audit.md                                → /blog/zjednodusovaci-a-komplikatori/audit
        ├── 01-ramovani-a-alternativy.md            → /blog/zjednodusovaci-a-komplikatori/<slug>
        ├── 02-zdaneni-prace.md
        ├── 03-zdaneni-spotreby.md
        ├── 04-zdaneni-majetku.md
        ├── 05-zdaneni-firem.md
        └── 06-metodika-a-obskurantismus.md
```

Přehledové a speciální stránky (úvod, `/novinky`, `/publikace`, `/blog`, `/media`, `/o-autorovi`, `/podpora`, `/manifest` a rozpracovaný návrh `/danova-reforma/implementace`) jsou přímo v [`app/`](app).

## Lokální vývoj a ověření

Požadavky: **Node.js 26** a **pnpm** (`packageManager`: `pnpm@11.27.1`).

```bash
pnpm install       # instalace závislostí
pnpm dev           # lokální vývojový server (Next.js)
pnpm lint          # statická kontrola kódu (oxlint)
pnpm format        # formátování kódu (oxfmt)
pnpm format:check  # kontrola formátování (oxfmt --check)
pnpm build          # prebuild + statický export do out/ (včetně kontroly typů v Next.js)
pnpm typecheck      # rychlá kontrola typů bez buildu (next typegen + tsc --noEmit)
pnpm verify:export  # samostatná kontrola vyexportovaného webu v out/
pnpm verify         # kompletní předcommitová kontrola (lint + format + feedy + build + verify:export)
```

- `pnpm verify` je jediný příkaz před commitem i v CI: spustí `oxlint`, `oxfmt`, přegeneruje [`public/llms.txt`](public/llms.txt), [`public/llms-full.txt`](public/llms-full.txt) a [`public/rss.xml`](public/rss.xml) ([`scripts/generate-feeds.mjs`](scripts/generate-feeds.mjs)), provede čerstvý `next build` (včetně typové kontroly) a nakonec spustí `verify:export` ([`scripts/verify-export.mjs`](scripts/verify-export.mjs)), který ověří přítomnost očekávaných souborů, funkčnost interních odkazů, canonical/OG/Twitter metadata, vykreslení vzorců KaTeX a čistotu výsledných HTML, XML, textových i zdrojových souborů (`content/`, `app/`, `components/`, `lib/`, `styles/`). Pro samotné přegenerování feedů existuje `pnpm generate-feeds` (spouští ho i `prebuild` při samostatném `pnpm build`) a pro rychlý re-run export checku bez nového buildu `pnpm verify:export`.
- Cílové prohlížeče (`browserslist` v [`package.json`](package.json)): Chrome/Edge 125+, Firefox 121+, Safari a iOS 17.5+. CSS spoléhá na nativní `light-dark()` a `:has()` bez náhrad, takže ve starších prohlížečích (např. iOS 16) se rozpadne barevná paleta.

## Nasazení

Next.js vytváří čistě statický export do adresáře `out/` (`output: "export"` v [`next.config.mjs`](next.config.mjs)), který běží bez serverového kódu na **Cloudflare Workers Static Assets** ([`wrangler.jsonc`](wrangler.jsonc)). Doména `www.dekonstrukcestatu.cz` je nastavená jako Custom Domain Workeru `dekonstrukcestatu` a kořenová doména `dekonstrukcestatu.cz` na ni přesměrovává přes Redirect Rule v Cloudflare zóně.

Každý push do větve `main` spouští dvoufázový workflow [`.github/workflows/deploy.yaml`](.github/workflows/deploy.yaml):

1. **`build`** bez přístupových tajemství provede `pnpm verify` (`lint`, `oxfmt`, přegenerování feedů, `next build` včetně typové kontroly a `verify:export`), ověří čistotu git stromu (`git status --porcelain`, aby nezůstaly necommitnuté feedy či formátování) a předá `out/` jako artefakt.
2. **`deploy`** ze sparse checkoutu adresáře [`deploy/`](deploy) nainstaluje zafixovaný Wrangler bez instalačních skriptů (`deploy/.npmrc`) a nasadí aktuální commit větve `main` — žádný kód ze závislostí webu v něm neběží.

Job `deploy` používá GitHub environment `cloudflare` (*Settings → Environments*), kam smí nasazovat jen větev `main`. Obsahuje:

- secret `CLOUDFLARE_API_TOKEN` — účtový Cloudflare API token *„dekonstrukcestatu.cz deploy (GitHub Actions)“* omezený na *Account Settings: Read*, *Admin* pouze na Worker `dekonstrukcestatu` a *Workers Routes: Edit* pouze na zóně `dekonstrukcestatu.cz`,
- proměnnou `CLOUDFLARE_ACCOUNT_ID`.

Pro aktualizaci Wrangleru stačí změnit verzi v [`deploy/package.json`](deploy/package.json) a spustit `npm install` v `deploy/` (`deploy/.npmrc` drží vypnuté instalační skripty i minimální stáří balíčků 1 den).

## Odkazy, kontakt a licence

- **Web:** [www.dekonstrukcestatu.cz](https://www.dekonstrukcestatu.cz)
- **RSS:** [www.dekonstrukcestatu.cz/rss.xml](https://www.dekonstrukcestatu.cz/rss.xml)
- **llms.txt:** [www.dekonstrukcestatu.cz/llms.txt](https://www.dekonstrukcestatu.cz/llms.txt) · plný text: [llms-full.txt](https://www.dekonstrukcestatu.cz/llms-full.txt)
- **X:** [@dekonstrukcecz](https://x.com/dekonstrukcecz) (think-tank) · [@steidacz](https://x.com/steidacz) (autor)
- **Kontakt:** [info@dekonstrukcestatu.cz](mailto:info@dekonstrukcestatu.cz)
- **Licence:** texty [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.cs), kód MIT ([`LICENSE`](LICENSE))
