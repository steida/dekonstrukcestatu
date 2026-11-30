import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { Cz } from "@/components/Cz";
import { buildArticleJsonLd, JsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { TwoPostcards } from "@/components/TwoPostcards";
import {
  CITATION_HALL_RABUSHKA,
  DANOVA_REFORMA_DOC,
  ENTITY_HALL_RABUSHKA,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import {
  getImplementaceEuRoadmapHeading,
  IMPLEMENTACE_EU_CONTENT,
  type InlineNode,
} from "@/lib/implementace-eu-content";
import { buildStaticPageMetadata } from "@/lib/metadata";

const PAGE_META = getStaticPageMeta("/danova-reforma/implementace-eu");

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

function renderInlineJsx(nodes: InlineNode[]): ReactNode[] {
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
      <Link key={idx} href={node.href} className="ds-link">
        {node.text}
      </Link>
    );
  });
}

export default function ImplementaceEuPage() {
  const {
    rubric,
    intro,
    rateCalloutAriaLabel,
    rateCalloutTitle,
    rateCalloutBody,
    roadmapItems,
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

      <article className="ds-narrow">
        <ArticleHeader
          rubric={rubric}
          title={PAGE_META.title}
          date={PAGE_META.date ?? PAGE_META.isoDate}
          isoDate={PAGE_META.isoDate}
        />

        <p className="ds-body ds-body--ink">{renderInlineJsx(intro)}</p>

        <aside
          aria-label={rateCalloutAriaLabel}
          className="ds-callout ds-callout--elevated"
        >
          <div className="ds-eyebrow">{rateCalloutTitle}</div>
          <p className="ds-body ds-body--ink">
            {renderInlineJsx(rateCalloutBody)}
          </p>
        </aside>

        <TwoPostcards variant="detailed" />

        <section className="ds-section">
          <div className="ds-group-head">
            <h2 className="ds-eyebrow">{getImplementaceEuRoadmapHeading()}</h2>
            <span className="ds-meta">{roadmapRange}</span>
          </div>

          <ol className="ds-stream ds-stream--no-top">
            {roadmapItems.map((item) => (
              <li key={item.code} className="ds-numbered-item">
                <span className="ds-numbered-item__num ds-bl">{item.code}</span>
                <div className="ds-numbered-item__body">
                  <h3 className="ds-h3">{item.title}</h3>
                  <p className="ds-body">{renderInlineJsx(item.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Cross-navigation back to existing materials */}
        <nav
          aria-label="Hotové podklady k tomuto návrhu"
          className="ds-continuation no-print"
        >
          <p className="ds-eyebrow ds-eyebrow--muted">
            Hotové podklady k tomuto návrhu
          </p>
          <div className="ds-tile-grid ds-tile-grid--3">
            <Link href="/danova-reforma" className="ds-tile">
              <div className="ds-eyebrow">První principy</div>
              <div className="ds-tile__title ds-bl">
                <span aria-hidden="true">←</span> Daňová reforma (dvě
                pohlednice)
              </div>
            </Link>

            <Link href="/danova-reforma/doplneni" className="ds-tile">
              <div className="ds-eyebrow">Doplnění #1–#9</div>
              <div className="ds-tile__title ds-bl">
                Zpřesnění a odpovědi z diskuse <span aria-hidden="true">→</span>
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
      </article>
    </div>
  );

  return <Cz>{page}</Cz>;
}
