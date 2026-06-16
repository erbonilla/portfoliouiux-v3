"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export const EASE_EXPRESSIVE = "expo.out";

export const EASE = {
  expressive: "expo.out",
  emphasized: "power4.out",
  standard: "power2.out",
  power4InOut: "power4.inOut", // matches --ease-power4-in-out
  linear: "none",
} as const;

export const DUR = {
  hover: 0.1,
  transition: 0.3,
  layout: 0.6,
  hero: 1,
  slow: 0.8,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
