import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import type { TocItem } from "@/lib/markdown";
import { Cz } from "./Cz";
import { Disclosure } from "./Disclosure";
import { hover } from "@/styles/link";
import { meta } from "@/styles/meta";
import { text } from "@/styles/text";
import { colors, fonts, sizes, supports } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    maxWidth: sizes["--ds-measure"],
    background: `color-mix(in srgb, ${colors["--surface"]} 65%, transparent)`,
  },
  rootEssay: {
    marginInline: "auto",
  },
  body: {
    paddingBlock: {
      default: null,
      [supports.noTextBoxTrim]: "calc(0.5rlh + 1px) calc(0.5rlh - 1px)",
    },
  },
  // Indented beyond the 1.25em hanging indent of wrapped H2 entries.
  sublist: {
    paddingInlineStart: "1.5rem",
  },
  link: {
    display: "block",
    // Wrapped lines hang under the first, so one entry never reads as two.
    paddingInlineStart: "1.25em",
    textIndent: "-1.25em",
    fontSize: fonts["--ds-step--1"],
    fontWeight: 500,
    textDecoration: "none",
    transition: "color 150ms ease",
    transitionDuration: {
      default: null,
      ":active": "0s",
    },
  },
  linkSub: {
    fontWeight: 400,
  },
});

interface TocGroup {
  item: TocItem;
  children: TocItem[];
}

function groupTocItems(items: TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const item of items) {
    if (item.level === 3 && groups.length > 0 && groups[groups.length - 1].item.level === 2) {
      groups[groups.length - 1].children.push(item);
    } else {
      groups.push({ item, children: [] });
    }
  }
  return groups;
}

export const TableOfContents: FC<{
  items: TocItem[];
  defaultOpen?: boolean;
  label?: string;
  /** Standalone essay: centered like the reading measure of its text. */
  essay?: boolean;
}> = ({ items, defaultOpen = false, label = "Kapitoly článku", essay = false }) => {
  if (items.length < 3) return null;

  const groups = groupTocItems(items);

  return (
    <Disclosure
      label={label}
      grid="toc"
      defaultOpen={defaultOpen}
      style={[styles.root, essay && styles.rootEssay]}
      bodyStyle={styles.body}
      summary={
        <>
          <span {...stylex.props(text.metaAccent)}>{label}</span>
          <span {...stylex.props(text.srOnly)}>, </span>
          <span aria-hidden="true" {...stylex.props(meta.separator)}>
            ·
          </span>
          <span>{items.length}</span>
        </>
      }
    >
      <ol>
        {groups.map(({ item, children }) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              {...stylex.props(
                text.bl,
                text.blLink,
                styles.link,
                item.level === 3 ? [hover.mutedToAccent, styles.linkSub] : hover.inkToAccent,
              )}
            >
              <Cz>{item.text}</Cz>
            </a>
            {children.length > 0 && (
              <ol {...stylex.props(styles.sublist)}>
                {children.map((sub) => (
                  <li key={sub.id}>
                    <a
                      href={`#${sub.id}`}
                      {...stylex.props(
                        text.bl,
                        text.blLink,
                        styles.link,
                        hover.mutedToAccent,
                        styles.linkSub,
                      )}
                    >
                      <Cz>{sub.text}</Cz>
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </Disclosure>
  );
};
