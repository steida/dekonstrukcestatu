import {
  cloneElement,
  createElement,
  type FC,
  Fragment,
  isValidElement,
  type ReactNode,
} from "react";
import { czechNbsp, hyphenWordParts } from "@/lib/czech-typography";

// Text inside these elements is kept verbatim.
const VERBATIM = new Set(["code", "pre", "kbd", "samp", "script", "style", "svg"]);

/**
 * Czech non-breaking spaces and dashes, and hyphenated words kept whole in a
 * .ds-nowrap span (see hyphenWordParts). English parts (lang="en") keep
 * their hyphens breakable.
 */
const typeset = (text: string, english: boolean): ReactNode => {
  const spaced = czechNbsp(text);
  if (english) return spaced;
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
      { key: `${pos}-${part.word}`, className: part.className },
      part.word,
    );
  });
};

/**
 * Applies Czech typography (see typeset) to every text node of hand-written
 * JSX, recursively. Adjacent string children are merged first so
 * Prettier patterns like `a{" "}<Link>` (" a" + " ") stay in one string and
 * get the non-breaking space. Runs on the server, so it ships no JS.
 */
const cz = (node: ReactNode, english = false): ReactNode => {
  if (typeof node === "string") return typeset(node, english);
  if (Array.isArray(node)) {
    const out: ReactNode[] = [];
    let pending = "";
    const flush = () => {
      if (pending) {
        out.push(typeset(pending, english));
        pending = "";
      }
    };
    for (const child of node) {
      if (typeof child === "string") {
        pending += child;
      } else {
        flush();
        out.push(cz(child, english));
      }
    }
    flush();
    return out;
  }
  // A nested <Cz> typesets its own children, and a .ds-nowrap span is done;
  // going into either would wrap the same word twice.
  if (
    isValidElement<{ className?: string }>(node) &&
    (node.type === Cz || String(node.props.className ?? "").startsWith("ds-nowrap"))
  ) {
    return node;
  }
  if (
    isValidElement<{ children?: ReactNode; lang?: string }>(node) &&
    node.props.children !== undefined &&
    !(typeof node.type === "string" && VERBATIM.has(node.type))
  ) {
    const next = cz(node.props.children, english || String(node.props.lang ?? "").startsWith("en"));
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
