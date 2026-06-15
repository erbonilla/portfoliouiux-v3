"use client";

// src/components/sections/Hero.tsx
// The 0–5s identity hit and the ONLY <h1>. Type-led, no photography
// (build guide §6.1). "EDGAR BONILLA G." enters as masked char-split lines
// (yPercent 110→0, rotate 4→0, opacity), then the sub-row resume line fades up
// after the last char. The word-block gets a CSS pointer-tilt (±6°, mouse-only,
// off under reduced motion). Idle parallax via data-speed.
//
// A11y: the real <h1> carries aria-label of the full name; the visible,
// split-and-animated text is aria-hidden so screen readers hear the name once.

import { useRef } from "react";
import {
  gsap,
  SplitText,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import styles from "./Hero.module.css";

const NAME = "EDGAR BONILLA G.";
const SUBROW =
  "UI/UX DESIGNER · ACCESSIBLE HEALTH · WELLNESS · FITNESS · ENDURANCE · COSTA RICA · REMOTE-READY";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const wordBlockRef = useRef<HTMLSpanElement>(null);
  const subRowRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return; // text intact, no transform

      // Split the visible (aria-hidden) name into masked lines + chars.
      const split = new SplitText(wordBlockRef.current, {
        type: "lines,chars",
        linesClass: styles.line, // overflow:hidden per line -> clean rise edge
      });

      const tl = gsap.timeline();
      tl.from(split.chars, {
        yPercent: 110,
        rotate: 4,
        autoAlpha: 0,
        stagger: 0.02,
        duration: DUR.layout,
        ease: EASE.expressive,
      }).from(
        subRowRef.current,
        { y: 16, autoAlpha: 0, duration: 0.5, ease: EASE.expressive },
        "-=0.3", // sub-row begins just before the name finishes
      );

      // Idle parallax: foreground name leads, ambient backdrop trails.
      // (data-speed wiring handled by the global parallax driver, §1.2)

      return () => split.revert();
    },
    { scope: sectionRef },
  );

  /* ---- CSS pointer-tilt on the word-block: ±6°, mouse + motion only ----- */
  const onTiltMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${x * 12}deg`); // ±6°
    el.style.setProperty("--ry", `${-y * 12}deg`);
  };
  const onTiltLeave = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Introduction"
    >
      <span className={styles.ambient} data-speed="0.85" aria-hidden="true" />

      <div className={styles.inner} data-speed="1.2">
        <h1 ref={h1Ref} className={styles.h1} aria-label={NAME}>
          <span
            ref={wordBlockRef}
            className={styles.wordBlock}
            aria-hidden="true"
            onPointerMove={onTiltMove}
            onPointerLeave={onTiltLeave}
          >
            {NAME}
          </span>
        </h1>

        <p ref={subRowRef} className={styles.subRow}>
          {SUBROW}
        </p>
      </div>
    </section>
  );
}

export default Hero;
