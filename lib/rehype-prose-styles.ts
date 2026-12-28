import * as stylex from "@stylexjs/stylex";
import type { Element, Root, RootContent } from "hast";
import { ARTICLE_MARKER_VALUE_RE } from "./article-markers";
import { ruled } from "@/styles/layout";
import { hover, link } from "@/styles/link";
import { codeBlock, prose, table } from "@/styles/prose";
import { headingMarker } from "@/styles/prose.stylex";
import { scrollTable } from "@/styles/table";
import { text } from "@/styles/text";
import type { Styles } from "@/styles/types";

/** What the earlier steps know about an element. Never written to the HTML. */
type ProseRole =
  | "codeBlock"
  | "codeNowrap"
  | "codeNowrapMd"
  | "codeNowrapLg"
  | "footnote"
  | "footnoteBack"
  | "footnoteRef"
  | "headingTail"
  | "headingTailLong"
  | "nowrap"
  | "nowrapMd"
  | "spacedList"
  | "srOnly"
  | "table";

declare module "hast" {
  interface ElementData {
    role?: ProseRole;
    /** The first column of the table only has short values, such as years. */
    narrowFirstColumn?: boolean;
  }
}

interface Place {
  parent: Root | Element;
  previous?: Element;
  next?: Element;
}

interface Context {
  essay: boolean;
  inHeading?: boolean;
  inLink?: boolean;
  inQuote?: boolean;
}

const HEADINGS = new Set(["h2", "h3", "h4", "h5"]);

const isElement = (node: RootContent): node is Element =>
  node.type === "element";
const childElements = (parent: Root | Element) =>
  (parent.children as RootContent[]).filter(isElement);
const isTag = (node: Root | Element | undefined, ...tags: string[]) =>
  node?.type === "element" && tags.includes(node.tagName);
const isList = (node: Root | Element | undefined) => isTag(node, "ul", "ol");
const hasRole = (node: Root | Element | undefined, role: ProseRole) =>
  node?.type === "element" && node.data?.role === role;
const hasClass = (node: Element, name: string) =>
  Array.isArray(node.properties.className) &&
  node.properties.className.includes(name);
const isTable = (node: Element) => hasRole(node, "table");
/** Tables and formulas keep their margins even at the edges of an article. */
const isScroller = (node: Element) =>
  isTable(node) || hasClass(node, "katex-display");

/** A list whose last item ends with a quote. */
const endsWithQuote = (node: Element | undefined): boolean => {
  if (!node || !isList(node)) return false;
  const lastItem = childElements(node).at(-1);
  return (
    lastItem !== undefined &&
    isTag(childElements(lastItem).at(-1), "blockquote")
  );
};

const setStyles = (node: Element, ...styles: Styles[]) => {
  const { className } = stylex.props(...styles);
  if (className)
    node.properties = { ...node.properties, className: className.split(" ") };
};

/** Blocks whose own style has margins. Others, such as <div>, have none to replace. */
const hasMargins = (node: Element) =>
  isScroller(node) ||
  hasRole(node, "codeBlock") ||
  isTag(node, "p", "h2", "h3", "h4", "h5", "ul", "ol", "blockquote", "hr");

/** The space above an element, unless it is just the margin of its own style. */
const startSpace = (
  node: Element,
  { parent, previous }: Place,
  { inQuote }: Context,
): Styles => {
  const inItem = isTag(parent, "li");
  const isSection = isTag(node, "h2", "h3");
  const isItemText = inItem && isTag(node, "p", "ul", "ol");
  const isTight =
    isItemText &&
    !hasRole(node, "spacedList") &&
    !hasRole(previous, "spacedList") &&
    !(isTag(node, "p") && isTag(previous, "p"));
  if (isTight) return prose.first;
  if (inItem && hasRole(previous, "spacedList")) {
    return endsWithQuote(previous) ? prose.afterListedQuote : prose.lineBefore;
  }
  if (!hasMargins(node)) return null;
  if (isTag(previous, "blockquote") && !isSection && !isScroller(node)) {
    return isItemText ? prose.afterListedQuote : prose.afterQuote;
  }
  if (endsWithQuote(previous) && !isSection && !isScroller(node))
    return prose.afterListedQuote;
  const isFirst =
    !previous &&
    (parent.type === "root" ? !isScroller(node) : inQuote && isTag(node, "p"));
  return isFirst && prose.first;
};

