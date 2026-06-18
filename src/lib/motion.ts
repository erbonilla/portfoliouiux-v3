// src/lib/motion.ts
// Global motion drivers fired once, after the Loader curtain lifts
// (motion plan §1.2, §1.3). Kept out of components so the Loader is the single
// orchestration point. All no-ops under reduced motion.

import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

let started = false;

/** §1.2 parallax: any [data-speed] element drifts relative to scroll. */
export function initParallax() {
  if (prefersReducedMotion()) return;
  gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el: HTMLElement) => {
    const speed = parseFloat(el.dataset.speed || "1");
    gsap.to(el, {
      yPercent: () => (1 - speed) * 18, // background drifts down, foreground up
      ease: "none",
      scrollTrigger: {
        trigger: el.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6,
      },
    });
  });
}

/** §1.3 scroll-tint: one var on <html>, neutral ramp only — never orange. */
export function initScrollTint() {
  if (prefersReducedMotion()) return;
  gsap.to(document.documentElement, {
    "--scroll-tint": 1,
    ease: "none",
    scrollTrigger: { start: "top top", end: "bottom bottom", scrub: 1 },
  });
}

/** §3.1 section crossfade: a fixed neutral overlay dissolves chapter seams.
 *  Ramps opacity 0→0.4→0 across each <section>'s bottom edge, scrubbed. The
 *  overlay element (#seam-overlay) is rendered once in the page; if it's
 *  absent this is a no-op. */
export function initSectionCrossfade() {
  if (prefersReducedMotion()) return;
  const overlay = document.getElementById("seam-overlay");
  if (!overlay) return;
  gsap.utils
    .toArray<HTMLElement>("main > section")
    .forEach((section: HTMLElement) => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "bottom 60%",
            end: "bottom 20%",
            scrub: true,
          },
        })
        .to(overlay, { autoAlpha: 0.4, ease: "none" })
        .to(overlay, { autoAlpha: 0, ease: "none" });
    });
}

/** Fire all global drivers exactly once. Safe to call from Loader.onComplete. */
export function initMotion() {
  if (started) return;
  started = true;
  initParallax();
  initScrollTint();
  initSectionCrossfade();
  ScrollTrigger.refresh();
}
