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
import { loadHighlightedModelSources } from "@/lib/tax-reform-model/source-code";
import {
  CITATION_HALL_RABUSHKA,
  DANOVA_REFORMA_DOC,
  ENTITY_HALL_RABUSHKA,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import {
  getImplementaceEuReadingMinutes,
  getImplementaceEuRoadmapHeading,
  IMPLEMENTACE_EU_CONTENT,
  type InlineNode,
  type IntroBlock,
} from "@/lib/implementace-eu-content";
import { buildStaticPageMetadata } from "@/lib/metadata";

const PAGE_META = getStaticPageMeta("/danova-reforma/implementace-eu");

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

function renderInlineJsx(
  nodes: readonly InlineNode[],
  inProse = false,
): ReactNode[] {
  return nodes.map((node, idx) => {
    if (typeof node === "string") {
      return <Fragment key={idx}>{node}</Fragment>;
    }
    if (node.type === "strong") {
      return (
        <strong key={idx} className={node.mono ? "ds-mono" : undefined}>
          {node.text}
        </strong>
      );
    }
    if (node.type === "em") {
      return <em key={idx}>{node.text}</em>;
    }
    return (
      <Link
        key={idx}
        href={node.href}
        className={inProse ? undefined : "ds-link"}
      >
        {node.text}
      </Link>
    );
  });
}

function renderIntroBlockJsx(block: IntroBlock, idx: number): ReactNode {
  if (block.type === "h2") {
    return (
      <h2 key={idx} id={block.id}>
        {renderInlineJsx(block.nodes, true)}
      </h2>
    );
  }
  if (block.type === "p") {
    return <p key={idx}>{renderInlineJsx(block.nodes, true)}</p>;
  }
  if (block.type === "ul") {
    return (
      <ul key={idx}>
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx}>{renderInlineJsx(item, true)}</li>
        ))}
      </ul>
    );
  }
  return (
    <ol key={idx}>
      {block.items.map((item, itemIdx) => (
        <li key={itemIdx}>{renderInlineJsx(item, true)}</li>
      ))}
    </ol>
  );
}

