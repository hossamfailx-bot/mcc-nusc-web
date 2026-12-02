import type { MouseEvent } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Animating `filter` is costly on phones, so the blur-in is desktop only. */
const blur = typeof window !== "undefined" && !window.matchMedia("(max-width: 767px)").matches;

export const reveal = (delay = 0, y = 28) => ({
  initial: { opacity: 0, y, ...(blur && { filter: "blur(6px)" }) },
  whileInView: { opacity: 1, y: 0, ...(blur && { filter: "blur(0px)" }) },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.8, ease: EASE, delay },
});

/** Feeds the pointer position to the `.spotlight` radial highlight. */
export function trackPointer(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}
