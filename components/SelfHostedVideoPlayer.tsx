"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, type FC } from "react";
import type { VideoSource, VideoTrack } from "@/lib/videos";
import { colors, media } from "@/styles/tokens.stylex";

declare module "react" {
  interface VideoHTMLAttributes<T> {
    loading?: "eager" | "lazy" | undefined;
  }
}

const styles = stylex.create({
  video: {
    display: {
      default: "block",
      [media.print]: "none",
    },
    width: "100%",
    height: "round(nearest, 56.25cqi, 1rlh)",
    borderWidth: {
      default: "1px",
      ":fullscreen": 0,
    },
    borderStyle: "solid",
    borderColor: colors["--border-strong"],
    background: "#141312",
    objectFit: "contain",
    objectPosition: "center",
  },
});

export interface ResolvedVideoTrack extends VideoTrack {
  readonly src: string;
}

export interface ResolvedVideoSource extends VideoSource {
  readonly src: string;
}

export interface SelfHostedVideoPlayerProps {
  readonly sources: readonly ResolvedVideoSource[];
  readonly poster: string;
  readonly captionTrack: ResolvedVideoTrack;
  readonly extraTracks?: readonly ResolvedVideoTrack[];
  readonly autoShowCaptions: boolean;
  readonly preload: "none" | "metadata";
  readonly lazy: boolean;
  readonly ariaLabel: string;
}

export const SelfHostedVideoPlayer: FC<SelfHostedVideoPlayerProps> = ({
  sources,
  poster,
  captionTrack,
  extraTracks,
  autoShowCaptions,
  preload,
  lazy,
  ariaLabel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Safari/WebKit ignores `default` on <track> unless system captions are on and drops `showing`
  // set before play. Chromium and Firefox honor `<track default>` natively (even before hydration),
  // so restrict this fallback to WebKit to never override an earlier manual choice there.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !autoShowCaptions) return;
    const isWebKitVideo =
      "webkitEnterFullscreen" in video ||
      "webkitSupportsPresentationMode" in video;
    if (!isWebKitVideo) return;

    let userChangedTrack = false;
    const onTrackChange = () => {
      userChangedTrack = true;
    };

    const enableCaptions = () => {
      video.textTracks.removeEventListener("change", onTrackChange);
      if (userChangedTrack) return;
      const tracks = Array.from(video.textTracks);
      if (tracks.some((track) => track.mode === "showing")) return;
      const firstTrack = tracks[0];
      if (firstTrack) {
        firstTrack.mode = "showing";
      }
    };

    // If playback already started before hydration (e.g. WebKit with slow JS), apply immediately.
    if (!video.paused) {
      enableCaptions();
      return;
    }

    video.textTracks.addEventListener("change", onTrackChange);
    video.addEventListener("play", enableCaptions, { once: true });
    return () => {
      video.textTracks.removeEventListener("change", onTrackChange);
      video.removeEventListener("play", enableCaptions);
    };
  }, [autoShowCaptions]);

  // Safari would resume the video with sound when Back restores the page from memory.
  useEffect(() => {
    const onPageHide = () => {
      videoRef.current?.pause();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  // Only one video on a page should play at a time.
  const handlePlay = () => {
    const current = videoRef.current;
    if (!current) return;
    for (const other of document.querySelectorAll("video")) {
      if (other !== current && !other.paused) {
        other.pause();
      }
    }
  };

  return (
    <video
      ref={videoRef}
      controls
      playsInline
      crossOrigin="anonymous"
      preload={preload}
      poster={poster}
      loading={lazy ? "lazy" : undefined}
      aria-label={ariaLabel}
      onPlay={handlePlay}
      {...stylex.props(styles.video)}
    >
      {sources.map((source) => (
        <source key={source.src} src={source.src} type={source.type} />
      ))}
      <track
        kind="captions"
        src={captionTrack.src}
        srcLang={captionTrack.srcLang}
        label={captionTrack.label}
        default={captionTrack.isDefault}
      />
      {extraTracks?.map((track) => (
        <track
          key={track.src}
          kind="captions"
          src={track.src}
          srcLang={track.srcLang}
          label={track.label}
          default={track.isDefault}
        />
      ))}
    </video>
  );
};