/** The same below it. */
const endSpace = (
  node: Element,
  { parent, next }: Place,
  { inQuote }: Context,
): Styles => {
  if (isTag(parent, "li") && isTag(node, "p", "ul", "ol")) return prose.last;
  if (!next && parent.type === "root")
    return isScroller(node) ? prose.lastOnPaper : prose.last;
  if (!next && inQuote && isTag(node, "p")) return prose.last;
  return endsWithQuote(node) && prose.endsWithQuote;
};

/** The space around a block, and the centered measure of essays. */
const blockStyles = (node: Element, place: Place, context: Context): Styles => [
  startSpace(node, place, context),
  endSpace(node, place, context),
  context.essay &&
    place.parent.type === "root" &&
    !isScroller(node) &&
    !hasRole(node, "codeBlock") &&
    prose.centered,
];

const itemStyles = (item: Element, { parent, previous }: Place): Styles => {
  const children = childElements(item);
  const previousChildren = previous ? childElements(previous) : [];
  const isSpaced =
    previous !== undefined &&
    (hasRole(parent, "spacedList") ||
      previousChildren.some((child) => hasRole(child, "spacedList")));
  const lastBefore = previousChildren.at(-1);
  return [
    prose.li,
    isTag(parent, "ul") ? prose.ulItem : prose.olItem,
    children.some((child) => isTag(child, "p", "ul", "ol", "blockquote")) &&
      prose.liBlocks,
    isSpaced &&
      (isTag(lastBefore, "blockquote") || endsWithQuote(lastBefore)
        ? prose.afterListedQuote
        : prose.lineBefore),
  ];
};

const linkStyles = (node: Element, { inHeading }: Context): Styles => {
  if (inHeading && node.properties.ariaHidden === "true")
    return [link.base, prose.link, prose.anchor];
  return [
    link.base,
    prose.link,
    inHeading && prose.linkInHeading,
    hasRole(node, "footnoteRef") && [hover.underline, prose.footnoteRef],
    hasRole(node, "footnoteBack") && prose.footnoteBack,
  ];
};

const elementStyles = (
  node: Element,
  place: Place,
  context: Context,
): Styles => {
  const { parent, previous, next } = place;
  switch (node.tagName) {
    case "p":
      return [
        prose.p,
        hasRole(node, "footnote") && prose.footnote,
        isTag(parent, "li") &&
          isTag(next, "ul", "ol", "blockquote") &&
          prose.keepWithNext,
        blockStyles(node, place, context),
      ];
    case "h2":
      return [
        ruled.top,
        prose.h2,
        headingMarker,
        blockStyles(node, place, context),
        parent.type === "root" && !previous && prose.h2First,
      ];
    case "h3":
      return [prose.h3, headingMarker, blockStyles(node, place, context)];
    case "h4":
    case "h5":
      return [prose.h4, headingMarker, blockStyles(node, place, context)];
    case "ul":
      return [prose.ul, blockStyles(node, place, context)];
    case "ol":
      return [prose.ol, blockStyles(node, place, context)];
    case "li":
      return itemStyles(node, place);
    case "blockquote":
      return [
        prose.quote,
        context.essay && prose.pullQuote,
        blockStyles(node, place, context),
      ];
    case "hr":
      return [
        prose.hr,
        blockStyles(node, place, context),
        isTag(next, "h2") && prose.hrBeforeH2,
      ];
    case "strong":
      return prose.strong;
    case "a":
      return linkStyles(node, context);
    case "code":
      return [
        prose.code,
        context.inLink && prose.codeInLink,
        context.inQuote && prose.codeInQuote,
        hasRole(node, "codeNowrap") && prose.codeNowrap,
        hasRole(node, "codeNowrapMd") && prose.codeNowrapMd,
        hasRole(node, "codeNowrapLg") && prose.codeNowrapLg,
      ];
    case "span":
      return [
        hasRole(node, "headingTail") && prose.headingTail,
        hasRole(node, "headingTailLong") && prose.codeNowrapMd,
        hasRole(node, "nowrap") && text.nowrap,
        hasRole(node, "nowrapMd") && text.nowrapMd,
        hasRole(node, "srOnly") && text.srOnly,
      ];
    default:
      return blockStyles(node, place, context);
  }
};

