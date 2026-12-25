import type { MetadataRoute } from "next";
import {
  ALL_DOCS,
  SITE_URL,
  STATIC_SITE_PAGES,
  type SitemapHub,
} from "@/lib/documents";
import { CURATED_MEDIA } from "@/lib/media";
import { getLatestNewsIsoDate, SITE_LAUNCH_END_DATE } from "@/lib/news";
import type { PlainDateIso, SitePath } from "@/lib/types";

export const dynamic = "force-static";

function maxIsoDate(dates: readonly PlainDateIso[]): PlainDateIso {
  return dates.reduce((latest, current) =>
    current > latest ? current : latest,
  );
}

function docLastModified(doc: {
  readonly isoDate: PlainDateIso;
  readonly modifiedIsoDate?: PlainDateIso;
}): PlainDateIso {
  return doc.modifiedIsoDate ?? doc.isoDate;
}

function hubDates(hub: SitemapHub): PlainDateIso[] {
  return [
    ...ALL_DOCS.filter((doc) => doc.sitemapHub === hub).map(docLastModified),
    ...STATIC_SITE_PAGES.filter((page) => page.sitemapHub === hub).map(
      docLastModified,
    ),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const vyzkumDates = hubDates("vyzkum");
  const blogDates = hubDates("blog");
  const publikaceDates = [...hubDates("publikace"), ...vyzkumDates];
  const mediaAddedDates: PlainDateIso[] = CURATED_MEDIA.flatMap((item) =>
    item.addedIsoDate !== undefined && item.addedIsoDate > SITE_LAUNCH_END_DATE
      ? [item.addedIsoDate]
      : [],
  );
  const latestNewsDate = getLatestNewsIsoDate();

  const allDates: readonly PlainDateIso[] = [
    ...ALL_DOCS.map(docLastModified),
    ...STATIC_SITE_PAGES.map(docLastModified),
    latestNewsDate,
  ];
  const siteLastModified = maxIsoDate(allDates);

  const resolvedLastModified = (
    url: SitePath,
    fallback: PlainDateIso,
  ): PlainDateIso => {
    if (url === "/") return siteLastModified;
    if (url === "/novinky") return maxIsoDate([fallback, latestNewsDate]);
    if (url === "/media") return maxIsoDate([fallback, ...mediaAddedDates]);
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
      lastModified: resolvedLastModified(page.url, docLastModified(page)),
      priority: page.sitemapPriority,
    })),
    ...ALL_DOCS.map((doc) => ({
      url: `${SITE_URL}${doc.url}`,
      lastModified: docLastModified(doc),
      priority: doc.sitemapPriority,
    })),
  ];
}
