/** @type {import('next').NextConfig} */
export default {
  // A static site in out/, served by Cloudflare (see wrangler.jsonc).
  output: "export",
  // The export has no image optimizer.
  images: { unoptimized: true },
  experimental: {
    // Turbopack always uses Lightning CSS. Without this flag, next dev wrongly
    // warns that lightningCssFeatures has no effect.
    useLightningcss: true,
    // Expands the @custom-media breakpoints in app/design.css.
    lightningCssFeatures: { include: ["custom-media-queries"] },
  },
};
