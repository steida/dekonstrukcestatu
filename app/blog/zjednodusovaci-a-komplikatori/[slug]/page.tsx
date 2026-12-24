import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PitvaReader } from "@/components/PitvaReader";
import {
  getPitvaChapter,
  PITVA_PAQ_CHAPTERS,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
} from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return PITVA_PAQ_CHAPTERS.map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getPitvaChapter(slug);
  if (!doc) return {};
  return buildDocMetadata(doc);
}

export default async function PitvaPaqChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getPitvaChapter(slug);
  if (!doc) notFound();

  return (
    <PitvaReader
      doc={doc}
      type="ScholarlyArticle"
      parents={[
        { name: PITVA_PAQ_ESSAY.shortTitle, path: PITVA_PAQ_ESSAY.url },
        { name: "Hlavní forenzní syntéza", path: PITVA_PAQ_MAIN.url },
      ]}
      name={`${doc.code} – ${doc.shortTitle}`}
      seriesLabel="Blog · Chytřejší daně (PAQ, CVF a IDEA)"
    />
  );
}
