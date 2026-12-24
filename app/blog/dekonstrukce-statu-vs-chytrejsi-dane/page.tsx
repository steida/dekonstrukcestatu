import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { SROVNANI_REFOREM_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(SROVNANI_REFOREM_DOC);

export default function BlogSrovnaniReforemPage() {
  return (
    <BlogArticle
      doc={SROVNANI_REFOREM_DOC}
      rubric="Blog · Srovnání"
      contents={false}
      essay={false}
    />
  );
}
