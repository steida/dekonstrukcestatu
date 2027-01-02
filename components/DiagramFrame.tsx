"use client";

import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithoutRef } from "react";
import { figure } from "@/styles/design";

// WebKit needs an explicit tab stop. Watch the artwork too, since its rem
// width can change without the frame resizing when the user enlarges text.
function observeOverflow(frame: HTMLDivElement) {
  const update = () => {
    const scrollable =
      getComputedStyle(frame).overflowX !== "hidden" &&
      frame.scrollWidth > frame.clientWidth + 1;
    if (scrollable) {
      frame.tabIndex = 0;
      frame.addEventListener("keydown", scrollDiagram);
    } else {
      frame.removeAttribute("tabindex");
      frame.removeEventListener("keydown", scrollDiagram);
    }
  };
  const observer = new ResizeObserver(update);
  observer.observe(frame);
  if (frame.firstElementChild) observer.observe(frame.firstElementChild);
  update();
  return () => {
    observer.disconnect();
    frame.removeEventListener("keydown", scrollDiagram);
  };
}

// A focusable overflow region does not consistently respond to arrows in WebKit.
function scrollDiagram(this: HTMLDivElement, event: KeyboardEvent) {
  if (
    event.target !== this ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const step = Math.round(this.clientWidth / 4);
  this.scrollBy({
    left: event.key === "ArrowLeft" ? -step : step,
    behavior: "instant",
  });
}

export type DiagramFrameProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
>;

export function DiagramFrame(props: DiagramFrameProps) {
  return (
    <div
      role="group"
      {...props}
      ref={observeOverflow}
      data-grid="figure__frame"
      {...stylex.props(figure.frame)}
    />
  );
}
