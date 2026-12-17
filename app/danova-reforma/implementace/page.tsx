import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { DanoveTokyDiagram } from "@/components/DanoveTokyDiagram";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TaxReformCalculator } from "@/components/TaxReformCalculator";
import { TaxSubNav } from "@/components/TaxSubNav";
import { MACRO_2026 } from "@/lib/tax-reform-model";
import { loadHighlightedModelSources } from "@/lib/tax-reform-model/source-code";
import {
  CITATION_HALL_RABUSHKA,
  DANOVA_REFORMA_DOC,
  ENTITY_HALL_RABUSHKA,
  getStaticPageMeta,
} from "@/lib/documents";
import {
  getImplementaceReadingMinutes,
  IMPLEMENTACE_CONTENT,
  type InlineNode,
  type IntroBlock,
} from "@/lib/implementace-content";
import { buildStaticPageMetadata } from "@/lib/metadata";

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

function inlineNodesText(nodes: readonly InlineNode[]): string {
  return nodes.map((n) => (typeof n === "string" ? n : n.text)).join("");
}

function renderInlineJsx(nodes: readonly InlineNode[], inProse = false): ReactNode[] {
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
        <strong key={`strong-${pos}`} className={node.mono ? "ds-mono" : undefined}>
          {node.text}
        </strong>
      );
    }
    if (node.type === "em") {
      return <em key={`em-${pos}`}>{node.text}</em>;
    }
    if (node.href.startsWith("#")) {
      return (
        <a
          key={`a-${pos}-${node.href}`}
          href={node.href}
          className={inProse ? undefined : "ds-link"}
        >
          {node.text}
        </a>
      );
    }
    if (node.href.startsWith("http://") || node.href.startsWith("https://")) {
      return (
        <a
          key={`ext-${pos}-${node.href}`}
          href={node.href}
          target="_blank"
          rel="noopener noreferrer"
          className={inProse ? undefined : "ds-link"}
        >
          {node.text}
        </a>
      );
    }
    return (
      <Link
        key={`link-${pos}-${node.href}`}
        href={node.href}
        className={inProse ? undefined : "ds-link"}
      >
        {node.text}
      </Link>
    );
  });
}

function renderIntroBlockJsx(block: IntroBlock): ReactNode {
  if (block.type === "h2") {
    return (
      <h2 key={block.id} id={block.id}>
        {renderInlineJsx(block.nodes, true)}
      </h2>
    );
  }
  if (block.type === "p") {
    return (
      <p key={block.id ?? `p-${inlineNodesText(block.nodes)}`} id={block.id}>
        {renderInlineJsx(block.nodes, true)}
      </p>
    );
  }
  if (block.type === "ul") {
    return (
      <ul key={`ul-${inlineNodesText(block.items[0] ?? [])}`}>
        {block.items.map((item) => (
          <li key={inlineNodesText(item)}>{renderInlineJsx(item, true)}</li>
        ))}
      </ul>
    );
  }
  return (
    <ol key={`ol-${inlineNodesText(block.items[0] ?? [])}`}>
      {block.items.map((item) => (
        <li key={inlineNodesText(item)}>{renderInlineJsx(item, true)}</li>
      ))}
    </ol>
  );
}

