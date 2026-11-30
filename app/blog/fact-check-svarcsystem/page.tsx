import type { Metadata } from "next";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  PITVA_PAQ_ALL,
  PITVA_PAQ_SVARCSYSTEM,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_SVARCSYSTEM);

export default async function BlogFactCheckSvarcsystemPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PITVA_PAQ_SVARCSYSTEM.filePath,
  );
  const { prev, next } = getPrevNext(PITVA_PAQ_ALL, PITVA_PAQ_SVARCSYSTEM.url);

  return (
    <>
      <ArticleJsonLd
        doc={PITVA_PAQ_SVARCSYSTEM}
        type="ScholarlyArticle"
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PITVA_PAQ_SVARCSYSTEM.shortTitle,
            path: PITVA_PAQ_SVARCSYSTEM.url,
          },
        ]}
      />
      <DocReaderLayout
        sectionKey="pitva"
        seriesLabel="Blog · Fact-check"
        sidebarTitle="Fact-checky & pitvy"
        sidebarItems={PITVA_PAQ_ALL}
        currentDoc={PITVA_PAQ_SVARCSYSTEM}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        prev={prev}
        next={next}
      />
    </>
  );
}
