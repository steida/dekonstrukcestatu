import type { MetadataRoute } from "next";
import {
  ALL_DOCS,
  SITE_URL,
  STATIC_SITE_PAGES,
  type SitemapHub,
} from "@/lib/documents";

export const dynamic = "force-static";

function maxIsoDate(dates: string[]): string {
  return dates.reduce((latest, current) =>
    current > latest ? current : latest,
  );
}

function docLastModified(doc: { isoDate: string; modifiedIsoDate?: string }) {
  return doc.modifiedIsoDate ?? doc.isoDate;
}

function hubDates(hub: SitemapHub): string[] {
  return [
    ...ALL_DOCS.filter((doc) => doc.sitemapHub === hub).map(docLastModified),
    ...STATIC_SITE_PAGES.filter((page) => page.sitemapHub === hub).map(
      (page) => page.modifiedIsoDate,
    ),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const vyzkumDates = hubDates("vyzkum");
  const blogDates = hubDates("blog");
  const publikaceDates = [...hubDates("publikace"), ...vyzkumDates];

  const allDates = [
    ...ALL_DOCS.map(docLastModified),
    ...STATIC_SITE_PAGES.map((page) => page.modifiedIsoDate),
  ];
  const siteLastModified = maxIsoDate(allDates);

  const resolvedLastModified = (url: string, fallback: string): string => {
    if (url === "/") return siteLastModified;
    if (url === "/blog") return maxIsoDate([fallback, ...blogDates]);
    if (url === "/publikace") {
      return maxIsoDate([fallback, ...publikaceDates]);
    }
    if (url === "/danova-reforma/vyzkum") {
      return maxIsoDate([fallback, ...vyzkumDates]);
    }
    return fallback;
  };

  return [
    ...STATIC_SITE_PAGES.map((page) => ({
      url: page.url === "/" ? SITE_URL : `${SITE_URL}${page.url}`,
      lastModified: resolvedLastModified(page.url, page.modifiedIsoDate),
      priority: page.sitemapPriority,
    })),
    ...ALL_DOCS.map((doc) => ({
      url: `${SITE_URL}${doc.url}`,
      lastModified: docLastModified(doc),
      priority: doc.sitemapPriority,
    })),
  ];
}
