"use client";

import * as stylex from "@stylexjs/stylex";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { replaceUrl } from "@/utils/history";
import { styles } from "./Cinema.styles";
import {
  chapters,
  FPS,
  lengthOf,
  POSTER_FRAME,
  programSeconds,
  type Scene,
  sceneAt,
  timecode,
} from "./programme";
import { button } from "@/styles/button";
import { hover, link } from "@/styles/link";
import { text } from "@/styles/text";

type View = "poster" | "film" | "end" | "paper";
const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

const bareButton = [button.reset, styles.bareButton];
const filmUnderline = [hover.underline, styles.underlineOffset];
const barButton = [
  bareButton,
  styles.barButton,
  filmUnderline,
  styles.pressable,
];

const SEEK_STEP = 5;
const SEEK_PAGE_STEP = 15;

function isAtEnd(video: HTMLVideoElement) {
  return (
    (video.duration > 0 && video.currentTime >= video.duration - 0.05) ||
    video.ended
  );
}

type IosVideoElement = HTMLVideoElement & {
  webkitDisplayingFullscreen?: boolean;
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
};

function leaveFullscreen(movie?: HTMLVideoElement | null): Promise<void> {
  const ios = movie as IosVideoElement | null | undefined;
  if (ios?.webkitDisplayingFullscreen && ios.webkitExitFullscreen) {
    try {
      ios.webkitExitFullscreen();
    } catch {
      // Ignore if Safari already closed native fullscreen.
    }
  }
  if (document.fullscreenElement?.matches("[data-player]")) {
    return document.exitFullscreen().catch(() => {});
  }
  return Promise.resolve();
}

async function toggleFullscreen(movie: HTMLVideoElement) {
  const screen = movie.parentElement;
  const ios = movie as IosVideoElement;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (ios.webkitDisplayingFullscreen && ios.webkitExitFullscreen)
      ios.webkitExitFullscreen();
    else if (screen?.requestFullscreen && document.fullscreenEnabled)
      await screen.requestFullscreen();
    else if (ios.webkitEnterFullscreen) ios.webkitEnterFullscreen();
    else movie.controls = true;
  } catch {
    movie.controls = true;
  }
}

