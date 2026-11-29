import {
  cloneElement,
  createElement,
  type FC,
  Fragment,
  isValidElement,
  type ReactNode,
} from "react";
import { czechNbsp } from "@/lib/czech-typography";

// Text inside these elements is kept verbatim.
const VERBATIM = new Set(["code", "pre", "kbd", "samp", "script", "style"]);

/**
 * Applies Czech non-breaking spaces (see czechNbsp) to every text node of
 * hand-written JSX, recursively. Adjacent string children are merged first so
 * Prettier patterns like `a{" "}<Link>` (" a" + " ") stay in one string and
 * get the non-breaking space. Runs on the server, so it ships no JS.
 */
const cz = (node: ReactNode): ReactNode => {
  if (typeof node === "string") return czechNbsp(node);
  if (Array.isArray(node)) {
    const out: ReactNode[] = [];
    let pending = "";
    const flush = () => {
      if (pending) {
        out.push(czechNbsp(pending));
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