const styleCodeBlock = (node: Element, place: Place, context: Context) => {
  setStyles(node, codeBlock.root, blockStyles(node, place, context));
  for (const child of childElements(node)) {
    const [inner] = childElements(child);
    setStyles(child, child.tagName === "pre" ? codeBlock.pre : codeBlock.bar);
    setStyles(inner, child.tagName === "pre" ? codeBlock.code : codeBlock.lang);
  }
};

const styleTable = (wrap: Element, place: Place, context: Context) => {
  setStyles(
    wrap,
    scrollTable.wrap,
    table.wrap,
    blockStyles(wrap, place, context),
  );
  const [root] = childElements(wrap);
  const sections = childElements(root);
  const isWide = sections.some(
    (section) =>
      isTag(section, "thead") &&
      childElements(section).some((row) => childElements(row).length > 3),
  );
  const hasSentences = wrap.properties.dataProse === "true";
  setStyles(
    root,
    table.root,
    hasSentences && table.rootSentences,
    isWide && (hasSentences ? table.rootWideSentences : table.rootWide),
    isWide && !wrap.data?.narrowFirstColumn && table.rootWideFirst,
  );
  for (const section of sections) {
    const isHead = section.tagName === "thead";
    setStyles(
      section,
      isHead ? [ruled.bottomMed, table.head] : table.body,
      hasSentences && (isHead ? table.headSentences : table.bodySentences),
    );
    const rows = childElements(section);
    rows.forEach((row, rowIndex) => {
      setStyles(
        row,
        scrollTable.row,
        !isHead && rowIndex < rows.length - 1 && ruled.bottom,
        !isHead && rowIndex % 2 === 1 && table.rowEven,
      );
      const cells = childElements(row);
      cells.forEach((cell, index) => {
        const { align } = cell.properties;
        const isNumeric = align === "right" || align === "center";
        setStyles(
          cell,
          isHead ? table.th : table.td,
          isHead && hasSentences && table.thSentences,
          isWide && (hasSentences || !isNumeric) && table.textCell,
          align === "right" && table.right,
          align === "center" && table.center,
          index === 0 && [scrollTable.firstCell, table.firstCell],
          index === cells.length - 1 && scrollTable.lastCell,
        );
        styleChildren(cell, childElements(cell), context);
      });
    });
  }
};

const styleChildren = (
  parent: Root | Element,
  elements: Element[],
  context: Context,
) => {
  elements.forEach((node, index) => {
    const place: Place = {
      parent,
      previous: elements[index - 1],
      next: elements[index + 1],
    };
    if (hasRole(node, "codeBlock")) styleCodeBlock(node, place, context);
    else if (isTable(node)) styleTable(node, place, context);
    else if (hasClass(node, "katex-display")) {
      setStyles(node, prose.math, blockStyles(node, place, context));
      // The style sheet of KaTeX needs its class.
      node.properties.className = [
        "katex-display",
        ...(node.properties.className as string[]),
      ];
    } else if (!hasClass(node, "katex")) {
      // remark-gfm hides the heading of its footnotes with this class.
      setStyles(
        node,
        hasClass(node, "sr-only")
          ? text.srOnly
          : elementStyles(node, place, context),
      );
      styleChildren(node, childElements(node), {
        ...context,
        inHeading: context.inHeading || HEADINGS.has(node.tagName),
        inLink: context.inLink || node.tagName === "a",
        inQuote: context.inQuote || node.tagName === "blockquote",
      });
    }
  });
};

/**
 * A comment in capitals, such as <!-- DIAGRAM_X -->. The page replaces it and puts the text
 * before and after it into separate wrappers.
 */
const isSplitMarker = (node: RootContent) =>
  node.type === "comment" && ARTICLE_MARKER_VALUE_RE.test(node.value);

/**
 * The last step of the Markdown pipeline: gives every element its styles from
 * `styles/prose.ts`. The HTML is final here, so neighbors and parents are plain conditions.
 */
export function rehypeProseStyles({ essay = false }: { essay?: boolean } = {}) {
  return (tree: Root) => {
    let part: Element[] = [];
    const parts = [part];
    for (const node of tree.children) {
      if (isSplitMarker(node)) parts.push((part = []));
      else if (isElement(node)) part.push(node);
    }
    for (const elements of parts) styleChildren(tree, elements, { essay });
  };
}
