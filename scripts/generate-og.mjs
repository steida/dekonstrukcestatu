import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { czechNbsp, hyphenWordParts, NBSP } from "../lib/czech-typography.ts";
import { ALL_DOCS, SITE_URL, STATIC_SITE_PAGES } from "../lib/documents.ts";
import { DOPLNENI_COUNT, DOPLNENI_LABEL } from "../lib/doplneni.ts";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(SCRIPT_DIR, "..");
const PUBLIC_DIR = path.join(WEB_ROOT, "public");

/** Hand-crafted / photo / custom-layout OG cards that must never be overwritten. */
const SPECIAL_OG_IMAGES = new Set([
  "/images/og-default.png",
  "/images/og-danova-reforma.png",
  "/images/og-o-autorovi.png",
  "/images/og-podpora.png",
]);

/**
 * Per-card editorial tuning where a page uses a shorter card headline,
 * a specific rubric badge, or a monospace metadata line below the subtitle.
 * Subtitle copy always comes directly from `lib/documents.ts` (SSOT).
 */
const CARD_OVERRIDES = {
  "/blog/milionarska-dan-chudym-nepomaha-co-tedy": {
    // Encourage a balanced 2-line split instead of leaving "Co tedy?" orphaned.
    titleMaxWidth: 740,
  },
  "/blog/filmove-pobidky-musk-a-panek": {
    titleFontSize: 44,
    titleMaxWidth: 940,
  },
  "/blog/fact-check-svarcsystem": {
    rubric: "Blog · Forenzní fact-check",
    title:
      "Kolik andělů se vejde na špičku jehly: Fact-check studie PAQ o švarcsystému",
    titleFontSize: 44,
    titleMaxWidth: 960,
  },
  "/blog/dekonstrukce-statu-vs-chytrejsi-dane": {
    rubric: "Blog · Srovnání",
    title: "Dekonstrukce státu vs. Chytřejší daně",
    titleMaxWidth: 640,
  },
  "/blog/danime-praci-ale-majetek-temer-vubec": {
    rubric: "Blog · Fact-check ČRo",
    title: "„Daníme práci, ale majetek téměř vůbec?“",
    titleMaxWidth: 760,
  },
  "/blog/zjednodusovaci-a-komplikatori": {
    rubric: "Forenzní audit · 224 stran",
    kicker: "224 stran · 6 kapitol · katalog 12 ověřených chyb",
    titleMaxWidth: 820,
  },
  "/blog/zjednodusovaci-a-komplikatori/audit": {
    rubric: "Forenzní audit · Hlavní syntéza",
    title: "Forenzní audit studie Chytřejší daně (224 stran)",
    kicker: "6 kapitol · přes 30 nových mechanik · katalog 12 ověřených chyb",
    titleMaxWidth: 740,
  },
  "/blog/fact-check-danovy-raj-evropy": {
    rubric: "Blog · Forenzní fact-check",
    title: "Fact-check studie PAQ Research: „Daňový ráj Evropy“ (11/2026)",
    titleFontSize: 46,
    titleMaxWidth: 860,
  },
  "/danova-reforma/doplneni": {
    rubric: `Daňová reforma · ${DOPLNENI_LABEL}`,
    title: "Doplnění k Daním na dvě pohlednice: odpovědi na klíčové námitky",
    kicker: `Doplnění #1 až #${DOPLNENI_COUNT} · model Hall–Rabushka (X a Y %)`,
    titleFontSize: 46,
    titleMaxWidth: 880,
  },
  "/danova-reforma/implementace": {
    rubric: "Daňová reforma · Implementace",
    kicker:
      "7 čísel · 15 domácností · dvě pohlednice · interaktivní kalkulačka",
    titleMaxWidth: 680,
  },
};

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatCzechHtml(value) {
  const nbspText = czechNbsp(value).replaceAll("MF ČR", `MF${NBSP}ČR`);
  return hyphenWordParts(nbspText)
    .map((part) => {
      if (typeof part !== "string") {
        return `<span class="nowrap">${escapeHtml(part.word)}</span>`;
      }
      return escapeHtml(part).replaceAll(
        /\d+–\d+%?/g,
        (range) => `<span class="nowrap">${range}</span>`,
      );
    })
    .join("");
}

