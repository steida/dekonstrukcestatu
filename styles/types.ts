import type { CompiledStyles, StyleXArray } from "@stylexjs/stylex";

/**
 * Styles a component accepts, the same type that `stylex.props()` takes.
 * `StyleXStyles` rejects conditions inside pseudo-elements such as `::after`.
 */
export type Styles = StyleXArray<CompiledStyles | null | undefined | false>;
