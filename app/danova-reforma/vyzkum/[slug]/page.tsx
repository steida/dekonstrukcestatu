import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { getVyzkumStudy, VYZKUM_HR_STUDIES } from "@/lib/documents";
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

  return (
    <DocReaderLayout
      doc={doc}
      type="ScholarlyArticle"
      breadcrumbs={[
        { name: "Domů", path: "/" },
        { name: "Daňová reforma", path: "/danova-reforma" },
        { name: "Výzkum Hall–Rabushka", path: "/danova-reforma/vyzkum" },
        { name: `${doc.code} – ${doc.shortTitle}`, path: doc.url },
      ]}
      sectionKey="vyzkum"
      seriesLabel="Výzkum Hall–Rabushka"
      seriesIndexHref="/danova-reforma/vyzkum"
      sidebarTitle="Studie H–R"
      sidebarItems={VYZKUM_HR_STUDIES}
    />
  );
}