function findPlaywrightBrowser() {
  const cacheDirs = [
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  ];
  for (const cacheDir of cacheDirs) {
    if (!fs.existsSync(cacheDir)) continue;
    const entries = fs
      .readdirSync(cacheDir)
      .filter((name) => name.startsWith("chromium_headless_shell-"))
      .toSorted()
      .toReversed();
    for (const dir of entries) {
      const base = path.join(cacheDir, dir);
      const candidates = [
        path.join(
          base,
          "chrome-headless-shell-mac-arm64",
          "chrome-headless-shell",
        ),
        path.join(
          base,
          "chrome-headless-shell-mac-x64",
          "chrome-headless-shell",
        ),
        path.join(
          base,
          "chrome-headless-shell-linux64",
          "chrome-headless-shell",
        ),
        path.join(base, "chrome-linux", "headless_shell"),
      ];
      for (const bin of candidates) {
        if (fs.existsSync(bin)) return bin;
      }
    }
  }
  return null;
}

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const playwrightBin = findPlaywrightBrowser();
  if (playwrightBin) return playwrightBin;

  const systemCandidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  for (const bin of systemCandidates) {
    if (fs.existsSync(bin)) return bin;
  }

  throw new Error(
    "No headless Chrome/Chromium executable found. Set CHROME_PATH or install Playwright Chromium.",
  );
}

function loadFontFaceCss() {
  const buildDirs = [
    {
      chunksDir: path.join(WEB_ROOT, ".next", "static", "chunks"),
      mediaDir: path.join(WEB_ROOT, ".next", "static", "media"),
    },
    {
      chunksDir: path.join(WEB_ROOT, "out", "_next", "static", "chunks"),
      mediaDir: path.join(WEB_ROOT, "out", "_next", "static", "media"),
    },
  ];

  for (const { chunksDir, mediaDir } of buildDirs) {
    if (!fs.existsSync(chunksDir) || !fs.existsSync(mediaDir)) continue;
    const cssFiles = fs
      .readdirSync(chunksDir)
      .filter((name) => name.endsWith(".css"));
    for (const fileName of cssFiles) {
      const css = fs.readFileSync(path.join(chunksDir, fileName), "utf8");
      if (css.includes("IBM Plex Sans") && css.includes("IBM Plex Mono")) {
        const mediaUrlBase = pathToFileURL(mediaDir).href.replace(/\/?$/, "/");
        return css.replaceAll("url(../media/", `url(${mediaUrlBase}`);
      }
    }
  }

  throw new Error(
    "Local IBM Plex font CSS not found in .next/static/chunks or out/_next/static/chunks. Run `pnpm build` first.",
  );
}

function deriveRubric(entry) {
  const category = entry.category ?? "Publikace";
  if (entry.sitemapHub === "blog") {
    return `Blog · ${category}`;
  }
  return category;
}

function collectStandardCards() {
  const cardsByImage = new Map();
  for (const entry of [...ALL_DOCS, ...STATIC_SITE_PAGES]) {
    const ogImage = entry.ogImage;
    if (
      !ogImage ||
      !ogImage.startsWith("/images/og-") ||
      SPECIAL_OG_IMAGES.has(ogImage)
    ) {
      continue;
    }
    if (cardsByImage.has(ogImage)) continue;

    const override = CARD_OVERRIDES[entry.url] ?? {};
    const rawTitle = override.title ?? entry.title;
    const defaultFontSize =
      rawTitle.length <= 24 ? 58 : rawTitle.length >= 68 ? 46 : 50;

    cardsByImage.set(ogImage, {
      ogImage,
      outputPath: path.join(PUBLIC_DIR, ogImage.replace(/^\/+/, "")),
      url: entry.url,
      rubric: (override.rubric ?? deriveRubric(entry)).toUpperCase(),
      title: rawTitle,
      subtitle: override.subtitle ?? entry.description,
      kicker: override.kicker ?? null,
      titleFontSize: override.titleFontSize ?? defaultFontSize,
      titleMaxWidth: override.titleMaxWidth ?? 960,
      subtitleMaxWidth: override.subtitleMaxWidth ?? 880,
    });
  }
  return [...cardsByImage.values()];
}

