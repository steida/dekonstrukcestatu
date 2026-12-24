// oxlint-disable oxc/no-this-in-exported-function -- the loader API passes its context as `this`
import { transformAsync } from "@babel/core";

// Compiles StyleX in Turbopack without a Babel config, so SWC keeps the rest.
// The next StyleX release has it built in: replace this file with withStylex()
// from @stylexjs/postcss-plugin/next (https://github.com/facebook/stylex/pull/2126).
export default async function stylexLoader(source, inputSourceMap) {
  const callback = this.async();
  try {
    const { code, map } = await transformAsync(source, {
      filename: this.resourcePath,
      babelrc: false,
      configFile: false,
      sourceMaps: true,
      inputSourceMap: inputSourceMap || undefined,
      parserOpts: { plugins: ["typescript", "jsx"] },
      plugins: [["@stylexjs/babel-plugin", this.getOptions()]],
    });
    callback(null, code, map);
  } catch (error) {
    callback(error);
  }
}
