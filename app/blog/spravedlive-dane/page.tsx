import type { Metadata } from "next";
import { ArticleFooterCta } from "@/components/ArticleFooterCta";
import { ArticleHeader } from "@/components/ArticleHeader";
import { DocRevisions } from "@/components/DocRevisions";
import { ArticleJsonLd } from "@/components/JsonLd";
import { BlogEssayNav } from "@/components/PrevNextNav";
import { SPRAVEDLIVE_DANE_DOC } from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";
import { getRevisionsForUrl } from "@/lib/revisions";

export const metadata: Metadata = buildDocMetadata(SPRAVEDLIVE_DANE_DOC);

export default async function BlogSpravedliveDanePage() {
  const { html, wordCount, readingMinutes } = await renderMarkdownFile(
    SPRAVEDLIVE_DANE_DOC.filePath,
    { linkifyXHandles: true },
  );

  return (
    <div className="ds-page">
      <ArticleJsonLd
        doc={SPRAVEDLIVE_DANE_DOC}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: SPRAVEDLIVE_DANE_DOC.shortTitle,
            path: SPRAVEDLIVE_DANE_DOC.url,
          },
        ]}
      />

      <article className="ds-narrow ds-article--essay">
        <ArticleHeader
          rubric="Blog · Esej"
          title={SPRAVEDLIVE_DANE_DOC.title}
          isoDate={SPRAVEDLIVE_DANE_DOC.isoDate}
          modifiedIsoDate={SPRAVEDLIVE_DANE_DOC.modifiedIsoDate}
          revisionsHref={
            getRevisionsForUrl(SPRAVEDLIVE_DANE_DOC.url).length > 0 ? "#zmeny" : undefined
          }
          readingMinutes={readingMinutes}
        />

        <div className="ds-prose ds-prose--essay" dangerouslySetInnerHTML={{ __html: html }} />

        <DocRevisions url={SPRAVEDLIVE_DANE_DOC.url} filePath={SPRAVEDLIVE_DANE_DOC.filePath} />

        <BlogEssayNav currentUrl={SPRAVEDLIVE_DANE_DOC.url} />

        <ArticleFooterCta />
      </article>
    </div>
  );
}
