import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";
import { FILMOVE_POBIDKY_MUSK_PANEK_DOC } from "@/lib/documents";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(
  FILMOVE_POBIDKY_MUSK_PANEK_DOC,
);

export default function BlogFilmovePobidkyMuskPanekPage() {
  return (
    <BlogArticle doc={FILMOVE_POBIDKY_MUSK_PANEK_DOC} rubric="Blog · Esej" />
  );
}