export default async function ImplementacePage() {
  const modelSources = await loadHighlightedModelSources();
  const {
    rubric,
    lead,
    leadBlocks,
    postcardsBridge,
    politicalRealityHeading,
    politicalRealityParagraphs,
    roadmapHeading,
    roadmapItems,
  } = IMPLEMENTACE_CONTENT;
  const roadmapRange = `01–${String(roadmapItems.length).padStart(2, "0")}`;

  const page = (
    <div className="ds-page">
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
        <div className="ds-narrow">
          <ArticleHeader
            rubric={rubric}
            title={PAGE_META.title}
            datePrefix="Aktualizováno"
            date={PAGE_META.modifiedDate ?? PAGE_META.date ?? PAGE_META.isoDate}
            isoDate={PAGE_META.modifiedIsoDate ?? PAGE_META.isoDate}
            readingMinutes={getImplementaceReadingMinutes()}
          />

          <nav aria-label="Rychlá navigace po stránce" className="ds-spec-actions no-print">
            <a href="#pohlednice" className="ds-link ds-bl">
              Pohlednice ↓
            </a>
            <a href="#kalkulacka" className="ds-link ds-bl">
              Kalkulačka ↓
            </a>
            <a href="#srovnani-toku" className="ds-link ds-bl">
              Kam tečou daně ↓
            </a>
            <a href="#co-zbyva-doresit" className="ds-link ds-bl">
              Co zbývá dořešit ↓
            </a>
          </nav>

          <p className="ds-spec-lead ds-bl">{renderInlineJsx(lead)}</p>

          <div className="ds-prose">{leadBlocks.map((block) => renderIntroBlockJsx(block))}</div>

          <TaxReformCalculator
            modelSources={modelSources}
            postcardsBridge={<Cz>{renderInlineJsx(postcardsBridge)}</Cz>}
            politicalRealityHeading={politicalRealityHeading}
            politicalRealityNote={
              <Cz>
                {politicalRealityParagraphs.map((para) => (
                  <p key={inlineNodesText(para)} className="ds-body ds-calc__reality-p">
                    {renderInlineJsx(para)}
                  </p>
                ))}
              </Cz>
            }
          />
        </div>

        <section id="srovnani-toku" className="ds-section ds-impl-section ds-section-anchor">
          <div className="ds-narrow">
            <div className="ds-impl-section-head">
              <h2 className="ds-h2">Kam tečou daně</h2>
              <span className="ds-meta">{TODAY_TOTAL_MLD_LABEL}</span>
            </div>
            <p className="ds-body">Diagram ukazuje výchozí pětadvacítky – táhla výše ho nemění.</p>
          </div>

          <DanoveTokyDiagram
            id="danove-toky"
            description={`Srovnávací tokový diagram v miliardách korun pro rok 2026: vlevo současný český systém o šesti zdrojích se skrytým křížením (${TODAY_SOCIAL_TO_STATE_MLD} miliard ze sociálních odvodů míří do obecného rozpočtu a ${TODAY_ZP_STATE_MLD} miliard z daní zpět do zdravotnictví), vpravo tři oddělené vrstvy návrhu Dvě pohlednice v přechodu s důchodovou daní i v cílovém stavu bez ní.`}
          />
        </section>

        <div className="ds-narrow">
          <section id="co-zbyva-doresit" className="ds-section ds-impl-section ds-section-anchor">
            <div className="ds-impl-section-head">
              <h2 className="ds-h2">{roadmapHeading}</h2>
              <span className="ds-meta">{roadmapRange}</span>
            </div>

            <ol className="ds-stream ds-stream--no-top">
              {roadmapItems.map((item) => (
                <li key={item.code} id={item.id} className="ds-numbered-item">
                  <span className="ds-numbered-item__num ds-bl">{item.code}</span>
                  <div className="ds-numbered-item__body">
                    {ROADMAP_LEGACY_ANCHORS[item.id]?.map((legacyId) => (
                      <span
                        key={legacyId}
                        id={legacyId}
                        className="ds-section-anchor"
                        aria-hidden="true"
                      />
                    ))}
                    <h3 className="ds-h3">{item.title}</h3>
                    <p className="ds-body">{renderInlineJsx(item.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Cross-navigation back to existing materials */}
          <nav aria-label="Pokračujte hlouběji" className="ds-continuation no-print">
            <p className="ds-eyebrow ds-eyebrow--muted">Pokračujte hlouběji</p>
            <div className="ds-tile-grid ds-tile-grid--2">
              <Link href="/danova-reforma" className="ds-tile">
                <div className="ds-eyebrow">První principy</div>
                <div className="ds-tile__title ds-bl">
                  <span aria-hidden="true">←</span> Daňová reforma (dvě pohlednice)
                </div>
              </Link>

              <Link href="/danova-reforma/doplneni" className="ds-tile">
                <div className="ds-eyebrow">Doplnění #1–#10</div>
                <div className="ds-tile__title ds-bl">
                  Zpřesnění a odpovědi z diskuse <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/blog/proc-stat-dani-uz-zdanene" className="ds-tile">
                <div className="ds-eyebrow">Esej · Princip Jednou</div>
                <div className="ds-tile__title ds-bl">
                  Proč stát daní už zdaněné? <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/blog/milionarska-dan-chudym-nepomaha-co-tedy" className="ds-tile">
                <div className="ds-eyebrow">Esej · Pětadvacítky</div>
                <div className="ds-tile__title ds-bl">
                  Milionářská daň chudým nepomáhá. Co tedy? <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/blog/dane-typografie-a-maly-princ" className="ds-tile">
                <div className="ds-eyebrow">Esej · Design &amp; stát</div>
                <div className="ds-tile__title ds-bl">
                  Daně, typografie a Malý princ <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/blog/dekonstrukce-statu-vs-chytrejsi-dane" className="ds-tile">
                <div className="ds-eyebrow">Srovnání</div>
                <div className="ds-tile__title ds-bl">
                  Dekonstrukce státu vs. Chytřejší daně <span aria-hidden="true">→</span>
                </div>
              </Link>
            </div>
          </nav>

          <ArticleFooterCta />
        </div>
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
