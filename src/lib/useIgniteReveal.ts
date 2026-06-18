"use client";

// Organic "ignition" reveal for the full-bleed About portrait.
// A soft radial CSS mask on the orange layer trails the cursor via gsap.quickTo;
// an SVG turbulence filter is toggled on only while fine-pointer reveal is
// active, so idle and touch paths stay cheap.

import type { RefObject } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE, DUR } from "@/lib/gsap";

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
      if (prefersReducedMotion()) return;

      const fine =
        typeof window !== "undefined" &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      if (!fine) {
        gsap.set(layer, { "--mx": 50, "--my": 50 });
        const bloom = () => host.getBoundingClientRect().width * 0.5;

        gsap.fromTo(
          layer,
          { "--rx": 0 },
          {
            "--rx": bloom(),
            ease: EASE.linear,
            scrollTrigger: {
              trigger: host,
              start: "top 75%",
              end: "center center",
              scrub: DUR.slow,
            },
          },
        );
        return;
      }

      const qx = gsap.quickTo(layer, "--mx", {
        duration: 0.5,
        ease: EASE.expressive,
      });
      const qy = gsap.quickTo(layer, "--my", {
        duration: 0.5,
        ease: EASE.expressive,
      });
      const baseRadius = () => host.getBoundingClientRect().width * 0.42;
      let pointerActive = false;

      const clearFilter = () => {
        gsap.set(layer, { willChange: "auto" });
        if (layer.parentElement) {
          gsap.set(layer.parentElement, { filter: "none" });
        }
      };

      const heal = () => {
        pointerActive = false;
        gsap.to(layer, {
          "--rx": 0,
          duration: DUR.layout,
          ease: EASE.standard,
          onComplete: clearFilter,
        });
      };

      const onEnter = (event: PointerEvent) => {
        pointerActive = true;
        const bounds = host.getBoundingClientRect();
        gsap.set(layer, {
          "--mx": ((event.clientX - bounds.left) / bounds.width) * 100,
          "--my": ((event.clientY - bounds.top) / bounds.height) * 100,
          willChange: "mask, -webkit-mask",
        });

        if (layer.parentElement) {
          gsap.set(layer.parentElement, { filter: FILTER });
        }

        gsap.to(layer, {
          "--rx": baseRadius(),
          duration: DUR.transition,
          ease: EASE.expressive,
        });
      };

      const onMove = (event: PointerEvent) => {
        if (!pointerActive) {
          onEnter(event);
        }

        const bounds = host.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width) * 100;
        const y = ((event.clientY - bounds.top) / bounds.height) * 100;
        qx(x);
        qy(y);
      };

      host.addEventListener("pointerenter", onEnter);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", heal);

      return () => {
        qx.tween?.kill();
        qy.tween?.kill();
        gsap.killTweensOf(layer);
        clearFilter();
        host.removeEventListener("pointerenter", onEnter);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", heal);
      };
    },
    { scope: hostRef },
  );
}
