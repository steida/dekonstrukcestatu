import * as stylex from "@stylexjs/stylex";
import Image from "next/image";
import type { FC } from "react";
import { Cz } from "./Cz";
import { ExternalLink } from "./ExternalLink";
import { SelfHostedVideoPlayer } from "./SelfHostedVideoPlayer";
import { videoAssetUrl, videoSubtitlePath, type VideoSpec } from "@/lib/videos";
import { figure } from "@/styles/figure";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { text } from "@/styles/text";
import { colors, media, sizes } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    containerType: "inline-size",
    marginInline: 0,
    marginBlockStart: sizes["--v-1"],
    marginBlockEnd: {
      default: sizes["--v-2"],
      [media.print]: { ":last-child": 0 },
    },
    scrollMarginTop: sizes["--v-1"],
    breakInside: { default: null, [media.print]: "avoid" },
  },
  rootPage: {
    marginBlockStart: 0,
    marginBlockEnd: sizes["--v-1"],
  },
  printPoster: {
    display: {
      default: "none",
      [media.print]: "block",
    },
    width: "100%",
    height: "auto",
    aspectRatio: "16 / 9",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    objectFit: "cover",
  },
  caption: {
    textAlign: "start",
  },
});

export interface SelfHostedVideoProps {
  readonly video: VideoSpec;
  /** `"article"` centruje video do úzkého sloupce a nenahraje data před klikem; `"page"` slouží pro samostatnou stránku videa. */
  readonly variant?: "article" | "page";
}

export const SelfHostedVideo: FC<SelfHostedVideoProps> = ({
  video,
  variant = "article",
}) => {
  const isPage = variant === "page";
  const sources = video.sources.map((source) => ({
    ...source,
    src: videoAssetUrl(video.slug, source.file),
  }));
  const poster = videoAssetUrl(video.slug, video.poster);
  const captionTrack = {
    ...video.captionTrack,
    src: videoSubtitlePath(video.slug, video.captionTrack.file),
  };
  const extraTracks = video.extraTracks?.map((track) => ({
    ...track,
    src: videoSubtitlePath(video.slug, track.file),
  }));

  return (
    <figure
      id={isPage ? undefined : video.anchorId}
      data-grid="figure"
      {...stylex.props(styles.root, isPage ? styles.rootPage : layout.narrow)}
    >
      <div data-grid="video-plate">
        <SelfHostedVideoPlayer
          sources={sources}
          poster={poster}
          captionTrack={captionTrack}
          extraTracks={extraTracks}
          autoShowCaptions={video.autoShowCaptions}
          preload={isPage ? "metadata" : "none"}
          lazy={!isPage}
          ariaLabel={video.title}
        />
        <Image
          src={poster}
          alt={video.posterAlt}
          width={1280}
          height={720}
          unoptimized
          crossOrigin="anonymous"
          loading="lazy"
          decoding="async"
          {...stylex.props(styles.printPoster)}
        />
      </div>
      <figcaption
        data-grid="figure__caption"
        {...stylex.props(text.bl, figure.caption, styles.caption)}
      >
        <Cz>
          {!isPage && `${video.durationLabel} · `}
          {video.creditText}
        </Cz>
        {video.permission && (
          <>
            {", "}
            <ExternalLink href={video.permission.href} style={link.base}>
              <Cz>{video.permission.label}</Cz>
            </ExternalLink>
          </>
        )}
        {video.subtitlesCredit && <Cz>{` · ${video.subtitlesCredit}`}</Cz>}
        {video.origin && (
          <>
            {" ("}
            <ExternalLink href={video.origin.href} style={link.base}>
              <Cz>{video.origin.label}</Cz>
            </ExternalLink>
            {")"}
          </>
        )}
        {"."}
      </figcaption>
    </figure>
  );
};
