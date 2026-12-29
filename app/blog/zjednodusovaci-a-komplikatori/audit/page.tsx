import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { PitvaReader } from "@/components/PitvaReader";
import {
  getDocFilePath,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
} from "@/lib/documents";
import { getMarkdownReadingMinutes, type RenderOptions } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, media, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  quickJump: {
    maxWidth: sizes["--ds-measure"],
    "--box-edge": `inset 4px 0 0 ${colors["--accent"]}`,
    // The contents follow right below.
    marginBlockEnd: "0.5rlh",
    borderLeftWidth: { default: 0, [media.printOrForcedColors]: "4px" },
    borderLeftStyle: "solid",
    borderLeftColor: colors["--accent"],
    background: colors["--surface-elevated"],
  },
});

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_MAIN);

const MARKDOWN: RenderOptions = {
  customHeadingId: (heading, defaultId) =>
    /^4\.4\b/.test(heading) ? "katalog-12-chyb" : defaultId,
};

export default function PitvaPaqAuditPage() {
  const essayReadingMinutes = getMarkdownReadingMinutes(
    getDocFilePath(PITVA_PAQ_ESSAY.url),
    {
      linkifyXHandles: true,
    },
  );

  const quickJumpBox = (
    <Cz>
      <aside
        aria-label="Rychlá orientace v pitvě"
        data-grid="callout callout--elevated"
        data-print="none"
        {...stylex.props(tile.callout, styles.quickJump)}
      >
        <p {...stylex.props(text.body, tile.calloutParagraph)}>
          <strong
            {...stylex.props(text.strong)}
          >{`Hledáte čtivý přehled (cca ${essayReadingMinutes} min)?`}</strong>{" "}
          <a
            href="/blog/zjednodusovaci-a-komplikatori"
            {...stylex.props(link.listItem)}
          >
            Zjednodušovači, komplikátoři a 224 stran Chytřejších daní&#160;
            <span aria-hidden="true">→</span>
          </a>
        </p>
        <p {...stylex.props(text.body, tile.calloutParagraph)}>
          <strong {...stylex.props(text.strong)}>Chcete rovnou důkazy?</strong>{" "}
          <a href="#katalog-12-chyb" {...stylex.props(link.listItem)}>
            Přeskočit na katalog 12 ověřených chyb v PDF&#160;
            <span aria-hidden="true">↓</span>
          </a>
        </p>
        <p {...stylex.props(text.body, tile.calloutParagraph)}>
          <strong {...stylex.props(text.strong)}>
            Hledáte fact-check k debatě v DVTV?
          </strong>{" "}
          <a
            href="/blog/fact-check-danovy-raj-evropy"
            {...stylex.props(link.listItem)}
          >
            Fact-check: Daňový ráj Evropy (PAQ, 11/2026)&#160;
            <span aria-hidden="true">→</span>
          </a>
        </p>
      </aside>
    </Cz>
  );

  return (
    <PitvaReader
      doc={PITVA_PAQ_MAIN}
      type="ScholarlyArticle"
      parents={[
        { name: PITVA_PAQ_ESSAY.shortTitle, path: PITVA_PAQ_ESSAY.url },
      ]}
      name="Hlavní forenzní syntéza"
      seriesLabel="Blog · Chytřejší daně (PAQ, CVF a IDEA)"
      markdown={MARKDOWN}
      headerNotice={quickJumpBox}
    />
  );
}
