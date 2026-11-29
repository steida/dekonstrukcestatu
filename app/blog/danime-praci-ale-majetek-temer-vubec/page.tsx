import type { Metadata } from "next";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  PITVA_PAQ_ALL,
  PITVA_PAQ_IROZHLAS,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_IROZHLAS, {
  absoluteTitle: PITVA_PAQ_IROZHLAS.seoTitle,
});

export default async function BlogDanimePraciAleMajetekTemerVubecPage() {
  const { html, toc, readingMinutes } = await renderMarkdownFile(
    PITVA_PAQ_IROZHLAS.filePath,
    { linkifyXHandles: true },
  );
  const { prev, next } = getPrevNext(PITVA_PAQ_ALL, PITVA_PAQ_IROZHLAS.url);

  return (
    <>
      <ArticleJsonLd
        doc={PITVA_PAQ_IROZHLAS}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: PITVA_PAQ_IROZHLAS.title,
            path: PITVA_PAQ_IROZHLAS.url,
          },
        ]}
      />
      <DocReaderLayout
        sectionKey="pitva"
        seriesLabel="Blog · Fact-check"
        sidebarTitle="Fact-checky & pitvy"
        sidebarItems={PITVA_PAQ_ALL}
        currentDoc={PITVA_PAQ_IROZHLAS}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        prev={prev}
        next={next}
      />
    </>
  );
}
