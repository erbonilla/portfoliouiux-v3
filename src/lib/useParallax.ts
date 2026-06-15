"use client";

import type { RefObject } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

export function useParallax(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion() || !scope.current) return;

      const root = scope.current;
      const layers = gsap.utils.toArray<HTMLElement>(
        "[data-parallax]",
        root,
      );

      layers.forEach((layer) => {
        const distance = Number(layer.dataset.parallax);

        if (!Number.isFinite(distance) || distance === 0) return;

        gsap.fromTo(
          layer,
          { y: -distance },
          {
            y: distance,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope },
  );
}
