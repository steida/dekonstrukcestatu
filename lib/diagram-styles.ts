import * as stylex from "@stylexjs/stylex";
import type { Element, Root } from "hast";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { figure, svgMod, svgText, svgTone } from "@/styles/design";
import type { Styles } from "@/styles/types";

const ROLES = {
  eyebrow: svgText.eyebrow,
  title: svgText.title,
  head: svgText.head,
  point: svgText.point,
  label: svgText.label,
  data: svgText.data,
  metric: svgText.metric,
} as const;

type SvgRole = keyof typeof ROLES;

const MONO_ROLES = new Set<SvgRole>(["eyebrow", "data", "metric"]);

const TONES = {
  ink: svgTone.ink,
  muted: svgTone.muted,
  faint: svgTone.faint,
  accent: svgTone.accent,
  blue: svgTone.blue,
  ochre: svgTone.ochre,
  inv: svgTone.inv,
  onYellow: svgTone.onYellow,
} as const;

type SvgTone = keyof typeof TONES;

const processor = unified().use(rehypeRaw).use(rehypeStringify);

const FORBIDDEN_SVG_CSS_RE =
  /(?<![\w-])(?:(?:font(?:-(?:size|family|weight|style|variant-numeric))?|letter-spacing|text-transform)\s*:|fill\s*:\s*#)/i;

const FORBIDDEN_TEXT_PROPS = new Set([
  "fontsize",
  "fontfamily",
  "fontweight",
  "fontstyle",
  "letterspacing",
  "texttransform",
  "fontvariantnumeric",
]);

const assertCleanTextNode = (node: Element, file: string): void => {
  for (const [key, value] of Object.entries(node.properties)) {
    if (value === undefined || value === null || value === false) continue;
    const norm = key.toLowerCase().replaceAll("-", "");
    if (FORBIDDEN_TEXT_PROPS.has(norm)) {
      throw new Error(
        `Forbidden inline attribute "${key}" on <${node.tagName}> in ${file}`,
      );
    }
    const text = String(value).trim();
    if (norm === "fill" && text.startsWith("#")) {
      throw new Error(
        `Forbidden hardcoded hex fill="${text}" on <${node.tagName}> in ${file}`,
      );
    }
    if (
      norm === "style" &&
      FORBIDDEN_SVG_CSS_RE.test(text.replace(/\/\*[\s\S]*?\*\//g, ""))
    ) {
      throw new Error(
        `Forbidden inline typography/fill style on <${node.tagName}> in ${file}`,
      );
    }
  }
};

const appendStyles = (node: Element, ...styles: Styles[]) => {
  const { className, "data-style-src": source } = stylex.props(...styles);
  if (className) {
    const rawClass: unknown = node.properties.className;
    const existing = Array.isArray(rawClass)
      ? rawClass.map(String)
      : typeof rawClass === "string"
        ? rawClass.split(/\s+/).filter(Boolean)
        : [];
    node.properties.className = [...existing, ...className.split(" ")];
  }
  if (source) {
    const existingSource =
      typeof node.properties["data-style-src"] === "string"
        ? node.properties["data-style-src"]
        : "";
    node.properties["data-style-src"] = existingSource
      ? `${existingSource}; ${source}`
      : source;
  }
};

const propString = (value: unknown): string | undefined =>
  value === undefined || value === null ? undefined : String(value);

const styleTextTree = (
  node: Element,
  parentMono: boolean,
  file: string,
): void => {
  if (node.tagName === "text" || node.tagName === "tspan") {
    assertCleanTextNode(node, file);
  }

  const rawRole = propString(node.properties.dataRole);
  const rawTone = propString(node.properties.dataTone);
  const rawEmphasis = propString(node.properties.dataEmphasis);
  const rawMono = propString(node.properties.dataMono);
  const rawItalic = propString(node.properties.dataItalic);
  const rawHalo = propString(node.properties.dataHalo);
  const rawStep = propString(node.properties.dataStep);

  if (node.tagName === "text" && rawRole === undefined) {
    throw new Error(`Missing data-role on <text> in ${file}`);
  }

  let roleStyle: Styles = null;
  let isMono = parentMono;

  if (rawRole !== undefined) {
    if (!Object.hasOwn(ROLES, rawRole)) {
      throw new Error(`Unknown data-role="${rawRole}" in ${file}`);
    }
    const role = rawRole as SvgRole;
    roleStyle = ROLES[role];
    isMono = MONO_ROLES.has(role);
  }

  let toneStyle: Styles = null;
  if (rawTone !== undefined) {
    if (!Object.hasOwn(TONES, rawTone)) {
      throw new Error(`Unknown data-tone="${rawTone}" in ${file}`);
    }
    toneStyle = TONES[rawTone as SvgTone];
  }

  let monoStyle: Styles = null;
  if (rawMono !== undefined) {
    if (rawMono !== "true") {
      throw new Error(
        `Invalid data-mono="${rawMono}" in ${file} (expected "true")`,
      );
    }
    monoStyle = svgMod.mono;
    isMono = true;
  }

  let emphasisStyle: Styles = null;
  if (rawEmphasis !== undefined) {
    if (rawEmphasis === "strong") {
      emphasisStyle = isMono ? svgMod.bold : svgMod.strong;
    } else if (rawEmphasis === "normal") {
      emphasisStyle = svgMod.regular;
    } else {
      throw new Error(
        `Unknown data-emphasis="${rawEmphasis}" in ${file} (expected "strong" or "normal")`,
      );
    }
  }

  let italicStyle: Styles = null;
  if (rawItalic !== undefined) {
    if (rawItalic !== "true") {
      throw new Error(
        `Invalid data-italic="${rawItalic}" in ${file} (expected "true")`,
      );
    }
    italicStyle = svgMod.italic;
  }

  let haloStyle: Styles = null;
  if (rawHalo !== undefined) {
    if (rawHalo !== "true") {
      throw new Error(
        `Invalid data-halo="${rawHalo}" in ${file} (expected "true")`,
      );
    }
    haloStyle = svgMod.halo;
  }

  let stepStyle: Styles = null;
  if (rawStep !== undefined) {
    if (rawStep !== "1") {
      throw new Error(
        `Unknown data-step="${rawStep}" in ${file} (expected "1")`,
      );
    }
    stepStyle = svgMod.step1;
  }

  if (
    roleStyle ||
    toneStyle ||
    monoStyle ||
    emphasisStyle ||
    italicStyle ||
    haloStyle ||
    stepStyle
  ) {
    appendStyles(
      node,
      roleStyle,
      toneStyle,
      monoStyle,
      emphasisStyle,
      italicStyle,
      haloStyle,
      stepStyle,
    );
  }

  for (const child of node.children) {
    if (child.type === "element") {
      styleTextTree(child, isMono, file);
    }
  }
};

/**
 * Attaches StyleX classes (and dev-mode `data-style-src`) to a raw SVG diagram:
 * `figure.svg` / `figure.svgHero` on the root `<svg>`, and `svgText`/`svgTone`/`svgMod`
 * roles on `<text>` and `<tspan>` elements carrying `data-*` semantic attributes.
 */
export function styleDiagramSvg(
  rawSvg: string,
  file: string,
  isHero = false,
): string {
  const input = {
    type: "root",
    children: [{ type: "raw", value: rawSvg }],
  } as unknown as Root;
  const tree = processor.runSync(input);

  let styledRoot = false;
  visit(tree, "element", (node: Element) => {
    if (node.tagName === "svg" && !styledRoot) {
      styledRoot = true;
      appendStyles(node, figure.svg, isHero && figure.svgHero);
    } else if (node.tagName === "style") {
      const css = node.children
        .map((child) => (child.type === "text" ? child.value : ""))
        .join("")
        .replace(/\/\*[\s\S]*?\*\//g, "");
      const match = css.match(FORBIDDEN_SVG_CSS_RE);
      if (match) {
        throw new Error(
          `Forbidden typography/fill CSS "${match[0]}" inside <style> of ${file}`,
        );
      }
    } else if (node.tagName === "text") {
      styleTextTree(node, false, file);
    }
  });

  if (!styledRoot) {
    throw new Error(`Diagram ${file} does not contain an <svg> element`);
  }

  return processor.stringify(tree);
}
