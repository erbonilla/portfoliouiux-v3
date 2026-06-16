"use client";

// src/components/sections/Loader.tsx
// The 0–2s curtain. The one place a flourish is allowed before content:
// the four-point star mark scales in while a thin orange progress rule fills
// left→right; on complete the overlay does a rotate(-2deg) + scaleY wipe upward,
// revealing the Hero. onComplete unlocks scroll and fires the global motion
// drivers (parallax + scroll-tint) and preloads the About portraits.
//
// Reduced motion: no curtain animation — the overlay is removed immediately and
// scroll is never locked.

import { useRef } from "react";
import { gsap, useGSAP, EASE, DUR, prefersReducedMotion } from "@/lib/gsap";
import { initMotion } from "@/lib/motion";
import styles from "./Loader.module.css";

const PORTRAITS = ["/assets/me-grayscale.png", "/assets/me-orange.png"];

function preloadPortraits() {
  if (typeof window === "undefined") return;
  for (const src of PORTRAITS) {
    const img = new Image();
    img.src = src;
  }
}

export function Loader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const finish = () => {
        document.body.style.overflow = "";
        initMotion();
        preloadPortraits();
        // let the Hero start its entrance exactly when the curtain lifts
        (
          window as Window & { __vanguardLoaded?: boolean }
        ).__vanguardLoaded = true;
        window.dispatchEvent(new Event("vanguard:loaded"));
      };

      if (prefersReducedMotion()) {
        // No curtain; reveal instantly, never lock scroll.
        gsap.set(overlayRef.current, { autoAlpha: 0, display: "none" });
        finish();
        return;
      }

      // Lock scroll while the curtain plays.
      document.body.style.overflow = "hidden";

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlayRef.current, { display: "none" });
          finish();
        },
      });

      tl.from(markRef.current, {
        scale: 0.7,
        autoAlpha: 0,
        duration: DUR.layout,
        ease: EASE.expressive,
      })
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: "left",
            duration: 1,
            ease: "none",
          },
          "-=0.2",
        )
        .to(overlayRef.current, {
          scaleY: 0,
          rotate: -2,
          transformOrigin: "top",
          duration: DUR.slow,
          ease: EASE.emphasized,
        });
    },
    { scope: overlayRef },
  );

  return (
    <div ref={overlayRef} className={styles.overlay} role="presentation">
      <div className={styles.core}>
        {/* four-point star mark — icon/default => neutral/50 */}
        <span ref={markRef} className={styles.mark} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none">
            <path
              d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z"
              fill="currentColor"
            />
          </svg>
        </span>
        {/* thin orange progress rule — the one sanctioned orange here */}
        <span ref={ruleRef} className={styles.rule} aria-hidden="true" />
      </div>
    </div>
  );
}

export default Loader;
