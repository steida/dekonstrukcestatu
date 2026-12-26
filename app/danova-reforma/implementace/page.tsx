import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { DanoveTokyDiagram } from "@/components/DanoveTokyDiagram";
import { DocRevisions } from "@/components/DocRevisions";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { NavTile } from "@/components/NavTile";
import { TableOfContents } from "@/components/TableOfContents";
import { TaxReformCalculator } from "@/components/TaxReformCalculator";
import { TaxSubNav } from "@/components/TaxSubNav";
import {
  CITATION_HALL_RABUSHKA,
  DANOVA_REFORMA_DOC,
  ENTITY_HALL_RABUSHKA,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import {
  getImplementaceReadingMinutes,
  IMPLEMENTACE_CONTENT,
  type InlineNode,
  type IntroBlock,
} from "@/lib/implementace-content";
import type { TocItem } from "@/lib/markdown";
import { buildStaticPageMetadata } from "@/lib/metadata";
import {
  getGithubFileHistoryUrl,
  getRevisionsForUrl,
  GITHUB_REPO_URL,
} from "@/lib/revisions";
import { MACRO_2026 } from "@/lib/tax-reform-model";
import { getModelSourceMeta } from "@/lib/tax-reform-model/source-code";
import { calcSection } from "@/styles/calcSection";
import { layout, ruled } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { prose } from "@/styles/prose";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";
import { colors, fonts, media, sizes } from "@/styles/tokens.stylex";
import type { Styles } from "@/styles/types";

const styles = stylex.create({
  lead: {
    maxWidth: sizes["--ds-measure"],
    fontSize: fonts["--ds-step-0"],
    color: colors["--ink"],
    marginBlock: sizes["--v-1"],
  },
  // The sticky header is taller on phones.
  paragraphAnchor: {
    scrollMarginTop: {
      default: sizes["--v-2"],
      [media.belowMd]: sizes["--v-3"],
    },
  },
  section: { marginBlockStart: sizes["--v-2"] },
  sectionTitle: { minWidth: 0 },
  roadmapItem: {
    paddingBlockStart: {
      default: null,
      ":first-child": 0,
    },
  },
  roadmapItemBeforeNav: {
    paddingBlockEnd: {
      default: null,
      ":last-child": 0,
    },
  },
});

const PAGE_META = getStaticPageMeta("/danova-reforma/implementace");

const fmtMldInt = (n: number): string =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");

const TODAY_TOTAL_MLD_LABEL = `${fmtMldInt(MACRO_2026.totalCashGfsMld)} mld. Kč`;
const TODAY_SOCIAL_TO_STATE_MLD = Math.round(
  MACRO_2026.revenuesCash.socialCsszMld - MACRO_2026.todayRow3OldAgePensionsMld,
);
const TODAY_ZP_STATE_MLD = Math.round(MACRO_2026.zpStateTransferTodayMld);

const ROADMAP_LEGACY_ANCHORS: Readonly<Record<string, readonly string[]>> = {
  "otevrene-body-zakona": ["okruh-04"],
  "pravni-mantinely-eu": ["okruh-01", "okruh-02", "okruh-05"],
  "osvc-a-zamestnanci": ["okruh-08"],
};

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

/** Matches SPACED_LIST_MIN_AVG_CHARS in web/lib/markdown.ts. */
const SPACED_LIST_MIN_AVG_CHARS = 80;

function inlineNodesText(nodes: readonly InlineNode[]): string {
  return nodes.map((n) => (typeof n === "string" ? n : n.text)).join("");
}

function isSpacedIntroList(items: readonly (readonly InlineNode[])[]): boolean {
  if (items.length === 0) return false;
  const totalChars = items.reduce(
    (sum, item) =>
      sum + inlineNodesText(item).replace(/\s+/g, " ").trim().length,
    0,
  );
  return totalChars / items.length > SPACED_LIST_MIN_AVG_CHARS;
}

interface InlineStyles {
  strong?: Styles;
  link?: Styles;
}

const PROSE_INLINE: InlineStyles = { strong: prose.strong, link: prose.link };

function renderInlineJsx(
  nodes: readonly InlineNode[],
  inline: InlineStyles = {},
): ReactNode[] {
  let offset = 0;
  return nodes.map((node) => {
    const pos = offset;
    if (typeof node === "string") {
      offset += node.length;
      return <Fragment key={`text-${pos}`}>{node}</Fragment>;
    }
    offset += node.text.length;
    if (node.type === "strong") {
      return (
        <strong
          key={`strong-${pos}`}
          {...stylex.props(inline.strong, node.mono && text.mono)}
        >
          {node.text}
        </strong>
      );
    }
    if (node.type === "em") {
      return <em key={`em-${pos}`}>{node.text}</em>;
    }
    const external =
      node.href.startsWith("http://") || node.href.startsWith("https://");
    return (
      <a
        key={`link-${pos}-${node.href}`}
        href={node.href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...stylex.props(link.base, inline.link)}
      >
        {node.text}
      </a>
    );
  });
}

const renderIntroBlockJsx = (
  block: IntroBlock,
  index: number,
  blocks: readonly IntroBlock[],
): ReactNode => {
  const isFirst = index === 0;
  const edges = [
    isFirst && prose.first,
    index === blocks.length - 1 && prose.last,
  ];
  if (block.type === "h2") {
    return (
      <h2
        key={block.id}
        id={block.id}
        {...stylex.props(ruled.top, prose.h2, edges, isFirst && prose.h2First)}
      >
        {renderInlineJsx(block.nodes, PROSE_INLINE)}
      </h2>
    );
  }
  if (block.type === "p") {
    return (
      <p
        key={block.id ?? `p-${inlineNodesText(block.nodes)}`}
        id={block.id}
        {...stylex.props(
          prose.p,
          edges,
          block.id !== undefined && styles.paragraphAnchor,
        )}
      >
        {renderInlineJsx(block.nodes, PROSE_INLINE)}
      </p>
    );
  }
  const List = block.type;
  const isSpaced = isSpacedIntroList(block.items);
  return (
    <List
      key={`${block.type}-${inlineNodesText(block.items[0] ?? [])}`}
      {...stylex.props(block.type === "ul" ? prose.ul : prose.ol, edges)}
    >
      {block.items.map((item, itemIndex) => (
        <li
          key={inlineNodesText(item)}
          {...stylex.props(
            prose.li,
            block.type === "ul" ? prose.ulItem : prose.olItem,
            isSpaced && itemIndex > 0 && prose.lineBefore,
          )}
        >
          {renderInlineJsx(item, PROSE_INLINE)}
        </li>
      ))}
    </List>
  );
};

export default function ImplementacePage() {
  const modelMeta = getModelSourceMeta();
  const hasRevisions = getRevisionsForUrl(PAGE_META.url).length > 0;
  const {
    rubric,
    lead,
    leadBlocks,
    postcardsIntro,
    postcardsBridge,
    politicalRealityHeading,
    politicalRealityParagraphs,
    faqHeading,
    faqItems,
    roadmapHeading,
    roadmapItems,
  } = IMPLEMENTACE_CONTENT;
  const roadmapRange = `01–${String(roadmapItems.length).padStart(2, "0")}`;
  const toc: TocItem[] = [
    ...leadBlocks
      .filter(
        (block): block is Extract<IntroBlock, { type: "h2" }> =>
          block.type === "h2",
      )
      .map((block): TocItem => ({
        id: block.id,
        text: inlineNodesText(block.nodes),
        level: 2,
      })),
    { id: "kalkulacka", text: "Kalkulačka daňové reformy", level: 2 },
    { id: "pohlednice", text: "Daňové přiznání na dvě pohlednice", level: 3 },
    {
      id: "dopad-na-domacnosti",
      text: "Dopad na konkrétní domácnosti",
      level: 3,
    },
    { id: "calc-me-heading", text: "Jak to vyjde mně?", level: 3 },
    {
      id: "tri-radky-verejnych-financi",
      text: "Tři řádky veřejných financí",
      level: 3,
    },
    { id: "politicka-realita", text: politicalRealityHeading, level: 3 },
    {
      id: "overeni-vypoctu",
      text: "Nevěřte mi, přepočítejte si to",
      level: 3,
    },
    { id: "srovnani-toku", text: "Kam tečou daně", level: 2 },
    { id: "otazky", text: faqHeading, level: 2 },
    ...faqItems.map((item): TocItem => ({
      id: item.id,
      text: item.question,
      level: 3,
    })),
    { id: "co-zbyva-doresit", text: roadmapHeading, level: 2 },
    ...roadmapItems.map((item): TocItem => ({
      id: item.id,
      text: item.title,
      level: 3,
    })),
  ];

  const page = (
    <div {...stylex.props(layout.page)}>
      <JsonLd
        data={buildArticleJsonLd({
          type: "Article",
          url: PAGE_META.url,
          title: PAGE_META.title,
          description: PAGE_META.description,
          datePublished: PAGE_META.publishedTime ?? PAGE_META.isoDate,
          dateModified: PAGE_META.modifiedIsoDate,
          image: PAGE_META.ogImage,
          about: [ENTITY_HALL_RABUSHKA],
          citation: [CITATION_HALL_RABUSHKA],
          isPartOf: {
            name: DANOVA_REFORMA_DOC.title,
            url: DANOVA_REFORMA_DOC.url,
          },
          breadcrumbs: [
            { name: "Domů", path: "/" },
            { name: "Daňová reforma", path: "/danova-reforma" },
            { name: "Implementace", path: PAGE_META.url },
          ],
        })}
      />

      <TaxSubNav active="implementace" />

      <article>
        <div {...stylex.props(layout.narrow)}>
          <ArticleHeader
            rubric={rubric}
            doc={PAGE_META}
            readingMinutes={getImplementaceReadingMinutes()}
          />

          <TableOfContents items={toc} label="Obsah stránky" />

          <p {...stylex.props(text.bl, styles.lead)}>{renderInlineJsx(lead)}</p>

          <div data-grid="prose" {...stylex.props(prose.root)}>
            {leadBlocks.map(renderIntroBlockJsx)}
          </div>

          <TaxReformCalculator
            modelMeta={modelMeta}
            postcardsIntro={
              <Cz>
                {renderInlineJsx(postcardsIntro, {
                  link: calcSection.belowDock,
                })}
              </Cz>
            }
            postcardsBridge={
              <Cz>
                {renderInlineJsx(postcardsBridge, {
                  link: calcSection.belowDock,
                })}
              </Cz>
            }
            politicalRealityHeading={politicalRealityHeading}
            politicalRealityNote={
              <Cz>
                {politicalRealityParagraphs.map((para) => (
                  <p
                    key={inlineNodesText(para)}
                    {...stylex.props(text.body, text.bodyInk, text.paragraph)}
                  >
                    {renderInlineJsx(para)}
                  </p>
                ))}
              </Cz>
            }
          />
        </div>

        <section
          id="srovnani-toku"
          {...stylex.props(layout.sectionAnchor, styles.section)}
        >
          <div {...stylex.props(layout.narrow)}>
            <div {...stylex.props(ruled.top, calcSection.implHead)}>
              <h2 {...stylex.props(text.h2, styles.sectionTitle)}>
                Kam tečou daně
              </h2>
              <span data-grid="meta" {...stylex.props(text.meta)}>
                {TODAY_TOTAL_MLD_LABEL}
              </span>
            </div>
            <p {...stylex.props(text.body)}>
              Diagram ukazuje výchozí pětadvacítky (v cílovém stavu bez
              důchodové daně Y&nbsp;26&nbsp;% kvůli orientační 50mld.{" "}
              <a href="#proc-duchodova-dan-k-nule" {...stylex.props(link.base)}>
                záchranné síti
              </a>
              ) – táhla výše ho nemění.
            </p>
          </div>

          <DanoveTokyDiagram
            id="danove-toky"
            description={`Srovnávací tokový diagram v miliardách korun pro rok 2026: vlevo současný český systém o šesti zdrojích se skrytým křížením (${TODAY_SOCIAL_TO_STATE_MLD} miliard ze sociálních odvodů míří do obecného rozpočtu a ${TODAY_ZP_STATE_MLD} miliard z daní zpět do zdravotnictví), vpravo návrh Dvě pohlednice: v přechodu tři oddělené vrstvy včetně důchodové daně, v cílovém stavu dvě.`}
          />
        </section>

        <div {...stylex.props(layout.narrow)}>
          <section
            id="otazky"
            aria-labelledby="otazky-heading"
            {...stylex.props(layout.sectionAnchor, styles.section)}
          >
            <div {...stylex.props(ruled.top, calcSection.implHead)}>
              <h2
                id="otazky-heading"
                {...stylex.props(text.h2, styles.sectionTitle)}
              >
                {faqHeading}
              </h2>
            </div>

            <div data-grid="prose" {...stylex.props(prose.root)}>
              {faqItems.map((item, itemIndex) => (
                <Fragment key={item.id}>
                  <h3
                    id={item.id}
                    {...stylex.props(
                      prose.h3,
                      itemIndex === 0 && prose.first,
                      layout.sectionAnchor,
                    )}
                  >
                    {item.question}
                  </h3>
                  {item.paragraphs.map((para, paraIndex) => (
                    <p
                      key={inlineNodesText(para)}
                      {...stylex.props(
                        prose.p,
                        itemIndex === faqItems.length - 1 &&
                          paraIndex === item.paragraphs.length - 1 &&
                          prose.last,
                      )}
                    >
                      {renderInlineJsx(para, PROSE_INLINE)}
                    </p>
                  ))}
                </Fragment>
              ))}
            </div>
          </section>

          <section
            id="co-zbyva-doresit"
            aria-labelledby="co-zbyva-doresit-heading"
            {...stylex.props(layout.sectionAnchor, styles.section)}
          >
            <div {...stylex.props(ruled.top, calcSection.implHead)}>
              <h2
                id="co-zbyva-doresit-heading"
                {...stylex.props(text.h2, styles.sectionTitle)}
              >
                {roadmapHeading}
              </h2>
              <span data-grid="meta" {...stylex.props(text.meta)}>
                {roadmapRange}
              </span>
            </div>

            <ol
              // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver strips list semantics when list-style: none
              role="list"
              {...stylex.props(
                list.stream,
                list.streamNoTop,
                list.streamPlainEnd,
              )}
            >
              {roadmapItems.map((item) => (
                <li
                  key={item.code}
                  id={item.id}
                  {...stylex.props(
                    list.numberedItem,
                    styles.roadmapItem,
                    !hasRevisions && styles.roadmapItemBeforeNav,
                  )}
                >
                  <span {...stylex.props(text.bl, list.numberedItemNum)}>
                    {item.code}
                  </span>
                  <div {...stylex.props(list.numberedItemBody)}>
                    {ROADMAP_LEGACY_ANCHORS[item.id]?.map((legacyId) => (
                      <span
                        key={legacyId}
                        id={legacyId}
                        {...stylex.props(
                          layout.sectionAnchor,
                          layout.anchorSpan,
                        )}
                        aria-hidden="true"
                      />
                    ))}
                    <h3 {...stylex.props(text.h3)}>{item.title}</h3>
                    {item.paragraphs.map((para) => (
                      <p
                        key={inlineNodesText(para)}
                        {...stylex.props(text.body, list.numberedItemText)}
                      >
                        {renderInlineJsx(para, { strong: text.strong })}
                      </p>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <DocRevisions
            url={PAGE_META.url}
            historyLinks={[
              {
                label: "text stránky (od 17. 12.)",
                href: getGithubFileHistoryUrl("lib/implementace-content.ts"),
              },
              {
                label: "výpočetní model",
                href: getGithubFileHistoryUrl("lib/tax-reform-model"),
              },
              {
                label: "kalkulačka",
                href: getGithubFileHistoryUrl(
                  "components/TaxReformCalculator.tsx",
                ),
              },
              {
                label: "celý repozitář",
                href: `${GITHUB_REPO_URL}/commits/main`,
              },
            ]}
          />

          {/* Cross-navigation within the tax reform and related essays */}
          <nav
            aria-label="Pokračujte hlouběji"
            data-print="none"
            {...stylex.props(layout.continuation)}
          >
            <p
              data-grid="eyebrow"
              {...stylex.props(text.eyebrow, text.eyebrowMuted)}
            >
              Pokračujte hlouběji
            </p>
            <div {...stylex.props(tile.grid, tile.grid2)}>
              <NavTile
                href="/danova-reforma/doplneni"
                eyebrow="Doplnění #1–#10"
              >
                <span aria-hidden="true">←</span>&#160;Zpřesnění a odpovědi z
                diskuse
              </NavTile>

              <NavTile
                href="/danova-reforma/vyzkum"
                eyebrow={
                  <>{VYZKUM_HR_STUDIES.length}&#160;podkladových studií</>
                }
              >
                Výzkum Hall–Rabushka (01–
                {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})&#160;
                <span aria-hidden="true">→</span>
              </NavTile>

              <NavTile
                href="/blog/proc-stat-dani-uz-zdanene"
                eyebrow="Esej · Princip Jednou"
              >
                Proč stát daní už zdaněné?&#160;
                <span aria-hidden="true">→</span>
              </NavTile>

              <NavTile
                href="/blog/milionarska-dan-chudym-nepomaha-co-tedy"
                eyebrow="Esej · Pětadvacítky"
              >
                Milionářská daň chudým nepomáhá. Co tedy?&#160;
                <span aria-hidden="true">→</span>
              </NavTile>

              <NavTile
                href="/blog/dane-typografie-a-maly-princ"
                eyebrow={<>Esej · Design &amp; stát</>}
              >
                Daně, typografie a Malý princ&#160;
                <span aria-hidden="true">→</span>
              </NavTile>

              <NavTile
                href="/blog/dekonstrukce-statu-vs-chytrejsi-dane"
                eyebrow="Srovnání"
              >
                Dekonstrukce státu vs. Chytřejší daně&#160;
                <span aria-hidden="true">→</span>
              </NavTile>
            </div>
          </nav>

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
