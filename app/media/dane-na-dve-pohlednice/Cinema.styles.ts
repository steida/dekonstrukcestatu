import * as stylex from "@stylexjs/stylex";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";

/** Narrow room: the photo above the title, the scenes in one column. */
const narrow = "@container sala (width < 38rem)";
/** The bar under the film breaks into two rows a little sooner. */
const narrowBar = "@container sala (width < 40rem)";

/** In forced colors the focus outline keeps the system color. */
const goldFocus = {
  outlineColor: {
    default: null,
    [media.screenColors]: {
      ":focus-visible": "var(--zlato)",
    },
  },
} as const;

/**
 * This route is a full-bleed projection. Its header and footer styles live in
 * an inline <style> in page.tsx (no root :has()).
 */
export const styles = stylex.create({
  root: {
    container: "sala / inline-size",
    "--cinema-bg": "#090909",
    "--cinema-serif": 'var(--font-cinema), Baskerville, "Baskerville Old Face", Georgia, serif',
    fontFamily: "var(--cinema-serif)",
    fontSize: "1rem",
    lineHeight: 1.35,
    "--zlato": "#ffda83",
    "--krem": "#faedcf",
    "--ticho": "#c3b39a",
    "--nit": "#43392c",
    textAlign: "left",
    isolation: "isolate",
    width: "min(100%, 74rem)",
    marginInline: "auto",
    paddingBlockStart: {
      default: null,
      "@media (width >= 80rem) and (height >= 50rem)": sizes["--v-1"],
    },
  },
  hall: {
    background: "var(--cinema-bg)",
    color: "var(--krem)",
  },
  stage: {
    position: "relative",
  },
  // Where the link to a scene jumps: always the top of the stage.
  cue: {
    position: "absolute",
    top: 0,
  },
  hidden: {
    display: "none",
  },

  // Shared by the controls
  bareButton: {
    outlineColor: {
      default: null,
      [media.screenColors]: {
        ":focus-visible": "currentColor",
      },
    },
    outlineOffset: {
      default: null,
      ":focus-visible": "3px",
    },
  },
  pressable: {
    opacity: {
      default: null,
      ":active": "0.7",
    },
  },
  underlineOnHover: {
    textDecoration: {
      default: null,
      [media.hover]: {
        ":hover": "underline",
      },
    },
    textUnderlineOffset: {
      default: null,
      [media.hover]: {
        ":hover": "0.2em",
      },
    },
  },
  goldFocus,

  // Poster
  poster: {
    position: "relative",
    display: "grid",
    aspectRatio: {
      default: "2",
      [narrow]: "auto",
    },
    isolation: "isolate",
    alignItems: "center",
    padding: {
      default: null,
      [narrow]: "56cqw 0 8cqw",
    },
  },
  photo: {
    position: "absolute",
    inset: 0,
    width: "100%",
    maxWidth: "none",
    height: {
      default: "100%",
      [narrow]: "68cqw",
    },
    objectFit: "cover",
    objectPosition: {
      default: null,
      [narrow]: "43% 0",
    },
    zIndex: -1,
    maskImage: {
      default:
        "linear-gradient(to top, transparent, #000 13%), linear-gradient(to left, transparent 19%, #000 42%)",
      [narrow]: "linear-gradient(to top, transparent 0%, black 22%)",
      "@media (width >= 80rem)":
        "linear-gradient(to top, transparent, #000 13%), linear-gradient(to bottom, transparent, #000 10%), linear-gradient(to left, transparent 19%, #000 42%)",
    },
    maskComposite: "intersect",
  },
  credit: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    width: {
      default: "43%",
      [narrow]: "100%",
    },
    marginInlineStart: {
      default: "55%",
      [narrow]: 0,
    },
    paddingBlockEnd: {
      default: "1.5cqw",
      [narrow]: 0,
    },
  },
  studio: {
    textTransform: "uppercase",
    fontWeight: 500,
    lineHeight: 1.5,
    fontSize: {
      default: "max(11px, 1.42cqw)",
      [narrow]: "clamp(11px, 3.25cqw, 15px)",
    },
    letterSpacing: "0.19em",
  },
  presents: {
    display: "flex",
    alignItems: "center",
    gap: {
      default: "1.3cqw",
      [narrow]: "2.5cqw",
    },
    fontStyle: "italic",
    fontSize: {
      default: "2.5cqw",
      [narrow]: "5.1cqw",
    },
    color: "var(--zlato)",
    "::before": {
      content: '""',
      height: "1px",
      width: {
        default: "4cqw",
        [narrow]: "9cqw",
      },
      background: "currentColor",
      opacity: "0.5",
    },
    "::after": {
      content: '""',
      height: "1px",
      width: {
        default: "4cqw",
        [narrow]: "9cqw",
      },
      background: "currentColor",
      opacity: "0.5",
    },
  },
  title: {
    fontSize: {
      default: "11.4cqw",
      [narrow]: "21cqw",
    },
    letterSpacing: "-0.043em",
    lineHeight: 0.97,
    margin: {
      default: "1.2cqw 0 3.6cqw",
      [narrow]: "1.6cqw 0 5cqw",
    },
    fontWeight: 400,
  },
  titleSub: {
    display: "block",
    color: "var(--zlato)",
    fontSize: "0.397em",
    letterSpacing: "-0.034em",
    lineHeight: 1.03,
  },
  play: {
    display: "flex",
    alignItems: "center",
    gap: {
      default: "1.25cqw",
      [narrow]: "3cqw",
    },
    padding: {
      default: "0.45cqw 0.65cqw",
      [narrow]: "1cqw",
    },
    fontSize: {
      default: "max(1rem, 2.44cqw)",
      [narrow]: "max(19px, 5cqw)",
    },
    minHeight: "44px",
    // The whole poster is clickable
    "::after": {
      content: '""',
      position: "absolute",
      inset: 0,
    },
  },
  playCircle: {
    width: {
      default: "4.7cqw",
      [narrow]: "10cqw",
    },
    height: {
      default: "4.7cqw",
      [narrow]: "10cqw",
    },
    minWidth: "32px",
    minHeight: "32px",
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: {
      default: null,
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "var(--zlato)",
      },
    },
    background: {
      default: null,
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "var(--zlato)",
      },
    },
    color: {
      default: "var(--zlato)",
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "var(--cinema-bg)",
      },
    },
  },
  playIcon: {
    width: "32%",
    height: "auto",
    marginLeft: "6%",
  },
  time: {
    lineHeight: 1.4,
    color: "var(--ticho)",
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "0.035em",
  },
  playTime: {
    borderLeftWidth: "1px",
    borderLeftStyle: "solid",
    borderLeftColor: "#736449",
    paddingLeft: {
      default: "1.24cqw",
      [narrow]: "3cqw",
    },
    fontSize: {
      default: "max(0.8125rem, 1.52cqw)",
      [narrow]: "16px",
    },
  },
  exit: {
    position: "absolute",
    left: "3.3cqw",
    top: "1.8cqw",
    fontStyle: "italic",
    fontSize: "max(16px, 2.1cqw)",
    lineHeight: 1.25,
    minHeight: "44px",
    zIndex: 2,
    display: "flex",
    gap: "8px",
    alignItems: "center",
    color: {
      default: null,
      [media.hover]: {
        ":hover": "var(--zlato)",
      },
    },
    textShadow: {
      default: null,
      [narrow]: "0 1px 5px #000",
    },
  },
  exitIcon: {
    width: "1.15em",
    height: "auto",
  },

  // Film
  film: {
    display: "grid",
    position: "relative",
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: {
      default: null,
      ":fullscreen": "minmax(0, 1fr)",
    },
    background: "#000",
    outline: {
      default: null,
      ":focus": "none",
    },
  },
  video: {
    width: "100%",
    height: {
      default: "auto",
      [stylex.when.ancestor(":fullscreen")]: "100%",
    },
    minHeight: {
      default: null,
      [stylex.when.ancestor(":fullscreen")]: 0,
    },
    maxHeight: {
      default: "max(180px, calc(100dvh - 110px))",
      [stylex.when.ancestor(":fullscreen")]: "none",
    },
    aspectRatio: "2",
    colorScheme: "dark",
    background: "#000",
    objectFit: "contain",
    cursor: "pointer",
    ...goldFocus,
    outlineOffset: {
      default: null,
      ":focus-visible": "-2px",
    },
  },
  // Covers the video until it paints its first frame.
  filmCover: {
    position: "absolute",
    gridArea: "1 / 1 / 2 / 2",
    inset: 0,
    width: "100%",
    maxWidth: "none",
    height: "100%",
    objectFit: "contain",
    pointerEvents: "none",
    background: "#000",
  },
  captionError: {
    padding: "0.35em 4cqw 0.7em",
    background: "var(--cinema-bg)",
    color: "var(--ticho)",
    fontStyle: "italic",
    fontSize: "max(14px, 1.7cqw)",
  },
  error: {
    padding: "1.2em",
  },
  retry: {
    textDecoration: "underline",
  },

  // Controls under the film
  controls: {
    display: {
      default: "flex",
      [narrow]: "grid",
    },
    gridTemplateColumns: {
      default: null,
      [narrow]: "44px 1fr repeat(3, 44px)",
    },
    alignItems: "center",
    columnGap: "1.6cqw",
    rowGap: {
      default: "1.6cqw",
      [narrow]: 0,
    },
    background: "var(--cinema-bg)",
    color: "var(--krem)",
    padding: "0 calc(4cqw - 9px)",
    fontSize: "max(13px, 1.7cqw)",
    fontVariantNumeric: "tabular-nums",
  },
  control: {
    display: "grid",
    gridRow: {
      default: null,
      [narrow]: "2",
    },
    width: "44px",
    height: "44px",
    placeContent: "center",
    flexShrink: 0,
  },
  controlPressed: {
    color: "var(--zlato)",
    textDecoration: "underline",
    textUnderlineOffset: "0.2em",
  },
  controlIcon: {
    width: "20px",
    height: "20px",
  },
  seek: {
    appearance: {
      default: "none",
      [media.forcedColors]: "auto",
    },
    gridColumn: {
      default: null,
      [narrow]: "1 / -1",
    },
    gridRow: {
      default: null,
      [narrow]: "1",
    },
    flex: "1",
    minWidth: 0,
    height: "44px",
    margin: {
      default: 0,
      [narrow]: "0 12px",
    },
    padding: 0,
    borderWidth: 0,
    // The played part over the whole track, see seekProgress
    background:
      "linear-gradient(currentColor, currentColor) left center no-repeat, linear-gradient(#514b3f, #514b3f) left center / 100% 2px no-repeat",
    color: "var(--zlato)",
    cursor: "pointer",
    "::-webkit-slider-runnable-track": {
      height: "2px",
      background: "transparent",
    },
    "::-moz-range-track": {
      height: "2px",
      background: "transparent",
    },
    "::-webkit-slider-thumb": {
      appearance: "none",
      background: "currentColor",
      width: "12px",
      height: "12px",
      borderRadius: "50%",
      marginTop: "-5px",
    },
    "::-moz-range-thumb": {
      background: "currentColor",
      width: "12px",
      height: "12px",
      borderRadius: "50%",
      borderWidth: 0,
    },
  },
  seekProgress: (played: string) => ({
    backgroundSize: `${played} 2px, 100% 2px`,
  }),
  clock: {
    gridRow: {
      default: null,
      [narrow]: "2",
    },
    gridColumn: {
      default: null,
      [narrow]: "2",
    },
    minWidth: {
      default: "6.4em",
      [narrow]: "5.2em",
    },
    textAlign: "center",
    font: "inherit",
  },

  // Bar under the stage
  bar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 4cqw",
    columnGap: "1em",
    rowGap: 0,
    background: "var(--cinema-bg)",
    color: "var(--ticho)",
    fontStyle: "italic",
    fontSize: "max(16px, 2.1cqw)",
  },
  barFilm: {
    display: {
      default: "flex",
      [narrowBar]: "grid",
    },
    gridTemplateColumns: {
      default: null,
      [narrowBar]: "auto minmax(0, 1fr)",
    },
    flexWrap: "nowrap",
    columnGap: {
      default: "1em",
      [narrowBar]: "0.75em",
    },
  },
  barButton: {
    minHeight: "44px",
    color: "var(--zlato)",
    flexShrink: 0,
  },
  now: {
    display: {
      default: "flex",
      [narrowBar]: "contents",
    },
    flexWrap: "nowrap",
    alignItems: "center",
    justifyContent: "flex-end",
    columnGap: "0.55em",
    minWidth: 0,
  },
  nowTitle: {
    whiteSpace: "nowrap",
    justifySelf: {
      default: null,
      [narrowBar]: "end",
    },
    textAlign: {
      default: null,
      [narrowBar]: "right",
    },
    minWidth: {
      default: null,
      [narrowBar]: 0,
    },
    maxWidth: {
      default: null,
      [narrowBar]: "100%",
    },
    overflow: {
      default: null,
      [narrowBar]: "hidden",
    },
    textOverflow: {
      default: null,
      [narrowBar]: "ellipsis",
    },
  },
  nowSeparator: {
    display: {
      default: null,
      [narrowBar]: "none",
    },
    opacity: "0.55",
    flexShrink: 0,
  },
  article: {
    gridColumn: {
      default: null,
      [narrowBar]: "1 / -1",
    },
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    minWidth: 0,
    maxWidth: {
      default: null,
      [narrowBar]: "100%",
    },
    color: {
      default: "var(--krem)",
      [media.hover]: {
        ":hover": "var(--zlato)",
      },
    },
  },
  articleTitle: {
    display: "block",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  // End of the film
  end: {
    textAlign: "center",
    display: "grid",
    alignContent: "center",
    minHeight: "50cqw",
    background: "radial-gradient(ellipse at center, #201b15, #090909 77%)",
    padding: {
      default: "2cqw",
      [narrow]: "7cqw 3cqw",
    },
    outline: {
      default: null,
      ":focus": "none",
    },
  },
  endTitle: {
    fontSize: {
      default: "4.6cqw",
      [narrow]: "7.8cqw",
    },
    lineHeight: 1.12,
    color: "var(--krem)",
    letterSpacing: "-0.015em",
  },
  cards: {
    display: "flex",
    flexDirection: {
      default: null,
      [narrow]: "column",
    },
    gap: {
      default: null,
      [narrow]: "3cqw",
    },
    padding: {
      default: "2cqw 0 1.5cqw",
      [narrow]: "5cqw 0",
    },
  },
  card: {
    width: {
      default: "50%",
      [narrow]: "100%",
    },
    maxWidth: "none",
    height: "auto",
    objectFit: "contain",
  },
  endText: {
    fontSize: {
      default: "3.5cqw",
      [narrow]: "6.5cqw",
    },
    color: "var(--zlato)",
    fontStyle: "italic",
  },
  lightsOn: {
    justifySelf: "center",
    fontSize: "max(17px, 2.1cqw)",
    marginTop: "1.5cqw",
    color: "var(--krem)",
    display: "flex",
    alignItems: "center",
    gap: "0.55em",
    minHeight: "44px",
    textDecoration: "underline",
    textDecorationThickness: "1px",
    textUnderlineOffset: "0.25em",
  },
  lightsOnIcon: {
    width: "1.1em",
    height: "auto",
    flex: "none",
  },

  // Paper with the lights on
  paper: {
    background: colors["--bg"],
    color: colors["--ink"],
    fontFamily: fonts["--font-sans"],
    fontSize: "1rem",
    lineHeight: fonts["--ds-rlh"],
    padding: `${sizes["--v-1"]} ${sizes["--ds-card-pad"]}`,
    colorScheme: "light",
    outline: {
      default: null,
      ":focus": "none",
    },
  },
  paperPostcards: {
    marginBlock: `0 ${sizes["--v-1"]}`,
  },
  paperActions: {
    display: "flex",
    flexWrap: "wrap",
    columnGap: "1.2em",
    justifyContent: "space-between",
  },
  paperButton: {
    background: "none",
    borderWidth: { default: 0, [media.forcedColors]: "1px" },
    borderStyle: "solid",
    borderColor: "CanvasText",
    padding: 0,
    cursor: "pointer",
  },

  // Programme
  programme: {
    margin: "0 4.25cqw",
    padding: "0 0 2cqw",
  },
  scenes: {
    display: "grid",
    gridTemplateColumns: {
      default: "repeat(3, minmax(0, 1fr))",
      [narrow]: "1fr",
    },
    gap: {
      default: "2.65cqw",
      [narrow]: 0,
    },
    transition: {
      default: "opacity 0.45s",
      [media.reducedMotion]: "none",
    },
  },
  scenesDuringFilm: {
    opacity: {
      default: "0.83",
      ":focus-within": "1",
      [media.hover]: {
        ":focus-within": "1",
        ":hover": "1",
      },
    },
  },
  scene: {
    display: "flex",
    flexDirection: {
      default: "column",
      [narrow]: "row",
    },
    alignItems: {
      default: null,
      [narrow]: "center",
    },
    gap: {
      default: "1.2cqw",
      [narrow]: "3.5cqw",
    },
    minWidth: 0,
    padding: {
      default: null,
      [narrow]: "2.4cqw 0",
    },
    boxShadow: {
      default: null,
      [narrow]: "0 -1px var(--nit)",
    },
    borderBottomWidth: { default: 0, [media.forcedColors]: "1px" },
    borderBottomStyle: "solid",
    borderBottomColor: "CanvasText",
  },
  sceneCurrent: {
    outline: {
      default: null,
      [media.forcedColors]: "2px solid Highlight",
    },
  },
  still: {
    display: "block",
    width: {
      default: "100%",
      [narrow]: "29%",
    },
    flexShrink: {
      default: null,
      [narrow]: 0,
    },
    aspectRatio: {
      default: "3.04",
      [narrow]: "2.24",
    },
    overflow: "hidden",
    position: "relative",
  },
  stillCurrent: {
    "::after": {
      content: '""',
      position: "absolute",
      inset: "auto 0 0 0",
      height: "2px",
      background: "var(--zlato)",
    },
  },
  stillImage: {
    width: {
      default: "100%",
      [narrow]: "136%",
    },
    maxWidth: "none",
    height: "100%",
    marginLeft: {
      default: null,
      [narrow]: "-18%",
    },
    objectFit: "cover",
  },
  stillFocus: (y: string) => ({
    objectPosition: `50% ${y}`,
  }),
  caption: {
    width: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: {
      default: "1cqw",
      [narrow]: "2cqw",
    },
    rowGap: {
      default: "0.15em",
      [narrow]: "2cqw",
    },
    fontSize: {
      default: "max(1rem, 2.28cqw)",
      [narrow]: "clamp(18px, 5.5cqw, 23px)",
    },
    lineHeight: 1.2,
    color: {
      default: null,
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "var(--zlato)",
      },
    },
    textDecoration: {
      default: null,
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "underline",
      },
    },
    textUnderlineOffset: {
      default: null,
      [media.hover]: {
        [stylex.when.ancestor(":hover")]: "0.2em",
      },
    },
  },
  captionCurrent: {
    color: "var(--zlato)",
  },
  numeral: {
    color: "var(--zlato)",
    fontSize: "0.82em",
    flexShrink: 0,
  },
  sceneTitle: {
    minWidth: 0,
  },
  sceneLength: {
    marginLeft: "auto",
    fontSize: {
      default: "max(0.8125rem, 1.52cqw)",
      [narrow]: "14px",
    },
  },
  note: {
    marginTop: {
      default: "3.5cqw",
      [narrow]: 0,
    },
    boxShadow: "inset 0 1px var(--nit)",
    color: "var(--ticho)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "max(14px, 1.84cqw)",
    lineHeight: {
      default: null,
      [narrow]: 1.28,
    },
    gap: {
      default: "1.2em",
      [narrow]: "4cqw",
    },
    padding: {
      default: "0.7cqw 0 0",
      [narrow]: "3cqw 0",
    },
  },
  noteText: {
    maxWidth: {
      default: null,
      [narrow]: "56%",
    },
  },
  noteAction: {
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    color: {
      default: "var(--krem)",
      [media.hover]: {
        ":hover": "var(--zlato)",
      },
    },
    flexShrink: 0,
    fontStyle: "italic",
  },
});
