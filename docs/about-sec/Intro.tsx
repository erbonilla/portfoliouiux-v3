"use client";

// src/components/sections/Intro.tsx
// One-line statement bridge between the curtain and the Hero. The brief's
// fill animation lives here: a single editorial line whose text fills
// left→right tied to a short scroll scrub (recipe §3.2). The line pins briefly
// so the fill reads. Under reduced motion the line is fully filled, no pin.

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import styles from "./Intro.module.css";

const LINE = "Design that holds up under fatigue, glare, and real stakes.";

export function Intro() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(lineRef.current, { "--fill": "100%" }); // fully revealed, no pin
        return;
      }

      gsap.to(lineRef.current, {
        "--fill": "100%",
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          end: "+=40%", // fill completes across ~40vh of scroll
          // No pin: pinning with pinSpacing:false bled this line down over the
          // following sections (Hero/About). The fill still scrubs as the line
          // passes through the viewport, and the seam no longer overlaps.
          scrub: 0.6,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Statement">
      <p ref={lineRef} className={styles.line}>
        {LINE}
      </p>
    </section>
  );
}

export default Intro;
