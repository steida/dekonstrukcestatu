import type { Metadata } from "next";
import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  type DocMeta,
  SITE_URL,
  type StaticSitePageMeta,
} from "./documents";

export interface PageMetadataInput {
  path: string;
  title?: string;
  absoluteTitle?: string;
  description: string;
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}

const SITE_NAME = "Dekonstrukce státu";

export function buildPageMetadata({
  path,
  title,
  absoluteTitle,
  description,
  type = "website",
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_ALT,
  publishedTime,
  modifiedTime,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const socialTitle = absoluteTitle
    ? absoluteTitle
    : title
      ? title
      : SITE_NAME;
  const imageType = image.endsWith(".png")
    ? "image/png"
    : image.endsWith(".webp")
      ? "image/webp"
      : image.endsWith(".jpg") || image.endsWith(".jpeg")
        ? "image/jpeg"
        : undefined;

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      ...(noIndex ? {} : { canonical: canonicalPath }),
      types: {
        "application/rss+xml": [
          { url: "/rss.xml", title: "Dekonstrukce státu (RSS)" },
        ],
      },
    },
    ...(noIndex && canonicalPath !== "/404"
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      type,
      locale: "cs_CZ",
      ...(noIndex
        ? {}
        : { url: `${SITE_URL}${canonicalPath === "/" ? "" : canonicalPath}` }),
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          ...(imageType ? { type: imageType } : {}),
          alt: imageAlt,
        },
      ],
      ...(type === "article" && publishedTime
        ? {
            publishedTime,
            ...(modifiedTime ? { modifiedTime } : {}),
            authors: [`${SITE_URL}/o-autorovi`],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      site: "@dekonstrukcecz",
      creator: "@steidacz",
      title: socialTitle,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
  };
}

export function buildDocMetadata(
  doc: DocMeta,
  overrides: Partial<PageMetadataInput> = {},
): Metadata {
  return buildPageMetadata({
    path: doc.url,
    ...(overrides.absoluteTitle ? {} : { title: doc.seoTitle ?? doc.title }),
    description: doc.description,
    type: "article",
    image: doc.ogImage,
    imageAlt: doc.ogImageAlt,
    publishedTime: doc.publishedTime ?? doc.isoDate,
    modifiedTime: doc.modifiedIsoDate,
    ...overrides,
  });
}

export function buildStaticPageMetadata(
  page: StaticSitePageMeta,
  overrides: Partial<PageMetadataInput> = {},
): Metadata {
  return buildPageMetadata({
    path: page.url,
    ...(page.absoluteTitle
      ? { absoluteTitle: page.absoluteTitle }
      : { title: page.seoTitle ?? page.title }),
    description: page.description,
    type: page.type ?? "website",
    image: page.ogImage,
    imageAlt: page.ogImageAlt,
    publishedTime: page.publishedTime,
    modifiedTime: page.type === "article" ? page.modifiedIsoDate : undefined,
    ...overrides,
  });
}