function renderCardHtml(card, fontCss) {
  const displayDomain = new URL(SITE_URL).host;
  const kickerHtml = card.kicker
    ? `<p class="kicker">${formatCzechHtml(card.kicker)}</p>`
    : "";

  return `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8" />
<style>
${fontCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background: #f7f4ed;
  font-family: "IBM Plex Sans", sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 12px;
  background: #a81e1e;
}
.card {
  position: absolute;
  left: 43px;
  top: 38px;
  width: 1114px;
  height: 474px;
  background: #fcfbf8;
  border: 1px solid #dfdad0;
  display: flex;
  flex-direction: column;
  padding: 0 42px;
}
.header {
  height: 106px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2px solid #171614;
}
.brand {
  display: flex;
  align-items: center;
  gap: 20px;
}
.logo {
  width: 42px;
  height: 42px;
  color: #171614;
  flex-shrink: 0;
}
.brand-name {
  font-family: "IBM Plex Mono", monospace;
  font-weight: 700;
  font-size: 20px;
  letter-spacing: 0.10em;
  color: #171614;
  line-height: 1;
}
.badge {
  height: 36px;
  padding: 0 20px;
  background: #a81e1e;
  color: #fcfbf8;
  font-family: "IBM Plex Mono", monospace;
  font-weight: 600;
  font-size: 13.5px;
  letter-spacing: 0.14em;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  line-height: 1;
}
.body {
  flex: 1;
  display: flex;
  align-items: center;
}
.content {
  border-left: 8px solid #a81e1e;
  padding-left: 30px;
  padding-top: 2px;
  padding-bottom: 2px;
  max-width: 980px;
}
.title {
  font-family: "IBM Plex Sans", sans-serif;
  font-weight: 700;
  font-size: ${card.titleFontSize}px;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #171614;
  max-width: ${card.titleMaxWidth}px;
  text-wrap: balance;
}
.subtitle {
  margin-top: 18px;
  max-width: ${card.subtitleMaxWidth}px;
  font-family: "IBM Plex Sans", sans-serif;
  font-weight: 400;
  font-size: 22px;
  line-height: 1.44;
  color: #524d46;
  text-wrap: pretty;
}
.kicker {
  margin-top: 14px;
  font-family: "IBM Plex Mono", monospace;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.3;
  color: #524d46;
}
.nowrap {
  white-space: nowrap;
}
.footer {
  height: 59px;
  border-top: 1px solid #dfdad0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.url {
  font-family: "IBM Plex Mono", monospace;
  font-weight: 500;
  font-size: 16px;
  color: #a81e1e;
  letter-spacing: 0.01em;
}
.author-wrap {
  display: flex;
  align-items: center;
}
.dots {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 20px;
}
.dot-red {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #d93829;
}
.sq-blue {
  width: 14px;
  height: 14px;
  background: #007cc3;
}
.sq-yellow {
  width: 14px;
  height: 14px;
  background: #ebc024;
}
.author {
  font-family: "IBM Plex Mono", monospace;
  font-weight: 700;
  font-size: 16px;
  color: #171614;
}
</style>
</head>
<body>
  <div class="top-bar"></div>
  <div class="card">
    <div class="header">
      <div class="brand">
        <svg class="logo" viewBox="0 0 100 100" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd">
          <path d="M 38,100 L 0,100 L 0,0 L 17.649,0 A 39.5,39.5 0 0 0 30.826,52.845 L 48.453,64.038 A 19.5,19.5 0 0 1 38,100 Z" />
          <path d="M 52,0 A 48,50 0 0 1 75.205,93.769 A 39.5,39.5 0 0 0 59.174,47.155 L 41.547,35.962 A 19.5,19.5 0 0 1 52,0 Z" />
        </svg>
        <div class="brand-name">DEKONSTRUKCE STÁTU</div>
      </div>
      <div class="badge">${escapeHtml(card.rubric)}</div>
    </div>
    <div class="body">
      <div class="content">
        <h1 class="title">${formatCzechHtml(card.title)}</h1>
        <p class="subtitle">${formatCzechHtml(card.subtitle)}</p>
        ${kickerHtml}
      </div>
    </div>
    <div class="footer">
      <div class="url">${escapeHtml(displayDomain)}</div>
      <div class="author-wrap">
        <div class="dots">
          <span class="dot-red"></span>
          <span class="sq-blue"></span>
          <span class="sq-yellow"></span>
        </div>
        <div class="author">Daniel Steigerwald</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const filters = process.argv.slice(2);
const browserBin = findBrowserExecutable();
const fontCss = loadFontFaceCss();
const allCards = collectStandardCards();
const cards =
  filters.length > 0
    ? allCards.filter((card) =>
        filters.some((f) => card.ogImage.includes(f) || card.url.includes(f)),
      )
    : allCards;

if (cards.length === 0) {
  console.error(
    `No matching standard OG cards for filter(s): ${filters.join(", ")}`,
  );
  process.exit(1);
}

const isHeadlessShell = path.basename(browserBin).includes("headless");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ds-og-"));

try {
  for (const card of cards) {
    const htmlPath = path.join(
      tmpDir,
      `${path.basename(card.ogImage, ".png")}.html`,
    );
    fs.writeFileSync(htmlPath, renderCardHtml(card, fontCss), "utf8");

    const args = [
      ...(isHeadlessShell ? [] : ["--headless=new"]),
      `--screenshot=${card.outputPath}`,
      "--window-size=1200,630",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--disable-gpu",
      pathToFileURL(htmlPath).href,
    ];
    execFileSync(browserBin, args, { stdio: ["ignore", "ignore", "pipe"] });
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(
  `Generated ${cards.length} standard OG card(s) into public/images/.`,
);
