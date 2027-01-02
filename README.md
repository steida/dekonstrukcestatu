# Dekonstrukce státu

Zdrojové texty a statický web projektu **Dekonstrukce státu** ([www.dekonstrukcestatu.cz](https://www.dekonstrukcestatu.cz)) — nezávislého think-tanku Daniela Steigerwalda zaměřeného na odstraňování složitosti státu, daňovou jednoduchost a institucionální reformy. Projekt funguje bez jakýchkoli státních peněz (dotací, veřejných grantů i zakázek).

## Připomínky, chyby a námitky

Našli jste faktickou či početní chybu, překlep nebo máte námitku? **Otevřete [GitHub Issue](https://github.com/steida/dekonstrukcestatu/issues)** ([založit nové issue](https://github.com/steida/dekonstrukcestatu/issues/new)).

**Pull requesty prosím neposílejte** — nepotřebuji pomoc s kódem, ale zpětnou vazbu k obsahu, a ten stejně musí projít přeze mě. V době AI agentů otevřené pull requesty snadno přinášejí záplavu automaticky generovaných úprav, které zbytečně zabírají čas při revizi. Podněty z issues si projdu a zapracuji sám.

Nejvíc pomůže uvést konkrétní pasáž nebo tabulku, primární zdroj (PDF, data Eurostatu, OECD, MF ČR či paragraf zákona) nebo vlastní výpočet.

Stránka `/manifest` ([`app/manifest/page.tsx`](app/manifest/page.tsx)) je záměrně zmrazený původní pracovní návrh z roku 2020 — případné poznámky k ní patří také do issues.

## Struktura obsahu (`app/**/content.md`)

Každý publikovaný článek, studie i fact-check je kolokovaný přímo u své routy na cestě `app<url>/content.md` (jediný zdroj pravdy pro web i `/llms-full.txt`). SVG ilustrace a diagramy k blogovým esejím jsou v [`content/blog/diagrams/`](content/blog/diagrams).

### Daňová reforma

- [Daňová reforma podle Dekonstrukce státu](app/danova-reforma/content.md) → `/danova-reforma`
- [Doplnění #1–#10](app/danova-reforma/doplneni/content.md) → `/danova-reforma/doplneni`
- Výzkum Hall–Rabushka Flat Tax (`/danova-reforma/vyzkum/<slug>`):
  - [01 – Mechanika a okrajové případy](app/danova-reforma/vyzkum/05-hr-mechanika-a-okrajove-pripady/content.md)
  - [02 – Praxe ve světě a historie](app/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie/content.md)
  - [03 – Česko, EU a makro čísla](app/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla/content.md)
  - [04 – Kritika a protiargumenty](app/danova-reforma/vyzkum/08-hr-kritika-a-protiargumenty/content.md)
  - [05 – DPH, obchod a hacky](app/danova-reforma/vyzkum/09-hr-dph-obchod-a-hacky/content.md)

### Blog – eseje a fact-checky

- [Spravedlivé daně](app/blog/spravedlive-dane/content.md) → `/blog/spravedlive-dane`
- [Milionářská daň chudým nepomáhá. Co tedy?](app/blog/milionarska-dan-chudym-nepomaha-co-tedy/content.md) → `/blog/milionarska-dan-chudym-nepomaha-co-tedy`
- [Filmové pobídky: Musk a Pánek](app/blog/filmove-pobidky-musk-a-panek/content.md) → `/blog/filmove-pobidky-musk-a-panek`
- [Proč stát daní už zdaněné](app/blog/proc-stat-dani-uz-zdanene/content.md) → `/blog/proc-stat-dani-uz-zdanene`
- [Daně, typografie a Malý princ](app/blog/dane-typografie-a-maly-princ/content.md) → `/blog/dane-typografie-a-maly-princ`
- [Dekonstrukce státu vs. Chytřejší daně](app/blog/dekonstrukce-statu-vs-chytrejsi-dane/content.md) → `/blog/dekonstrukce-statu-vs-chytrejsi-dane`
- [Fact-check: Daňový ráj Evropy](app/blog/fact-check-danovy-raj-evropy/content.md) → `/blog/fact-check-danovy-raj-evropy`
- [„Daníme práci, ale majetek téměř vůbec?“](app/blog/danime-praci-ale-majetek-temer-vubec/content.md) → `/blog/danime-praci-ale-majetek-temer-vubec`
- [Fact-check: švarcsystém](app/blog/fact-check-svarcsystem/content.md) → `/blog/fact-check-svarcsystem`

### Pitva studie Chytřejší daně (`/blog/zjednodusovaci-a-komplikatori`)

- [Zjednodušovači a komplikátoři (esej)](app/blog/zjednodusovaci-a-komplikatori/content.md) → `/blog/zjednodusovaci-a-komplikatori`
- [Hlavní pitva](app/blog/zjednodusovaci-a-komplikatori/audit/content.md) → `/blog/zjednodusovaci-a-komplikatori/audit`
- Kapitoly (`/blog/zjednodusovaci-a-komplikatori/<slug>`):
  - [01 – Rámování a alternativy](app/blog/zjednodusovaci-a-komplikatori/01-ramovani-a-alternativy/content.md)
  - [02 – Zdanění práce](app/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace/content.md)
  - [03 – Zdanění spotřeby](app/blog/zjednodusovaci-a-komplikatori/03-zdaneni-spotreby/content.md)
  - [04 – Zdanění majetku](app/blog/zjednodusovaci-a-komplikatori/04-zdaneni-majetku/content.md)
  - [05 – Zdanění firem](app/blog/zjednodusovaci-a-komplikatori/05-zdaneni-firem/content.md)
  - [06 – Metodika a obskurantismus](app/blog/zjednodusovaci-a-komplikatori/06-metodika-a-obskurantismus/content.md)

Přehledové a speciální stránky (úvod, `/novinky`, `/publikace`, `/blog`, `/media`, `/o-autorovi`, `/podpora`, `/manifest` a rozpracovaný návrh `/danova-reforma/implementace`) jsou rovněž v [`app/`](app).

## Lokální vývoj a ověření

Požadavky: **Node.js 26** a **pnpm** (`packageManager`: `pnpm@12.31.0`).

```bash
pnpm install       # instalace závislostí
pnpm dev           # lokální vývojový server (Next.js)
pnpm lint          # statická kontrola kódu (oxlint)
pnpm format        # formátování kódu (oxfmt)
pnpm format:check  # kontrola formátování (oxfmt --check)
pnpm build          # statický export do out/ (včetně feedů a kontroly typů v Next.js)
pnpm typecheck      # rychlá kontrola typů bez buildu (next typegen + tsc --noEmit)
pnpm verify:export  # samostatná kontrola vyexportovaného webu v out/
pnpm verify         # kompletní předcommitová kontrola (lint + format + build + verify:export)
```

- `pnpm verify` je jediný příkaz před commitem i v CI: spustí `oxlint`, `oxfmt`, provede čerstvý `next build` (včetně statických Route Handlerů pro `/llms.txt`, `/llms-full.txt` a `/rss.xml` v [`lib/feeds.ts`](lib/feeds.ts) a typové kontroly) a nakonec spustí `verify:export` ([`scripts/verify-export.mjs`](scripts/verify-export.mjs)), který ověří přítomnost očekávaných souborů, neměnnost publikovaných RSS `<pubDate>` a přítomnost přesměrování v `public/_redirects` u zmizelých publikovaných URL proti produkčnímu `/rss.xml` (lokálně při výpadku sítě varuje, v CI po opakování selže), funkčnost interních odkazů, canonical/OG/Twitter metadata, vykreslení vzorců KaTeX a čistotu výsledných HTML, XML, textových i zdrojových souborů (`app/`, `content/blog/diagrams/`, `components/`, `lib/`, `styles/`). Pro rychlý re-run export checku bez nového buildu slouží `pnpm verify:export`.
- Cílové prohlížeče: [`package.json`](package.json) definuje v `browserslist` průběžná okna posledních verzí (`last 2 chrome/edge`, `last 1 firefox`, `last 2 safari/ios_saf major`); technická spodní hranice CSS vlastností je Chrome/Edge 140+, Firefox 158+ a Safari/iOS 26+. CSS spoléhá bez náhrad na `progress()`, typované dělení v `calc()`, `light-dark()` a `:has()`, takže ve starších prohlížečích zůstává typografická škála na mobilních velikostech, nepřenáší se do SVG diagramů nebo se rozpadne barevná paleta.

## Nasazení

Next.js vytváří čistě statický export do adresáře `out/` (`output: "export"` v [`next.config.mjs`](next.config.mjs)), který běží bez serverového kódu na **Cloudflare Workers Static Assets** ([`wrangler.jsonc`](wrangler.jsonc)). Doména `www.dekonstrukcestatu.cz` je nastavená jako Custom Domain Workeru `dekonstrukcestatu` a kořenová doména `dekonstrukcestatu.cz` na ni přesměrovává přes Redirect Rule v Cloudflare zóně.

Každý push do větve `main` spouští dvoufázový workflow [`.github/workflows/deploy.yaml`](.github/workflows/deploy.yaml):

1. **`build`** bez přístupových tajemství provede `pnpm verify` (`lint`, `oxfmt`, `next build` včetně feedů a typové kontroly a `verify:export`), ověří čistotu git stromu (`git status --porcelain`, aby nezůstalo necommitnuté formátování) a předá `out/` jako artefakt.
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