export default async function ImplementaceEuPage() {
  const modelSources = await loadHighlightedModelSources();
  const {
    rubric,
    lead,
    specHighlights,
    roadmapItems,
    summaryHeading,
    summaryIntro,
    summaryBlocks,
  } = IMPLEMENTACE_EU_CONTENT;
  const roadmapRange = `01–${String(roadmapItems.length).padStart(2, "0")}`;
  const studyRange = `01–${String(VYZKUM_HR_STUDIES.length).padStart(2, "0")}`;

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
            { name: "Implementace v EU", path: PAGE_META.url },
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
            date={
              PAGE_META.modifiedDate ?? PAGE_META.date ?? PAGE_META.isoDate
            }
            isoDate={PAGE_META.modifiedIsoDate ?? PAGE_META.isoDate}
            readingMinutes={getImplementaceEuReadingMinutes()}
          />

          <section
            aria-label="Klíčové parametry návrhu"
            className="ds-spec-block"
          >
            <p className="ds-spec-lead">{renderInlineJsx(lead)}</p>

            <div className="ds-spec-grid">
              {specHighlights.map((item) => (
                <div key={item.code} className="ds-spec-cell">
                  <div className="ds-spec-cell__head">
                    <span className="ds-spec-cell__stat">{item.stat}</span>
                    <span className="ds-spec-cell__code">{item.code}</span>
                  </div>
                  <h2 className="ds-spec-cell__title">{item.title}</h2>
                  <p className="ds-spec-cell__body">
                    {renderInlineJsx(item.body)}
                  </p>
                </div>
              ))}
            </div>

            <nav
              aria-label="Rychlá navigace po stránce"
              className="ds-spec-actions no-print"
            >
              <a href="#kalkulacka" className="ds-link">
                Kalkulačka v0.1 ↓
              </a>
              <a href="#okruhy-implementace" className="ds-link">
                {roadmapItems.length} okruhů v EU ↓
              </a>
              <a href="#srovnani-toku" className="ds-link">
                Kam tečou daně ↓
              </a>
              <a href="#shrnuti-webu" className="ds-link">
                Shrnutí celého webu ↓
              </a>
            </nav>
          </section>

          <TaxReformCalculator modelSources={modelSources} />

          <section
            id="okruhy-implementace"
            className="ds-section ds-section-anchor"
          >
            <div className="ds-group-head">
              <h2 className="ds-eyebrow">{getImplementaceEuRoadmapHeading()}</h2>
              <span className="ds-meta">{roadmapRange}</span>
            </div>

            <ol className="ds-stream ds-stream--no-top">
              {roadmapItems.map((item) => (
                <li
                  key={item.code}
                  id={`okruh-${item.code}`}
                  className="ds-numbered-item"
                >
                  <span className="ds-numbered-item__num ds-bl">
                    {item.code}
                  </span>
                  <div className="ds-numbered-item__body">
                    <h3 className="ds-h3">{item.title}</h3>
                    <p className="ds-body">{renderInlineJsx(item.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section id="srovnani-toku" className="ds-section ds-section-anchor">
          <div className="ds-narrow">
            <div className="ds-group-head">
              <h2 className="ds-eyebrow">Srovnání daňových toků</h2>
              <span className="ds-meta">2 865 mld. Kč</span>
            </div>
          </div>

          <DanoveTokyDiagram
            id="danove-toky"
            description="Srovnávací tokový diagram v miliardách korun pro rok 2026: vlevo současný český systém o šesti zdrojích se skrytým křížením (234 miliard ze sociálních odvodů míří do obecného rozpočtu a 158 miliard z daní zpět do zdravotnictví), vpravo tři oddělené vrstvy návrhu Dvě pohlednice v0.1 v přechodu s důchodovou daní i v cílovém stavu bez ní."
          />
        </section>

        <div className="ds-narrow">
          <section id="shrnuti-webu" className="ds-section ds-section-anchor">
            <div className="ds-group-head">
              <h2 className="ds-eyebrow">{summaryHeading}</h2>
              <span className="ds-meta">01–04</span>
            </div>

            <p className="ds-body ds-lead--muted">
              {renderInlineJsx(summaryIntro)}
            </p>

            <div className="ds-prose">
              {summaryBlocks.map((block, idx) => renderIntroBlockJsx(block, idx))}
            </div>
          </section>

          {/* Cross-navigation back to existing materials */}
          <nav
            aria-label="Hotové podklady k tomuto návrhu"
            className="ds-continuation no-print"
          >
            <p className="ds-eyebrow ds-eyebrow--muted">
              Hotové podklady k tomuto návrhu
            </p>
            <div className="ds-tile-grid ds-tile-grid--2">
              <Link href="/danova-reforma" className="ds-tile">
                <div className="ds-eyebrow">První principy</div>
                <div className="ds-tile__title ds-bl">
                  <span aria-hidden="true">←</span> Daňová reforma (dvě
                  pohlednice)
                </div>
              </Link>

              <Link
                href="/blog/milionarska-dan-chudym-nepomaha-co-tedy"
                className="ds-tile"
              >
                <div className="ds-eyebrow">Esej · Pětadvacítky</div>
                <div className="ds-tile__title ds-bl">
                  Milionářská daň chudým nepomáhá. Co tedy?{" "}
                  <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/danova-reforma/doplneni" className="ds-tile">
                <div className="ds-eyebrow">Doplnění #1–#10</div>
                <div className="ds-tile__title ds-bl">
                  Zpřesnění a odpovědi z diskuse{" "}
                  <span aria-hidden="true">→</span>
                </div>
              </Link>

              <Link href="/danova-reforma/vyzkum" className="ds-tile">
                <div className="ds-eyebrow">Studie {studyRange}</div>
                <div className="ds-tile__title ds-bl">
                  Výzkum Hall–Rabushka <span aria-hidden="true">→</span>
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
