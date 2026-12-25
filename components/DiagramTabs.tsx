import * as stylex from "@stylexjs/stylex";
import { type FC, type KeyboardEvent, useRef } from "react";
import { Cz } from "./Cz";
import { selected } from "@/styles/button";
import { figure, tabs as styles } from "@/styles/figure";
import { layout } from "@/styles/layout";
import { text } from "@/styles/text";

export interface DiagramTab {
  readonly key: string;
  readonly shortNum: string;
  readonly tabLabel: string;
  /** Two parts, which wrap as wholes. */
  readonly tabMeta: readonly [string, string];
  readonly ariaMeta: string;
}

export const getDiagramTabId = (id: string, tab: DiagramTab): string =>
  `${id}-tab-${tab.key}`;

/** The variants of a diagram. Arrows, Home and End move between them. */
export const DiagramTabs: FC<{
  /** The id of the diagram. */
  id: string;
  panelId: string;
  label: string;
  tabs: readonly DiagramTab[];
  activeIndex: number;
  onSelect: (index: number) => void;
}> = ({ id, panelId, label, tabs, activeIndex, onSelect }) => {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelId = `${id}-tabs-label`;
  const isPair = tabs.length === 2;

  const handleKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft")
      next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    onSelect(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      data-grid="diagram-controls"
      {...stylex.props(
        layout.narrow,
        figure.controls,
        isPair ? styles.controls2 : styles.controls3,
      )}
    >
      <p id={labelId} {...stylex.props(styles.label)}>
        <Cz>{label}</Cz>
      </p>
      <div
        {...stylex.props(styles.list, isPair ? styles.list2 : styles.list3)}
        role="tablist"
        aria-labelledby={labelId}
      >
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={getDiagramTabId(id, tab)}
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls={panelId}
              aria-label={`${tab.shortNum} ${tab.tabLabel}, ${tab.ariaMeta}`}
              data-grid="diagram-tab"
              {...stylex.props(
                styles.tab,
                isActive ? styles.tabActive : styles.tabIdle,
              )}
              onClick={() => onSelect(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <span
                {...stylex.props(styles.num, isActive && styles.numActive)}
                aria-hidden="true"
              >
                {tab.shortNum}
              </span>
              <span {...stylex.props(styles.body)} aria-hidden="true">
                <span
                  {...stylex.props(
                    styles.title,
                    isActive && selected.underline,
                  )}
                >
                  <Cz>{tab.tabLabel}</Cz>
                </span>
                <span {...stylex.props(styles.meta)}>
                  <span {...stylex.props(text.nowrap)}>{tab.tabMeta[0]}</span>
                  <span {...stylex.props(text.nowrap, styles.metaSecond)}>
                    {tab.tabMeta[1]}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
