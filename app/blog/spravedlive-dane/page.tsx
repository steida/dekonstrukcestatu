import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { SPRAVEDLIVE_DANE_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(SPRAVEDLIVE_DANE_DOC);

export default function BlogSpravedliveDanePage() {
  return (
    <BlogArticle
      doc={SPRAVEDLIVE_DANE_DOC}
      rubric="Blog · Esej"
      contents={false}
    />
  );
}
