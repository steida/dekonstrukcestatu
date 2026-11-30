import type { Metadata } from "next";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  PITVA_PAQ_ALL,
  PITVA_PAQ_DANOVY_RAJ,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_DANOVY_RAJ);

export default async function BlogPitvaPaqDanovyRajEvropyPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PITVA_PAQ_DANOVY_RAJ.filePath,
  );
  const { prev, next } = getPrevNext(PITVA_PAQ_ALL, PITVA_PAQ_DANOVY_RAJ.url);

  return (
    <>
      <ArticleJsonLd
        doc={PITVA_PAQ_DANOVY_RAJ}
        type="ScholarlyArticle"
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PITVA_PAQ_DANOVY_RAJ.shortTitle,
            path: PITVA_PAQ_DANOVY_RAJ.url,
          },
        ]}
      />
      <DocReaderLayout
        sectionKey="pitva"
        seriesLabel="Blog · Fact-check"
        sidebarTitle="Fact-checky & pitvy"
        sidebarItems={PITVA_PAQ_ALL}
        currentDoc={PITVA_PAQ_DANOVY_RAJ}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        prev={prev}
        next={next}
      />
    </>
  );
}
