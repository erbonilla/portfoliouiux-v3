// src/lib/gsap.ts
// Single registration point. Components import gsap/ScrollTrigger/SplitText/useGSAP
// from HERE, never from "gsap" directly — prevents StrictMode double-registration
// and keeps timing tokens in one place.

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

// Token-mapped easing (design system §14). GSAP string fallbacks for the
// source cubic-beziers: easing/expressive cubic-bezier(0.16,1,0.3,1) -> expo.out,
// easing/emphasized cubic-bezier(0.2,0,0,1) -> power4.out.
export const EASE = {
  expressive: "expo.out",
  emphasized: "power4.out",
  standard: "power2.out",
  linear: "none",
} as const;

// Token-mapped durations in SECONDS (design system §14, motion §21).
export const DUR = {
  hover: 0.1,
  transition: 0.3,
  layout: 0.6,
  slow: 0.8,
  hero: 1,
} as const;

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
