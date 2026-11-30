import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { BottomNav } from "@/components/BottomNav";
import { ArticleJsonLd } from "@/components/JsonLd";
import { SROVNANI_REFOREM_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(SROVNANI_REFOREM_DOC);

export default async function BlogSrovnaniReforemPage() {
  const { html, wordCount, readingMinutes } = await renderMarkdownFile(
    SROVNANI_REFOREM_DOC.filePath,
    { linkifyXHandles: true },
  );

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={SROVNANI_REFOREM_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: SROVNANI_REFOREM_DOC.shortTitle,
            path: SROVNANI_REFOREM_DOC.url,
          },
        ]}
      />

      <article className="ds-narrow">
        <ArticleHeader
          rubric="Blog · Srovnání"
          title={SROVNANI_REFOREM_DOC.title}
          date={SROVNANI_REFOREM_DOC.date}
          isoDate={SROVNANI_REFOREM_DOC.isoDate}
          readingMinutes={readingMinutes}
        />

        <div
          className="ds-prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <BottomNav
          prev={{ href: "/blog", label: "Zpět na blog" }}
          next={{
            href: "/danova-reforma",
            label: "Daňová reforma podle Dekonstrukce státu",
          }}
        />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
