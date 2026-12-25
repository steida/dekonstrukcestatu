import type { ComponentProps, FC } from "react";
import { PITVA_PAQ_ALL } from "@/lib/documents";
import { DocReaderLayout } from "./DocReaderLayout";

type ReaderProps = ComponentProps<typeof DocReaderLayout>;

/** The audit of the PAQ study, its chapters and the fact-checks, which share a sidebar. */
export const PitvaReader: FC<
  Omit<
    ReaderProps,
    "sectionKey" | "sidebarTitle" | "sidebarItems" | "breadcrumbs"
  > & {
    /** The levels between the blog and the document. */
    parents?: ReaderProps["breadcrumbs"];
    /** The name of the document in the breadcrumbs. */
    name?: string;
  }
> = ({ parents, name, ...props }) => (
  <DocReaderLayout
    {...props}
    sectionKey="pitva"
    sidebarTitle="Fact-checky & pitvy"
    sidebarItems={PITVA_PAQ_ALL}
    breadcrumbs={[
      { name: "Domů", path: "/" },
      { name: "Blog", path: "/blog" },
      ...(parents ?? []),
      { name: name ?? props.doc.shortTitle, path: props.doc.url },
    ]}
  />
);
