import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { Cz } from "./Cz";
import {
  AUTHOR_PERSON_LD,
  buildBreadcrumbList,
  JsonLd,
  ORGANIZATION_LD,
} from "./JsonLd";
import { PageHeader } from "./PageHeader";
import { SectionHead } from "./SectionHead";
import { SelfHostedVideo } from "./SelfHostedVideo";
import { SiteLink } from "./SiteLink";
import { SITE_URL, type StaticSitePageMeta } from "@/lib/documents";
import { videoAssetUrl, type VideoSpec } from "@/lib/videos";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { text } from "@/styles/text";
import { sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  paragraph: {
    maxWidth: sizes["--ds-measure"],
  },
  relatedItem: {
    paddingBlock: sizes["--v-1"],
  },
  relatedNote: {
    marginBlockStart: 0,
  },
});

export interface RelatedVideoLink {
  readonly eyebrow: string;
  readonly title: string;
  readonly href: string;
  readonly note: string;
}

export interface SelfHostedVideoPageProps {
  readonly page: StaticSitePageMeta;
  readonly video: VideoSpec;
  readonly eyebrow: string;
  readonly heading: string;
  readonly intro: ReactNode;
  readonly relatedHeading?: string;
  readonly related: readonly RelatedVideoLink[];
}

export const SelfHostedVideoPage: FC<SelfHostedVideoPageProps> = ({
  page,
  video,
  eyebrow,
  heading,
  intro,
  relatedHeading = "Kam pokračovat",
  related,
}) => {
  const primaryVideoUrl = videoAssetUrl(
    video.slug,
    video.sources[video.sources.length - 1].file,
  );
  const thumbnailUrl = videoAssetUrl(video.slug, video.ogImage);
  const creator = video.creatorName
    ? {
        "@type": "Organization",
        name: video.creatorName,
        ...(video.creatorUrl ? { url: video.creatorUrl } : {}),
      }
    : AUTHOR_PERSON_LD;

  return (
    <div {...stylex.props(layout.page)}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "VideoObject",
              name: page.seoTitle ?? page.title,
              description: page.description,
              url: `${SITE_URL}${page.url}`,
              contentUrl: primaryVideoUrl,
              thumbnailUrl,
              uploadDate: video.uploadDate,
              dateCreated: video.dateCreated,
              duration: video.durationIso,
              inLanguage: video.inLanguage,
              creator,
              publisher: ORGANIZATION_LD,
            },
            buildBreadcrumbList([
              { name: "Domů", path: "/" },
              { name: "Média", path: "/media" },
              { name: page.title, path: page.url },
            ]),
          ],
        }}
      />

      <PageHeader eyebrow={eyebrow} title={heading} lead={intro} />

      <section {...stylex.props(layout.narrow, layout.narrowLeft)}>
        <SelfHostedVideo video={video} variant="page" />
      </section>

      {related.length > 0 && (
        <section
          {...stylex.props(
            layout.narrow,
            layout.narrowLeft,
            layout.continuation,
          )}
        >
          <SectionHead title={relatedHeading} />

          <ul {...stylex.props(list.stream, list.streamNoTop)}>
            {related.map((item) => (
              <li
                key={item.href}
                {...stylex.props(list.streamItem, styles.relatedItem)}
              >
                <p
                  data-grid="eyebrow"
                  {...stylex.props(text.eyebrow, text.eyebrowMuted)}
                >
                  <Cz>{item.eyebrow}</Cz>
                </p>
                <h3 {...stylex.props(text.h3, text.headingAfterMeta)}>
                  <SiteLink href={item.href} style={link.title} icon="↗">
                    <Cz>{item.title}</Cz>
                  </SiteLink>
                </h3>
                <p
                  {...stylex.props(
                    text.body,
                    text.bodyMuted,
                    list.streamItemNote,
                    styles.paragraph,
                    styles.relatedNote,
                  )}
                >
                  <Cz>{item.note}</Cz>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
