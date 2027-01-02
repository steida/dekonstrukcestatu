import * as stylex from "@stylexjs/stylex";
import {
  cloneElement,
  createElement,
  type FC,
  Fragment,
  isValidElement,
  type ReactNode,
} from "react";
import { czechNbsp, hyphenWordParts } from "@/lib/czech-typography";
import { text } from "@/styles/design";

// Text inside these elements is kept verbatim.
const VERBATIM = new Set([
  "code",
  "pre",
  "kbd",
  "samp",
  "script",
  "style",
  "svg",
]);

/**
 * Czech non-breaking spaces and dashes, and hyphenated words kept whole in a
 * nowrap span (see hyphenWordParts).
 */
const typeset = (value: string): ReactNode => {
  const spaced = czechNbsp(value);
  const parts = hyphenWordParts(spaced);
  if (parts.length === 1 && typeof parts[0] === "string") return parts[0];
  let offset = 0;
  return parts.map((part) => {
    const pos = offset;
    if (typeof part === "string") {
      offset += part.length;
      return part;
    }
    offset += part.word.length;
    return createElement(
      "span",
      {
        key: `${pos}-${part.word}`,
        ...stylex.props(part.isLong ? text.nowrapMd : text.nowrap),
      },
      part.word,
    );
  });
};

const NOWRAP = new Set(
  [text.nowrap, text.nowrapMd].map((style) => stylex.props(style).className),
);

const CZECH_LANG = /^cs(?:-|$)/i;

/**
 * Applies Czech typography (see typeset) to every text node of hand-written
 * JSX, recursively. Adjacent string children are merged first so
 * Prettier patterns like `a{" "}<a>` (" a" + " ") stay in one string and
 * get the non-breaking space. Elements marked with a non-Czech `lang`
 * attribute (e.g. `lang="en"`) are left untouched. Ships no JS, except in
 * client components.
 */
const cz = (node: ReactNode): ReactNode => {
  if (typeof node === "string") return typeset(node);
  if (Array.isArray(node)) {
    const out: ReactNode[] = [];
    let pending = "";
    const flush = () => {
      if (pending) {
        out.push(typeset(pending));
        pending = "";
      }
    };
    for (const child of node) {
      if (typeof child === "string") {
        pending += child;
      } else {
        flush();
        out.push(cz(child));
      }
    }
    flush();
    return out;
  }
  // A nested <Cz> typesets its own children, a nowrap span is done, and
  // foreign-language elements keep their own typography verbatim.
  if (
    isValidElement<{ className?: string; lang?: string }>(node) &&
    (node.type === Cz ||
      (node.props.className && NOWRAP.has(node.props.className)) ||
      (node.props.lang && !CZECH_LANG.test(node.props.lang)))
  ) {
    return node;
  }
  if (
    isValidElement<{ children?: ReactNode }>(node) &&
    node.props.children !== undefined &&
    !(typeof node.type === "string" && VERBATIM.has(node.type))
  ) {
    const next = cz(node.props.children);
    return Array.isArray(next)
      ? cloneElement(node, undefined, ...next)
      : cloneElement(node, undefined, next);
  }
  return node;
};

/** Wrap a page's hand-written text in <Cz> to get Czech line-break rules. */
export const Cz: FC<{ children: ReactNode }> = ({ children }) => {
  const next = cz(children);
  return Array.isArray(next)
    ? createElement(Fragment, null, ...next)
    : createElement(Fragment, null, next);
};
