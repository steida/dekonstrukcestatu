// Turbopack (next.config.mjs) compiles the JS and this plugin collects the CSS,
// so both must use the same options.
export const stylexOptions = {
  // Show style names and source locations in the inspector on next dev only.
  dev: process.env.NODE_ENV === "development",
  runtimeInjection: false,
  // The default from the next StyleX release on.
  styleResolution: "application-order",
  // Off, because it rewrites (width < 48em) to max-width: 47.99em, which leaves a gap.
  enableMediaQueryOrder: false,
  treeshakeCompensation: true,
  aliases: { "@/*": [`${process.cwd()}/*`] },
  unstable_moduleResolution: { type: "commonJS" },
};

export default {
  plugins: {
    "@stylexjs/postcss-plugin": {
      // Later layers win, so StyleX beats the reset in @layer base.
      useCSSLayers: { before: ["base"] },
      include: ["{app,components,lib,styles}/**/*.{ts,tsx}"],
      babelConfig: {
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ["typescript", "jsx"] },
        plugins: [["@stylexjs/babel-plugin", stylexOptions]],
      },
    },
  },
};
