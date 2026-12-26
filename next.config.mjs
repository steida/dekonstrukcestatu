import { stylexOptions } from "./postcss.config.mjs";

/** @type {import('next').NextConfig} */
export default {
  // A static site in out/, served by Cloudflare (see wrangler.jsonc).
  output: "export",
  reactCompiler: true,
  experimental: {
    turbopackRustReactCompiler: true,
  },
  // The export has no image optimizer.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.md": { type: "text" },
      "*.svg": { condition: { query: "?raw" }, type: "text" },
      "*.{ts,tsx}": {
        condition: {
          all: [{ not: "foreign" }, { content: /@stylexjs\/stylex/ }],
        },
        loaders: [
          { loader: "./scripts/stylex-loader.mjs", options: stylexOptions },
        ],
      },
    },
  },
};