function Controls({
  movieRef,
  scene,
  duration,
  startTime,
  captionError,
  onToggleCaptions,
  onSeek,
  onScrubStart,
  onScrubEnd,
  onFinish,
}: {
  movieRef: RefObject<HTMLVideoElement | null>;
  scene: (t: number) => Scene;
  duration: number;
  startTime: number;
  captionError: boolean;
  onToggleCaptions: () => void;
  onSeek: (t: number) => void;
  onScrubStart: () => void;
  onScrubEnd: () => void;
  onFinish: () => void;
}) {
  const [elapsed, setElapsed] = useState(startTime);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(false);
  const latestTimeRef = useRef(startTime);

  function seekTo(next: number) {
    const movie = movieRef.current;
    const clamped = Math.max(0, Math.min(duration, next));
    latestTimeRef.current = clamped;
    if (movie) {
      try {
        movie.currentTime = clamped;
      } catch {
        // iOS Safari may reject seeking before metadata loads; pendingSeekRef retries on loadedmetadata.
      }
    }
    setElapsed(clamped);
    onSeek(clamped);
  }

  useLayoutEffect(() => {
    const movie = movieRef.current;
    const screen = movie?.parentElement;
    if (!movie || !screen) return;
    const clock = () => {
      if (movie.readyState >= 1) {
        latestTimeRef.current = movie.currentTime;
        setElapsed(movie.currentTime);
      }
    };
    const onDirectSeek = (event: Event) => {
      const target = (event as CustomEvent<number>).detail;
      if (typeof target !== "number") return;
      latestTimeRef.current = target;
      setElapsed(target);
    };
    const playback = () => setPaused(movie.paused);
    const sound = () => setMuted(movie.muted);
    const tracks = () => setCaptions(movie.textTracks[0]?.mode === "showing");
    const toggle = () => {
      if (movie.controls) return;
      if (movie.paused) {
        void movie.play().catch((e: Error) => {
          if (e.name !== "AbortError") {
            movie.controls = true;
            playback();
          }
        });
      } else {
        movie.pause();
      }
    };
    const onVideoClick = () => {
      movie.focus({ preventScroll: true });
      toggle();
    };
    const seekBy = (delta: number) => {
      const base =
        movie.readyState >= 1 ? movie.currentTime : latestTimeRef.current;
      const clamped = Math.max(0, Math.min(duration, base + delta));
      latestTimeRef.current = clamped;
      try {
        movie.currentTime = clamped;
      } catch {
        // iOS Safari may reject seeking before metadata loads; pendingSeekRef retries on loadedmetadata.
      }
      setElapsed(clamped);
      onSeek(clamped);
    };
    const isSpaceToggleTarget = (target: HTMLElement | null) => {
      if (target?.isContentEditable) return false;
      const tag = target?.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return false;
      const isRange =
        tag === "INPUT" && (target as HTMLInputElement).type === "range";
      if (target?.closest("button, a") || (tag === "INPUT" && !isRange))
        return false;
      return true;
    };
    const onSpaceSuppress = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== " ") return;
      if (!isSpaceToggleTarget(event.target as HTMLElement | null)) return;
      event.preventDefault();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      const tag = target?.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return;
      const isRange =
        tag === "INPUT" && (target as HTMLInputElement).type === "range";
      if (tag === "INPUT" && !isRange) return;

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        if (isRange) return;
        event.preventDefault();
        seekBy(event.key === "ArrowRight" ? SEEK_STEP : -SEEK_STEP);
        return;
      }

      if (event.key === " ") {
        if (!isSpaceToggleTarget(target)) return;
        event.preventDefault();
        toggle();
        return;
      }

      if (event.shiftKey) return;
      const lower = event.key.toLowerCase();
      if (lower === "k") {
        event.preventDefault();
        toggle();
      } else if (lower === "m") {
        event.preventDefault();
        movie.muted = !movie.muted;
      } else if (lower === "c") {
        event.preventDefault();
        onToggleCaptions();
      } else if (lower === "f") {
        event.preventDefault();
        void toggleFullscreen(movie);
      }
    };
    sound();
    playback();
    tracks();
    movie.addEventListener("timeupdate", clock);
    movie.addEventListener("seeking", clock);
    movie.addEventListener("seeked", clock);
    movie.addEventListener("ds:seek", onDirectSeek);
    movie.addEventListener("play", playback);
    movie.addEventListener("pause", playback);
    movie.addEventListener("volumechange", sound);
    movie.addEventListener("click", onVideoClick);
    movie.textTracks.addEventListener("change", tracks);
    movie.textTracks.addEventListener("addtrack", tracks);
    screen.addEventListener("keydown", onKeyDown);
    screen.addEventListener("keypress", onSpaceSuppress);
    screen.addEventListener("keyup", onSpaceSuppress);
    window.addEventListener("pointerup", onScrubEnd);
    window.addEventListener("pointercancel", onScrubEnd);
    return () => {
      movie.removeEventListener("timeupdate", clock);
      movie.removeEventListener("seeking", clock);
      movie.removeEventListener("seeked", clock);
      movie.removeEventListener("ds:seek", onDirectSeek);
      movie.removeEventListener("play", playback);
      movie.removeEventListener("pause", playback);
      movie.removeEventListener("volumechange", sound);
      movie.removeEventListener("click", onVideoClick);
      movie.textTracks.removeEventListener("change", tracks);
      movie.textTracks.removeEventListener("addtrack", tracks);
      screen.removeEventListener("keydown", onKeyDown);
      screen.removeEventListener("keypress", onSpaceSuppress);
      screen.removeEventListener("keyup", onSpaceSuppress);
      window.removeEventListener("pointerup", onScrubEnd);
      window.removeEventListener("pointercancel", onScrubEnd);
    };
  }, [movieRef, duration, onSeek, onScrubEnd, onToggleCaptions]);

  const current = scene(elapsed);

  function keepFocusInPlayer() {
    const screen = movieRef.current?.parentElement;
    if (screen && !screen.contains(document.activeElement)) {
      screen.focus({ preventScroll: true });
    }
  }

  return (
    <>
      <div
        role="group"
        aria-label="Ovládání projekce"
        {...stylex.props(styles.controls)}
      >
        <button
          type="button"
          data-primary
          aria-label={paused ? "Pokračovat" : "Pozastavit"}
          {...stylex.props(bareButton, styles.control, styles.pressable)}
          onClick={() => {
            const movie = movieRef.current;
            if (!movie) return;
            if (movie.paused) {
              void movie.play().catch((e: Error) => {
                if (e.name !== "AbortError") movie.controls = true;
              });
            } else {
              movie.pause();
            }
            keepFocusInPlayer();
          }}
        >
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            {...stylex.props(styles.controlIcon)}
          >
            <path
              d={paused ? "M4 2L18 10L4 18Z" : "M4 3H8V17H4ZM12 3H16V17H12Z"}
            />
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={elapsed}
          aria-label="Čas ve filmu"
          aria-valuetext={timecode(elapsed) + " z " + timecode(duration)}
          {...stylex.props(
            styles.seek,
            styles.seekProgress((elapsed / duration) * 100 + "%"),
            styles.goldFocus,
          )}
          onPointerDown={onScrubStart}
          onPointerUp={onScrubEnd}
          onPointerCancel={onScrubEnd}
          onChange={(event) => {
            seekTo(event.currentTarget.valueAsNumber);
          }}
          onKeyDown={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              seekTo(elapsed - SEEK_STEP);
            } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              seekTo(elapsed + SEEK_STEP);
            } else if (event.key === "PageDown") {
              event.preventDefault();
              seekTo(elapsed - SEEK_PAGE_STEP);
            } else if (event.key === "PageUp") {
              event.preventDefault();
              seekTo(elapsed + SEEK_PAGE_STEP);
            } else if (event.key === "Home") {
              event.preventDefault();
              seekTo(0);
            } else if (event.key === "End") {
              event.preventDefault();
              seekTo(duration);
            }
          }}
        />
        <output aria-live="off" {...stylex.props(styles.clock)}>
          {timecode(elapsed)} / {timecode(duration)}
        </output>
        <button
          type="button"
          aria-label="České titulky"
          aria-pressed={captions && !captionError}
          {...stylex.props(
            bareButton,
            styles.control,
            captions && !captionError && styles.controlPressed,
            styles.pressable,
          )}
          onClick={() => {
            onToggleCaptions();
            keepFocusInPlayer();
          }}
        >
          CC
        </button>
        <button
          type="button"
          aria-label={muted ? "Zapnout zvuk" : "Vypnout zvuk"}
          {...stylex.props(bareButton, styles.control, styles.pressable)}
          onClick={() => {
            const movie = movieRef.current;
            if (movie) movie.muted = !movie.muted;
            keepFocusInPlayer();
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            aria-hidden="true"
            {...stylex.props(styles.controlIcon)}
          >
            <path d="M3 9H7L12 5V19L7 15H3Z" />
            <path
              d={
                muted
                  ? "M16 9L22 15M16 15L22 9"
                  : "M15 8Q19 12 15 16M18 5Q25 12 18 19"
              }
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Přepnout celou obrazovku"
          {...stylex.props(bareButton, styles.control, styles.pressable)}
          onClick={() => {
            const movie = movieRef.current;
            if (movie) void toggleFullscreen(movie);
            keepFocusInPlayer();
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
            {...stylex.props(styles.controlIcon)}
          >
            <path d="M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15" />
          </svg>
        </button>
      </div>
      <div {...stylex.props(styles.bar, styles.barFilm)}>
        <button type="button" onClick={onFinish} {...stylex.props(barButton)}>
          ← Na plakát
        </button>
        <div {...stylex.props(styles.now)}>
          <span aria-live="polite" {...stylex.props(styles.nowTitle)}>
            {current.title}
          </span>
          <span aria-hidden="true" {...stylex.props(styles.nowSeparator)}>
            ·
          </span>
          <a
            href={current.article.href}
            {...stylex.props(
              styles.article,
              filmUnderline,
              styles.pressable,
              styles.goldFocus,
            )}
            onClick={(event) => {
              if (
                !event.metaKey &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.shiftKey
              ) {
                void leaveFullscreen(movieRef.current);
              }
            }}
          >
            <span {...stylex.props(styles.articleTitle)}>
              {current.article.title}
              <span aria-hidden="true">{"\u00a0→"}</span>
            </span>
          </a>
        </div>
      </div>
    </>
  );
}

export function Cinema({
  children,
  className,
  assetsBaseUrl,
}: {
  children: ReactNode;
  className?: string;
  assetsBaseUrl: string;
}) {
  const [view, setView] = useState<View>("poster");
  const [selected, setSelected] = useState<Scene>();
  const [playing, setPlaying] = useState<Scene>();
  const [startTime, setStartTime] = useState(POSTER_FRAME / FPS);
  const [showCover, setShowCover] = useState(false);
  const [focusSeq, setFocusSeq] = useState(0);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);
  const [trackKey, setTrackKey] = useState(0);
  const [captionError, setCaptionError] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const programRef = useRef<HTMLVideoElement>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastKnownTimeRef = useRef(POSTER_FRAME / FPS);
  const wantCaptionsRef = useRef(false);
  const scrubbingRef = useRef(false);
  const exitFullscreenPromiseRef = useRef<Promise<void>>(Promise.resolve());

  const changeView = useCallback(
    (next: View, options?: { focus?: boolean }) => {
      if (next !== "film") {
        pendingSeekRef.current = null;
        scrubbingRef.current = false;
        setShowCover(false);
        exitFullscreenPromiseRef.current = leaveFullscreen(programRef.current);
        programRef.current?.pause();
      }
      if (options?.focus ?? true) setFocusSeq((n) => n + 1);
      setView(next);
    },
    [],
  );

  const finish = useCallback(
    (fromEnded = false) => {
      const active = document.activeElement;
      const focusInsidePlayer =
        !fromEnded ||
        active === null ||
        active === document.body ||
        Boolean(active.closest("[data-player], [data-player-skip]"));
      changeView("end", { focus: focusInsidePlayer });
    },
    [changeView],
  );

  const handleSeek = useCallback((t: number) => {
    lastKnownTimeRef.current = t;
    const movie = programRef.current;
    if (movie && movie.readyState < 1) {
      pendingSeekRef.current = t;
    } else {
      pendingSeekRef.current = null;
    }
    setPlaying(sceneAt(t));
  }, []);

  const handleScrubStart = useCallback(() => {
    scrubbingRef.current = true;
  }, []);

  const handleScrubEnd = useCallback(() => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    const video = programRef.current;
    if (video && isAtEnd(video)) {
      finish(false);
    }
  }, [finish]);

  const trackRef = useCallback((el: HTMLTrackElement | null) => {
    if (!el) return;
    const onLoad = () => {
      setCaptionError(false);
      if (wantCaptionsRef.current) el.track.mode = "showing";
    };
    const onError = () => {
      wantCaptionsRef.current = false;
      el.track.mode = "disabled";
      setCaptionError(true);
    };
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    if (wantCaptionsRef.current) el.track.mode = "showing";
    return () => {
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
    };
  }, []);

  const toggleCaptions = useCallback(() => {
    const movie = programRef.current;
    if (!movie) return;
    const track = movie.textTracks[0];
    const showing = track?.mode === "showing";
    if (showing && !captionError) {
      wantCaptionsRef.current = false;
      if (track) track.mode = "disabled";
      return;
    }
    wantCaptionsRef.current = true;
    if (captionError) {
      setCaptionError(false);
      setTrackKey((n) => n + 1);
      return;
    }
    if (track) track.mode = "showing";
  }, [captionError]);

  useLayoutEffect(() => {
    const movie = programRef.current;
    if (!movie || view !== "film" || !showCover || error) return;
    let raf = 0;
    const reveal = () => {
      if (!movie.seeking && movie.readyState >= 2) setShowCover(false);
    };
    const afterPaint = () => {
      if (movie.seeking || movie.readyState < 2) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(reveal);
      });
    };
    movie.addEventListener("seeked", afterPaint);
    movie.addEventListener("loadeddata", afterPaint);
    movie.addEventListener("playing", afterPaint);
    afterPaint();
    return () => {
      cancelAnimationFrame(raf);
      movie.removeEventListener("seeked", afterPaint);
      movie.removeEventListener("loadeddata", afterPaint);
      movie.removeEventListener("playing", afterPaint);
    };
  }, [view, showCover, error]);

  // Move focus after React commits the new view and any fullscreen transition settles.
  useEffect(() => {
    if (focusSeq === 0) return;
    let cancelled = false;
    const focusTarget = () => {
      if (cancelled) return;
      const area = stage.current;
      if (!area) return;
      if (area.getBoundingClientRect().top < 0)
        area.scrollIntoView({ block: "start" });
      const target = area.querySelector<HTMLElement>("[data-primary]");
      if (!target) return;
      target.focus({ preventScroll: true });
      const rect = target.getBoundingClientRect();
      if (rect.bottom > window.innerHeight || rect.top < 0) {
        target.scrollIntoView({ block: "nearest" });
      }
    };
    void (async () => {
      await exitFullscreenPromiseRef.current;
      if (cancelled) return;
      requestAnimationFrame(() => requestAnimationFrame(focusTarget));
    })();
    return () => {
      cancelled = true;
    };
  }, [focusSeq]);

  // Direct links cue the requested scene. Only a deliberate play action starts sound.
  useEffect(() => {
    const onHash = () => {
      const match = chapters.find(
        (s) => s.id === window.location.hash.slice(1),
      );
      if (!match && window.location.hash) return;
      pendingSeekRef.current = null;
      scrubbingRef.current = false;
      setShowCover(false);
      exitFullscreenPromiseRef.current = leaveFullscreen(programRef.current);
      programRef.current?.pause();
      setSelected(match);
      setView("poster");
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Safari would resume the film with sound when Back brings the page from memory.
  useEffect(() => {
    const onPageHide = () => programRef.current?.pause();
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  function storeScene(scene?: Scene) {
    setSelected(scene);
    const url = new URL(window.location.href);
    url.hash = scene?.id ?? "";
    replaceUrl(url);
  }

  function poster() {
    storeScene();
    changeView("poster");
    // Prepare the poster frame while the poster is visible, if already buffered.
    const movie = programRef.current;
    const target = POSTER_FRAME / FPS;
    if (movie && !movie.error && movie.readyState >= 1) {
      for (let i = 0; i < movie.buffered.length; i++) {
        if (
          movie.buffered.start(i) <= target &&
          target < movie.buffered.end(i)
        ) {
          movie.currentTime = target;
          break;
        }
      }
    }
  }

  function play(scene?: Scene, resumeAt?: number) {
    const movie = programRef.current;
    if (!movie) return;
    const target = resumeAt ?? (scene?.frame ?? POSTER_FRAME) / FPS;
    lastKnownTimeRef.current = target;
    setError(false);
    setShowCover(view !== "film");
    movie.controls = false;
    storeScene(scene);
    setPlaying(scene ?? chapters[0]);
    setStartTime(target);
    movie.dispatchEvent(new CustomEvent("ds:seek", { detail: target }));
    changeView("film");
    if (movie.error) movie.load();
    if (movie.readyState >= 1) {
      pendingSeekRef.current = null;
      movie.currentTime = target;
    } else {
      pendingSeekRef.current = target;
      try {
        movie.currentTime = target;
      } catch {
        // iOS Safari may reject seeking before metadata loads; onLoadedMetadata retries.
      }
    }
    void movie.play().catch((e: Error) => {
      if (e.name !== "AbortError") setError(true);
    });
  }

  return (
    <div
      className={`${stylex.props(styles.root).className} ${className ?? ""}`}
    >
      <article {...stylex.props(styles.hall)}>
        <div ref={stage} {...stylex.props(styles.stage)}>
          {chapters.map((item) => (
            <span key={item.id} id={item.id} {...stylex.props(styles.cue)} />
          ))}
          <div
            hidden={view !== "poster"}
            {...stylex.props(styles.poster, view !== "poster" && styles.hidden)}
          >
            <Image
              unoptimized
              loading="eager"
              decoding="sync"
              width={1600}
              height={800}
              src={assetsBaseUrl + "/cover.webp"}
              alt="Diana drží v náručí kocoura s bílými brýlemi."
              {...stylex.props(styles.photo)}
            />
            <div {...stylex.props(styles.credit)}>
              <div {...stylex.props(styles.studio)}>Dekonstrukce státu</div>
              <div {...stylex.props(styles.presents)}>uvádí</div>
              <h1 {...stylex.props(styles.title)}>
                Daně <i {...stylex.props(styles.titleSub)}>na dvě pohlednice</i>
              </h1>
              <button
                type="button"
                data-primary={view === "poster" ? true : undefined}
                onClick={() => play(selected)}
                {...stylex.props(
                  bareButton,
                  styles.play,
                  styles.pressable,
                  stylex.defaultMarker(),
                )}
              >
                <span {...stylex.props(styles.playCircle)}>
                  <svg
                    viewBox="0 0 18 22"
                    fill="currentColor"
                    aria-hidden="true"
                    {...stylex.props(styles.playIcon)}
                  >
                    <path d="M1 1L17 11L1 21Z" />
                  </svg>
                </span>
                <span>
                  <span {...stylex.props(text.srOnly)}>
                    {muted ? "Přehrát ztlumeně. " : "Přehrát se zvukem. "}
                  </span>
                  {selected?.title ?? "Sundat brýle"}
                </span>
                <time {...stylex.props(styles.time, styles.playTime)}>
                  {selected
                    ? "od " + timecode(selected.frame / FPS)
                    : timecode(programSeconds)}
                </time>
              </button>
            </div>
            <a
              href="/media"
              {...stylex.props(
                styles.exit,
                filmUnderline,
                styles.pressable,
                styles.goldFocus,
              )}
            >
              <svg
                viewBox="0 0 24 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
                {...stylex.props(styles.exitIcon)}
              >
                <path d="M23 8H1.5M9 .8L1.5 8 9 15.2" />
              </svg>
              Média
            </a>
          </div>

          <div
            data-player
            tabIndex={-1}
            hidden={view !== "film"}
            {...stylex.props(
              styles.film,
              view !== "film" && styles.hidden,
              stylex.defaultMarker(),
            )}
          >
            <video
              ref={programRef}
              tabIndex={0}
              playsInline
              preload="none"
              width={1600}
              height={800}
              crossOrigin="anonymous"
              aria-label="Daně na dvě pohlednice"
              src={assetsBaseUrl + "/program.mp4"}
              {...stylex.props(styles.video)}
              onLoadedMetadata={(e) => {
                const pending = pendingSeekRef.current;
                if (pending === null) return;
                pendingSeekRef.current = null;
                if (Math.abs(e.currentTarget.currentTime - pending) > 0.05) {
                  e.currentTarget.currentTime = pending;
                }
              }}
              onTimeUpdate={(e) => {
                if (view === "film" && pendingSeekRef.current === null) {
                  lastKnownTimeRef.current = e.currentTarget.currentTime;
                  setPlaying(sceneAt(e.currentTarget.currentTime));
                }
              }}
              onSeeked={(e) => {
                if (view !== "film") return;
                const video = e.currentTarget;
                lastKnownTimeRef.current = video.currentTime;
                if (!scrubbingRef.current && isAtEnd(video)) {
                  finish(false);
                  return;
                }
                setPlaying(sceneAt(video.currentTime));
              }}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              onEnded={() => {
                if (!scrubbingRef.current) finish(true);
              }}
              onError={() => setError(true)}
            >
              <track
                key={trackKey}
                ref={trackRef}
                kind="captions"
                src={assetsBaseUrl + "/program.vtt"}
                srcLang="cs"
                label="Česky"
              />
            </video>
            {view === "film" && showCover && !error && (
              <Image
                unoptimized
                loading="eager"
                width={1600}
                height={800}
                src={assetsBaseUrl + "/cover.webp"}
                alt=""
                {...stylex.props(styles.filmCover)}
              />
            )}
            {view === "film" && (
              <Controls
                movieRef={programRef}
                duration={programSeconds}
                startTime={startTime}
                scene={sceneAt}
                captionError={captionError}
                onToggleCaptions={toggleCaptions}
                onSeek={handleSeek}
                onScrubStart={handleScrubStart}
                onScrubEnd={handleScrubEnd}
                onFinish={poster}
              />
            )}
            {captionError && (
              <p role="status" {...stylex.props(styles.captionError)}>
                Titulky se nepodařilo načíst. Zkuste CC znovu.
              </p>
            )}
            {error && (
              <p role="alert" {...stylex.props(styles.error)}>
                Video se nepodařilo spustit.{" "}
                <button
                  type="button"
                  onClick={() =>
                    play(
                      sceneAt(lastKnownTimeRef.current),
                      lastKnownTimeRef.current,
                    )
                  }
                  {...stylex.props(bareButton, styles.retry)}
                >
                  Zkusit znovu
                </button>
              </p>
            )}
          </div>

          {view === "end" && (
            <section
              tabIndex={-1}
              data-primary
              aria-label="Dvě filmové pohlednice"
              {...stylex.props(styles.end)}
            >
              <h2 {...stylex.props(styles.endTitle)}>
                Ze zbytku stejná sazba.
              </h2>
              <div {...stylex.props(styles.cards)}>
                <Image
                  unoptimized
                  width={1120}
                  height={560}
                  alt="Člověk. Z roční mzdy odečti nezdanitelné minimum."
                  src={assetsBaseUrl + "/clovek.webp"}
                  {...stylex.props(styles.card)}
                />
                <Image
                  unoptimized
                  width={1120}
                  height={560}
                  alt="Podnikání. Od tržeb odečti nákupy pro firmu, investice a vyplacené mzdy."
                  src={assetsBaseUrl + "/podnikani.webp"}
                  {...stylex.props(styles.card)}
                />
              </div>
              <p {...stylex.props(styles.endText)}>Kolik? To si odhlasujte.</p>
              <button
                type="button"
                onClick={() => changeView("paper")}
                {...stylex.props(bareButton, styles.lightsOn, styles.pressable)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                  {...stylex.props(styles.lightsOnIcon)}
                >
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4" />
                </svg>
                Rozsvítit
              </button>
            </section>
          )}
          {view === "paper" && (
            <section
              tabIndex={-1}
              data-primary
              aria-label="Daňový model"
              {...stylex.props(styles.paper)}
            >
              {children}
              <div {...stylex.props(styles.paperActions)}>
                <button
                  type="button"
                  onClick={() => changeView("end")}
                  {...stylex.props(styles.paperButton, link.base)}
                >
                  Zhasnout
                </button>
                <a
                  href="/danova-reforma#reseni-na-dve-pohlednice"
                  {...stylex.props(link.base)}
                >
                  Návrh reformy →
                </a>
                <a
                  href="/danova-reforma/implementace#kalkulacka"
                  {...stylex.props(link.base)}
                >
                  Kalkulačka →
                </a>
              </div>
            </section>
          )}
        </div>

        {(view === "end" || view === "paper") && (
          <div {...stylex.props(styles.bar)}>
            <button type="button" onClick={poster} {...stylex.props(barButton)}>
              ← Na plakát
            </button>
            <button
              type="button"
              onClick={() => play()}
              {...stylex.props(barButton)}
            >
              Přehrát znovu ↻
            </button>
          </div>
        )}

        <div {...stylex.props(styles.programme)}>
          <nav
            aria-label="Přehrát od vybrané scény"
            {...stylex.props(
              styles.scenes,
              view === "film" && styles.scenesDuringFilm,
            )}
          >
            {chapters.map((item, index) => {
              const isCurrent = view === "film" && playing === item;
              return (
                <a
                  key={item.id}
                  href={"#" + item.id}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
                      return;
                    e.preventDefault();
                    play(item);
                  }}
                  {...stylex.props(
                    styles.scene,
                    isCurrent && styles.sceneCurrent,
                    styles.pressable,
                    styles.goldFocus,
                    stylex.defaultMarker(),
                  )}
                >
                  <span
                    {...stylex.props(
                      styles.still,
                      isCurrent && styles.stillCurrent,
                    )}
                  >
                    <Image
                      unoptimized
                      src={assetsBaseUrl + "/nahledy/" + item.id + ".webp"}
                      alt=""
                      width={600}
                      height={300}
                      {...stylex.props(
                        styles.stillImage,
                        styles.stillFocus(item.focus + "%"),
                      )}
                    />
                  </span>
                  <span
                    {...stylex.props(
                      styles.caption,
                      hover.underlineInLink,
                      styles.underlineOffset,
                      isCurrent && styles.captionCurrent,
                    )}
                  >
                    <em aria-hidden="true" {...stylex.props(styles.numeral)}>
                      {numerals[index]}.
                    </em>
                    <span {...stylex.props(styles.sceneTitle)}>
                      <span {...stylex.props(text.srOnly)}>
                        Přehrát od scény{" "}
                      </span>
                      {item.title}
                    </span>
                    <time {...stylex.props(styles.time, styles.sceneLength)}>
                      {timecode(lengthOf(item))}
                    </time>
                  </span>
                </a>
              );
            })}
          </nav>
          <div {...stylex.props(styles.note)}>
            <span {...stylex.props(styles.noteText)}>
              Satirický sestřih ze záběrů a&nbsp;hudby filmu{" "}
              <i>Až přijde kocour</i> (1963)
            </span>
            {view === "film" || view === "poster" ? (
              <button
                type="button"
                data-player-skip
                onClick={() => finish(false)}
                {...stylex.props(
                  bareButton,
                  styles.noteAction,
                  filmUnderline,
                  styles.pressable,
                )}
              >
                Dvě pohlednice →
              </button>
            ) : (
              <a
                href="/media"
                {...stylex.props(
                  styles.noteAction,
                  filmUnderline,
                  styles.pressable,
                  styles.goldFocus,
                )}
              >
                Média →
              </a>
            )}
          </div>
        </div>
        <noscript>
          <p>Pro přehrávání zapněte JavaScript.</p>
        </noscript>
      </article>
    </div>
  );
}
