import * as stylex from "@stylexjs/stylex";
import {
  colors,
  fonts,
  media,
  rules,
  sizes,
  supports,
} from "@/styles/tokens.stylex";

/** An item with a rule above, except for the first one. */
const ruledItem = {
  paddingBlock: sizes["--v-1"],
  boxShadow: {
    default: null,
    ":not(:first-child)": rules["--rule-top"],
    [media.printOrForcedColors]: {
      ":not(:first-child)": "none",
    },
  },
  borderTopWidth: {
    default: 0,
    [media.printOrForcedColors]: { ":not(:first-child)": "1px" },
  },
  borderTopStyle: "solid",
  borderTopColor: colors["--border"],
} as const;

/** Streams, news and numbered lists. */
export const list = stylex.create({
  stream: {
    "--stream-top": rules["--rule-top"],
    "--stream-under": rules["--rule-under"],
    boxShadow: {
      default: "var(--stream-top), var(--stream-under)",
      [media.printOrForcedColors]: "none",
    },
    borderBottomWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderBottomStyle: "solid",
    borderBottomColor: colors["--border"],
    borderTopWidth: { default: 0, [media.printOrForcedColors]: "1px" },
    borderTopStyle: "solid",
    borderTopColor: colors["--border"],
  },
  streamNoTop: {
    "--stream-top": rules["--no-rule"],
    borderTopWidth: null,
    borderTopStyle: null,
    borderTopColor: null,
  },
  // When a section opening with its own ruled group head follows, the list ends
  // in white space so the head's label is not framed by two rules.
  streamPlainEnd: {
    borderBottomWidth: 0,
    "--stream-under": rules["--no-rule"],
  },
  streamItem: { ...ruledItem },
  streamLinks: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "baseline",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "1.25rem",
  },
  streamItemH2: {
    fontSize: fonts["--ds-step-1"],
    maxWidth: "72ch",
  },
  streamItemH3: {
    maxWidth: "72ch",
  },
  streamItemBody: {
    maxWidth: sizes["--ds-measure"],
  },
  newsItem: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.md]: "16.5rem minmax(0, 1fr)",
    },
    ...ruledItem,
    columnGap: {
      default: null,
      [media.md]: sizes["--ds-gutter"],
    },
    alignItems: {
      default: null,
      [media.md]: "start",
    },
  },
  newsItemBody: {
    minWidth: 0,
  },
  newsItemTitle: {
    textWrap: "balance",
    maxWidth: "72ch",
    fontSize: fonts["--ds-step-0"],
    fontWeight: 500,
    color: colors["--ink"],
  },
  newsItemSummary: {
    maxWidth: sizes["--ds-measure"],
  },
  numberedItem: {
    display: "grid",
    gridTemplateColumns: {
      default: "1fr",
      [media.sm]: "3.5rem minmax(0, 1fr)",
    },
    ...ruledItem,
    columnGap: {
      default: null,
      [media.sm]: "1rem",
    },
    alignItems: {
      default: null,
      [media.sm]: "start",
    },
    scrollMarginTop: sizes["--v-2"],
  },
  numberedItemNum: {
    fontFamily: fonts["--font-mono"],
    fontSize: fonts["--ds-step-0"],
    fontWeight: 700,
    color: colors["--accent"],
    fontVariantNumeric: "tabular-nums",
  },
  numberedItemBody: {
    minWidth: 0,
  },
  numberedItemText: {
    maxWidth: sizes["--ds-measure"],
    marginBlockStart: {
      default: null,
      ":not(:first-of-type)": sizes["--v-1"],
    },
  },
});
