import type { Metadata } from "next";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  PITVA_PAQ_ALL,
  PITVA_PAQ_ESSAY,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_ESSAY);

export default async function BlogPitvaPaqChytrejsiDanePage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PITVA_PAQ_ESSAY.filePath,
    { linkifyXHandles: true },
  );
  const { prev, next } = getPrevNext(PITVA_PAQ_ALL, PITVA_PAQ_ESSAY.url);

  return (
    <>
      <ArticleJsonLd
        doc={PITVA_PAQ_ESSAY}
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PITVA_PAQ_ESSAY.shortTitle,
            path: PITVA_PAQ_ESSAY.url,
          },
        ]}
      />
      <DocReaderLayout
        sectionKey="pitva"
        seriesLabel="Blog · Chytřejší daně (PAQ, CVF a IDEA)"
        sidebarTitle="Fact-checky & pitvy"
        sidebarItems={PITVA_PAQ_ALL}
        currentDoc={PITVA_PAQ_ESSAY}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        prev={prev}
        next={next}
      />
    </>
  );
}
