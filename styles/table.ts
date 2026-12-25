import * as stylex from "@stylexjs/stylex";
import { colors, media, rules, supports } from "@/styles/tokens.stylex";

const fadeIn = stylex.keyframes({ "5%, 100%": { opacity: 1 } });
const fadeOut = stylex.keyframes({ "0%, 95%": { opacity: 1 } });

/** What the tables of an article and of the calculator share: sideways scrolling. */
export const scrollTable = stylex.create({
  // Shadows show which edge scrolls, unless the browser can fade the text, see `row`.
  wrap: {
    "--row-bg": colors["--surface-elevated"],
    position: "relative",
    isolation: {
      default: null,
      [media.screenColors]: {
        [supports.scrollTimeline]: "isolate",
      },
    },
    overscrollBehaviorX: "contain",
    borderInlineWidth: "1px",
    borderInlineStyle: "solid",
    borderBlockStyle: "solid",
    backgroundColor: colors["--surface-elevated"],
    backgroundImage: {
      default: null,
      [media.screenColors]: {
        [supports.noScrollTimeline]: rules["--scroll-edges"],
      },
    },
    backgroundPosition: "left center, right center, left center, right center",
    backgroundRepeat: "no-repeat",
    backgroundSize:
      "20px 100%, 20px 100%, 14px calc(100% - 2px), 14px calc(100% - 2px)",
    backgroundAttachment: "local, local, scroll, scroll",
  },
  // Only the text fades at the edges, each row into its own color, so the frame, the
  // header and the rules stay whole. The fades are shadows of empty sticky cells,
  // clipped to 1.5rem of the row without its rules. A mask would move with the table,
  // and iOS Safari corrects its position too late.
  row: {
    "::before": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          [media.screenColors]: '""',
        },
      },
      display: "table-cell",
      position: "sticky",
      left: 0,
      zIndex: 1,
      padding: 0,
      opacity: 0,
      pointerEvents: "none",
      boxShadow: "-1.25rem 0 1rem 2rem var(--row-bg)",
      clipPath: "inset(3px -1.5rem 3px 0)",
      animationName: fadeIn,
      animationTimingFunction: "linear",
      animationTimeline: "scroll(nearest inline)",
      // It shows a position, not motion, and 0.01ms could collapse the timeline.
      animationDuration: {
        default: null,
        [media.reducedMotion]: "auto !important",
      },
    },
    "::after": {
      content: {
        default: null,
        [supports.scrollTimeline]: {
          [media.screenColors]: '""',
        },
      },
      display: "table-cell",
      position: "sticky",
      right: 0,
      zIndex: 1,
      padding: 0,
      opacity: 0,
      pointerEvents: "none",
      boxShadow: "1.25rem 0 1rem 2rem var(--row-bg)",
      clipPath: "inset(3px 0 3px -1.5rem)",
      animationName: fadeOut,
      animationTimingFunction: "linear",
      animationTimeline: "scroll(nearest inline)",
      animationDuration: {
        default: null,
        [media.reducedMotion]: "auto !important",
      },
    },
  },
  // A bounce in iOS reveals empty space next to the table, where the rows would end. The
  // outer cells continue their backgrounds and rules there. Layout containment keeps that
  // from widening the table, and the table has its own layer because the scrolled one ends
  // at its edge.
  firstCell: {
    contain: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "layout",
      },
    },
    "::before": {
      content: {
        default: null,
        [supports.iosSafari]: {
          [media.screen]: '""',
        },
      },
      position: "absolute",
      insetBlock: 0,
      right: "100%",
      width: "50vw",
      background: "inherit",
      backgroundColor: "var(--row-bg)",
    },
  },
  lastCell: {
    contain: {
      default: null,
      [supports.iosSafari]: {
        [media.screen]: "layout",
      },
    },
    "::after": {
      content: {
        default: null,
        [supports.iosSafari]: {
          [media.screen]: '""',
        },
      },
      position: "absolute",
      insetBlock: 0,
      left: "100%",
      width: "50vw",
      background: "inherit",
      backgroundColor: "var(--row-bg)",
    },
  },
});
