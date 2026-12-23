import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { DocRevisions } from "@/components/DocRevisions";
import { ArticleJsonLd } from "@/components/JsonLd";
import { BlogEssayNav } from "@/components/PrevNextNav";
import { SROVNANI_REFOREM_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { getRevisionsForUrl } from "@/lib/revisions";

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
          isoDate={SROVNANI_REFOREM_DOC.isoDate}
          modifiedIsoDate={SROVNANI_REFOREM_DOC.modifiedIsoDate}
          revisionsHref={
            getRevisionsForUrl(SROVNANI_REFOREM_DOC.url).length > 0 ? "#zmeny" : undefined
          }
          readingMinutes={readingMinutes}
        />

        <div className="ds-prose" dangerouslySetInnerHTML={{ __html: html }} />

        <DocRevisions url={SROVNANI_REFOREM_DOC.url} filePath={SROVNANI_REFOREM_DOC.filePath} />

        <BlogEssayNav currentUrl={SROVNANI_REFOREM_DOC.url} />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
