import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { ArticleJsonLd } from "@/components/JsonLd";
import { TaxSubNav } from "@/components/TaxSubNav";
import { DOPLNENI_DOC, VYZKUM_HR_STUDIES } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(DOPLNENI_DOC);

export default async function DoplneniPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    DOPLNENI_DOC.filePath,
    {
      linkifyXHandles: true,
      customHeadingId: (text, defaultId) => {
        const match = text.match(/^Doplnění\s+#(\d+)/i);
        return match ? match[1] : defaultId;
      },
    },
  );

  const supplements = toc.filter((item) => item.level === 2);

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={DOPLNENI_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
          { name: "Doplnění #1–#10", path: "/danova-reforma/doplneni" },
        ]}
      />

      <TaxSubNav active="doplneni" />

      <article className="ds-narrow">
        <ArticleHeader
          rubric="Doplnění #1–#10"
          title={DOPLNENI_DOC.title}
          datePrefix="Aktualizováno"
          date={DOPLNENI_DOC.modifiedDate ?? DOPLNENI_DOC.date}
          isoDate={DOPLNENI_DOC.modifiedIsoDate ?? DOPLNENI_DOC.isoDate}
          readingMinutes={readingMinutes}
        />

        {/* Quick-jump index #1..#10 */}
        {supplements.length > 0 && (
          <nav
            aria-label="Rychlý přehled doplnění"
            className="ds-quickjump no-print"
          >
            <p className="ds-eyebrow">
              Rychlý obsah (#1 až #{supplements.length})
            </p>
            <ol className="ds-quickjump__list">
              {supplements.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="ds-quickjump__link ds-bl">
                    <span className="ds-quickjump__num">#{item.id}</span>
                    {item.text.replace(/^Doplnění\s+#\d+\s*[—–-]\s*/i, "")}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="ds-prose" dangerouslySetInnerHTML={{ __html: html }} />

        <BottomNav
          prev={{ href: "/danova-reforma", label: "Zpět na hlavní článek" }}
          next={{
            href: "/danova-reforma/vyzkum",
            label: `Hloubkový výzkum Hall–Rabushka (01–${String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})`,
          }}
        />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
