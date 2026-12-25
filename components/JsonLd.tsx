import type { FC } from "react";
import {
  type DocMeta,
  type SchemaCitation,
  type SchemaEntityRef,
  SITE_DESCRIPTION,
  SITE_URL,
} from "@/lib/documents";

const CC_BY_4_URL = "https://creativecommons.org/licenses/by/4.0/";

export const JsonLd: FC<{
  data: Record<string, unknown> | Record<string, unknown>[];
}> = ({ data }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }}
  />
);

export const AUTHOR_PERSON_LD = {
  "@type": "Person",
  "@id": `${SITE_URL}/o-autorovi#daniel-steigerwald`,
  name: "Daniel Steigerwald",
  url: `${SITE_URL}/o-autorovi`,
  image: `${SITE_URL}/images/daniel-steigerwald.jpg`,
  jobTitle: "Programátor a zakladatel Dekonstrukce státu",
  sameAs: ["https://x.com/steidacz", "https://github.com/steida"],
  worksFor: [
    { "@id": `${SITE_URL}/#organization` },
    {
      "@type": "Organization",
      name: "Evolu",
      url: "https://www.evolu.dev/",
    },
  ],
};

export const ORGANIZATION_LD = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Dekonstrukce státu",
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  email: "info@dekonstrukcestatu.cz",
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/images/logo.png`,
    width: 512,
    height: 512,
  },
  founder: { "@id": `${SITE_URL}/o-autorovi#daniel-steigerwald` },
  sameAs: [
    "https://x.com/dekonstrukcecz",
    "https://github.com/steida/dekonstrukcestatu",
  ],
};

export const WEBSITE_LD = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Dekonstrukce státu",
  description: SITE_DESCRIPTION,
  inLanguage: "cs-CZ",
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbList(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path === "/" ? "" : crumb.path}`,
    })),
  };
}

export const BreadcrumbJsonLd: FC<{ items: BreadcrumbItem[] }> = ({
  items,
}) => (
  <JsonLd
    data={{
      "@context": "https://schema.org",
      ...buildBreadcrumbList(items),
    }}
  />
);

export function buildArticleJsonLd({
  type = "Article",
  url,
  title,
  description,
  datePublished,
  dateModified,
  image = "/images/og-default.png",
  wordCount,
  about,
  citation,
  isPartOf,
  breadcrumbs,
}: {
  type?: "Article" | "ScholarlyArticle";
  url: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  wordCount?: number;
  about?: readonly SchemaEntityRef[];
  citation?: readonly SchemaCitation[];
  isPartOf?: { readonly name: string; readonly url: string };
  breadcrumbs: BreadcrumbItem[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        headline: title,
        description,
        url: `${SITE_URL}${url}`,
        datePublished,
        dateModified: dateModified ?? datePublished,
        inLanguage: "cs-CZ",
        license: CC_BY_4_URL,
        image: {
          "@type": "ImageObject",
          url: image.startsWith("https://") ? image : `${SITE_URL}${image}`,
          width: 1200,
          height: 630,
        },
        ...(wordCount ? { wordCount } : {}),
        ...(about && about.length > 0 ? { about } : {}),
        ...(citation && citation.length > 0 ? { citation } : {}),
        ...(isPartOf
          ? {
              isPartOf: {
                "@type": "CreativeWork",
                name: isPartOf.name,
                url: `${SITE_URL}${isPartOf.url}`,
              },
            }
          : {}),
        author: AUTHOR_PERSON_LD,
        publisher: ORGANIZATION_LD,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}${url}`,
        },
      },
      buildBreadcrumbList(breadcrumbs),
    ],
  };
}

export const ArticleJsonLd: FC<{
  doc: DocMeta;
  type?: "Article" | "ScholarlyArticle";
  wordCount?: number;
  breadcrumbs: BreadcrumbItem[];
}> = ({ doc, type = "Article", wordCount, breadcrumbs }) => (
  <JsonLd
    data={buildArticleJsonLd({
      type,
      url: doc.url,
      title: doc.title,
      description: doc.description,
      datePublished: doc.publishedTime ?? doc.isoDate,
      dateModified: doc.modifiedIsoDate,
      image: doc.ogImage,
      wordCount,
      about: doc.about,
      citation: doc.citation,
      isPartOf: doc.isPartOf,
      breadcrumbs,
    })}
  />
);
