"use client";

// Organic "ignition" reveal for the full-bleed About portrait.
// grayscale = rest scene; orange = revealed scene ("the brand igniting").
// A soft radial CSS mask on the orange layer trails the cursor via gsap.quickTo
// (the lag is the liquid feel) and is given an organic edge by an SVG turbulence
// displacement filter, toggled on only while a fine pointer reveals. No WebGL.
//
// Input modes:
//   fine pointer  -> cursor-trailing organic reveal across the whole band
//   touch/no-hover-> scroll-driven bloom as the band centres (no filter: keeps
//                    low-end GPUs cheap)
//   reduced motion-> no tracking; About sets a static centred bloom at 50% scroll
//
// Adapted from the dual-scene fluid X-ray reveal on mohamedshehata.net, polarity
// inverted: the cursor adds warmth (orange) instead of stripping to bone, so
// orange stays a signal contained inside this one band.

import type { RefObject } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const FILTER = "url(#aboutLiquid)";

export function useIgniteReveal(
  hostRef: RefObject<HTMLElement | null>,
  layerRef: RefObject<HTMLElement | null>,
) {
  useGSAP(
    () => {
      const host = hostRef.current;
      const layer = layerRef.current;
      if (!host || !layer) return;
      if (prefersReducedMotion()) return; // static reveal handled in About

      const fine =
        typeof window !== "undefined" &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      // ---- Touch / no-hover: organic bloom as the band centres (cheap path) --
      if (!fine) {
        gsap.set(layer, { "--mx": 50, "--my": 50 });
        const bloom = () => 0.5 * host.getBoundingClientRect().width;
        gsap.fromTo(
          layer,
          { "--rx": 0 },
          {
            "--rx": bloom(),
            ease: "none",
            scrollTrigger: {
              trigger: host,
              start: "top 75%",
              end: "center center",
              scrub: 0.8,
            },
          },
        );
        return;
      }

      // ---- Fine pointer: organic disc trails the cursor across the band ------
      const qx = gsap.quickTo(layer, "--mx", {
        duration: 0.5,
        ease: "expo.out",
      });
      const qy = gsap.quickTo(layer, "--my", {
        duration: 0.5,
        ease: "expo.out",
      });
      const baseR = () => 0.42 * host.getBoundingClientRect().width;

      const heal = () =>
        gsap.to(layer, {
          "--rx": 0,
          duration: 0.6, // slower cool-down than the ignite
          ease: "power2.out",
          onComplete: () => {
            gsap.set(layer, { willChange: "auto" });
            if (layer.parentElement)
              gsap.set(layer.parentElement, { filter: "none" });
          },
        });

      const onEnter = (e: PointerEvent) => {
        const b = host.getBoundingClientRect();
        gsap.set(layer, {
          "--mx": ((e.clientX - b.left) / b.width) * 100,
          "--my": ((e.clientY - b.top) / b.height) * 100,
          willChange: "mask, -webkit-mask",
        });
        // organic edge on (wrapper) — only while revealing
        if (layer.parentElement)
          gsap.set(layer.parentElement, { filter: FILTER });
        gsap.to(layer, { "--rx": baseR(), duration: 0.35, ease: "expo.out" });
      };

      const onMove = (e: PointerEvent) => {
        const b = host.getBoundingClientRect();
        qx(((e.clientX - b.left) / b.width) * 100);
        qy(((e.clientY - b.top) / b.height) * 100);
      };

      host.addEventListener("pointerenter", onEnter);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", heal);

      return () => {
        host.removeEventListener("pointerenter", onEnter);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", heal);
      };
    },
    { scope: hostRef },
  );
}
