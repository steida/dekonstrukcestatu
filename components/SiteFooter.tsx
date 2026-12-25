import * as stylex from "@stylexjs/stylex";
import type { FC } from "react";
import { ExternalLink } from "./ExternalLink";
import { layout, ruled } from "@/styles/layout";
import { hover } from "@/styles/link";
import { text } from "@/styles/text";
import { colors, fonts, media, sizes, supports } from "@/styles/tokens.stylex";

/** Moves a line a quarter of a row down without changing its height. */
const quarterDown = {
  "--bl-pad": {
    default: null,
    [supports.textBoxTrim]: "-0.25rlh",
  },
  marginBlock: {
    default: null,
    [supports.textBoxTrim]: "0.25rlh -0.25rlh",
  },
  paddingBlockEnd: {
    default: null,
    [supports.textBoxTrim]: "0.25rlh",
  },
} as const;

const styles = stylex.create({
  root: {
    background: `color-mix(in srgb, ${colors["--surface"]} 55%, transparent)`,
    contain: {
      default: null,
      [media.screen]: {
        [supports.iosSafari]: "layout",
      },
    },
    // Continues the background below the page when Safari overscrolls.
    "::after": {
      content: {
        default: null,
        [media.screen]: { [supports.iosSafari]: '""' },
      },
      position: "absolute",
      top: "100%",
      insetInline: 0,
      height: "100vh",
      background: "inherit",
      willChange: "transform",
    },
  },
  inner: {
    display: "flex",
    flexDirection: {
      default: "column",
      [media.md]: "row",
    },
    gap: sizes["--v-1"],
    paddingBlock: {
      default: null,
      [media.belowMd]: {
        default: sizes["--v-1"],
        [supports.textBoxTrim]: `${sizes["--v-1"]} ${sizes["--v-2"]}`,
      },
      [media.md]: {
        default: sizes["--v-1"],
        [supports.textBoxTrim]: `0 ${sizes["--v-1"]}`,
      },
    },
    fontSize: fonts["--ds-step--1"],
    lineHeight: sizes["--v-1"],
    color: colors["--ink-muted"],
    alignItems: {
      default: null,
      [media.md]: {
        default: "center",
        [supports.textBoxTrim]: "flex-start",
      },
    },
    justifyContent: {
      default: null,
      [media.md]: "space-between",
    },
  },
  brand: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "center",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "0.5rem",
    rowGap: {
      default: null,
      [supports.textBoxTrim]: 0,
    },
  },
  nav: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: {
      default: "center",
      [supports.textBoxTrim]: "flex-start",
    },
    columnGap: "1.5rem",
    rowGap: {
      default: null,
      [supports.textBoxTrim]: 0,
    },
  },
  // A hit box of 1rlh, so rows of links keep the grid.
  link: {
    height: sizes["--v-1"],
    display: {
      default: "inline-flex",
      [supports.textBoxTrim]: "block",
    },
    alignItems: "center",
    textDecoration: "none",
    whiteSpace: "nowrap",
    transition: "color 150ms ease",
    ...quarterDown,
    "::after": {
      insetBlock: {
        default: null,
        [supports.textBoxTrim]: {
          ":focus-visible": `calc(${sizes["--bl-lock"]} - 0.25rlh - 0.25em) calc(0.25rlh - 0.3em)`,
        },
      },
    },
  },
  linkCompact: {
    paddingInline: "0.5rem",
    marginInline: "-0.5rem",
    "::after": {
      insetInline: {
        default: null,
        [supports.textBoxTrim]: {
          ":focus-visible": "calc(0.5rem - 4px)",
        },
      },
    },
  },
  linkAuthor: {
    fontWeight: 500,
  },
  dot: {
    height: sizes["--v-1"],
    display: {
      default: "inline-flex",
      [supports.textBoxTrim]: "block",
    },
    alignItems: "center",
    paddingInline: "0.375rem",
    marginInline: "-0.375rem",
    color: {
      default: colors["--ink-faint"],
      ":active": colors["--accent"],
    },
    transition: "color 150ms ease",
    userSelect: "none",
    ...quarterDown,
  },
});

export const SiteFooter: FC = () => (
  <footer data-print="none" {...stylex.props(ruled.topMed, styles.root)}>
    <div
      data-grid="footer__inner"
      {...stylex.props(layout.container, styles.inner)}
    >
      <div {...stylex.props(styles.brand)}>
        <a
          href="/o-autorovi"
          {...stylex.props(
            text.bl,
            text.blLink,
            styles.link,
            hover.inkToAccent,
            styles.linkAuthor,
          )}
        >
          Daniel Steigerwald
        </a>
        <span
          aria-hidden="true"
          data-grid-dot="true"
          {...stylex.props(text.bl, styles.dot)}
        >
          ·
        </span>
        <ExternalLink
          href="https://creativecommons.org/licenses/by/4.0/deed.cs"
          style={[
            text.bl,
            text.blLink,
            hover.inheritToAccent,
            styles.link,
            text.monoSmall,
          ]}
          icon={null}
        >
          CC BY 4.0
        </ExternalLink>
      </div>

      <nav aria-label="Odkazy v patičce" {...stylex.props(styles.nav)}>
        <a
          href="/novinky"
          {...stylex.props(
            text.bl,
            text.blLink,
            hover.inheritToAccent,
            styles.link,
          )}
        >
          Novinky
        </a>
        <ExternalLink
          href="https://x.com/dekonstrukcecz"
          style={[
            text.bl,
            text.blLink,
            hover.inheritToAccent,
            styles.link,
            styles.linkCompact,
          ]}
          icon={null}
        >
          X<span {...stylex.props(text.srOnly)}> (@dekonstrukcecz)</span>
        </ExternalLink>
        <ExternalLink
          href="https://github.com/steida/dekonstrukcestatu"
          style={[text.bl, text.blLink, hover.inheritToAccent, styles.link]}
          icon={null}
        >
          GitHub
        </ExternalLink>
        <ExternalLink
          href="https://github.com/steida/dekonstrukcestatu/issues"
          style={[text.bl, text.blLink, hover.inheritToAccent, styles.link]}
          icon={null}
        >
          Issues
        </ExternalLink>
        <a
          href="/rss.xml"
          {...stylex.props(
            text.bl,
            text.blLink,
            hover.inheritToAccent,
            styles.link,
            text.monoSmall,
          )}
        >
          RSS
        </a>
      </nav>
    </div>
  </footer>
);
