import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  getVyzkumStudy,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return VYZKUM_HR_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getVyzkumStudy(slug);
  if (!doc) return {};
  return buildDocMetadata(doc);
}

export default async function VyzkumStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getVyzkumStudy(slug);
  if (!doc) notFound();

  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    doc.filePath,
  );
  const { prev, next } = getPrevNext(VYZKUM_HR_STUDIES, doc.url);

  return (
    <>
      <ArticleJsonLd
        doc={doc}
        type="ScholarlyArticle"
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Daňová reforma", path: "/danova-reforma" },
          { name: "Výzkum Hall–Rabushka", path: "/danova-reforma/vyzkum" },
          { name: `${doc.code} — ${doc.shortTitle}`, path: doc.url },
        ]}
      />
      <DocReaderLayout
        sectionKey="vyzkum"
        seriesLabel="Výzkum Hall–Rabushka"
        seriesIndexHref="/danova-reforma/vyzkum"
        sidebarTitle="Studie H–R"
        sidebarItems={VYZKUM_HR_STUDIES}
        currentDoc={doc}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        prev={prev}
        next={next}
      />
    </>
  );
}
