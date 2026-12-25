import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProgressionPlot, Proposal } from "@/lib/progression";

const BEAD_PERIOD_MS = 7500;

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * The curve of a proposal that changes smoothly into another one, with a bead gliding
 * along it. `figureRef` and `beadRef` belong to the figure and to the bead.
 */
export const useProgressionCurve = (
  plot: ProgressionPlot,
  initial: Proposal,
  morphMs: number,
) => {
  const [proposal, setProposal] = useState<Proposal>(initial);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMorphing, setIsMorphing] = useState(false);

  const figureRef = useRef<HTMLElement | null>(null);
  const beadRef = useRef<SVGGElement | null>(null);
  const proposalRef = useRef(proposal);
  const rafRef = useRef<number | null>(null);

  const geometry = useMemo(() => plot.curve(proposal), [plot, proposal]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // The bead moves without React and stops off screen.
  useEffect(() => {
    if (reducedMotion) {
      if (beadRef.current) beadRef.current.style.opacity = "0";
      return;
    }
    let rafId: number | null = null;
    let inView = true;
    const startTs = performance.now();

    const tick = (now: number) => {
      if (!inView) {
        rafId = null;
        return;
      }
      const node = beadRef.current;
      if (node) {
        const t = ((now - startTs) % BEAD_PERIOD_MS) / BEAD_PERIOD_MS;
        const { x, y } = plot.pointAt(t, proposalRef.current);
        const fade = t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1;
        node.setAttribute(
          "transform",
          `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
        );
        node.style.opacity = fade.toFixed(3);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && inView) rafId = requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    let io: IntersectionObserver | null = null;
    if (
      typeof IntersectionObserver !== "undefined" &&
      figureRef.current !== null
    ) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) startLoop();
          else stopLoop();
        },
        { rootMargin: "80px" },
      );
      io.observe(figureRef.current);
    }

    startLoop();
    return () => {
      io?.disconnect();
      stopLoop();
    };
  }, [plot, reducedMotion]);

  const show = useCallback((next: Proposal) => {
    proposalRef.current = next;
    setProposal(next);
  }, []);

  const stop = useCallback(() => {
    if (rafRef.current === null) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setIsMorphing(false);
  }, []);

  const jumpTo = useCallback(
    (target: Proposal) => {
      stop();
      show(target);
    },
    [show, stop],
  );

  const morphTo = useCallback(
    (target: Proposal) => {
      stop();
      const start = proposalRef.current;
      if (
        reducedMotion ||
        (Math.abs(start.xYear - target.xYear) < 1 &&
          Math.abs(start.yRate - target.yRate) < 0.001)
      ) {
        show(target);
        return;
      }

      setIsMorphing(true);
      const t0 = performance.now();
      const step = (now: number) => {
        // The first frame may carry a time from before the click.
        const raw = Math.min(1, Math.max(0, now - t0) / morphMs);
        if (raw === 1) {
          rafRef.current = null;
          show(target);
          setIsMorphing(false);
          return;
        }
        const e = easeInOutCubic(raw);
        show({
          xYear: start.xYear + (target.xYear - start.xYear) * e,
          yRate: start.yRate + (target.yRate - start.yRate) * e,
        });
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [morphMs, reducedMotion, show, stop],
  );

  return {
    proposal,
    geometry,
    isMorphing,
    figureRef,
    beadRef,
    jumpTo,
    morphTo,
  };
};
