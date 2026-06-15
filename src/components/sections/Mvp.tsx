"use client";

// src/components/sections/Mvp.tsx
// Method / positioning beat between the story (About) and the work (Projects).
// Treatment: editorial parallax with rule-draw. Hairline rules draw left→right
// (scaleX 0→1); supporting columns fade/slide up, staggered, just after.
// The drawing rules are the connective cinematic tissue into the gallery
// (build guide §6.3). Neutral only — no orange wash.
//
// Copy is resume-verified working method (build guide §2): end-to-end ownership,
// documented decisions, designing for real constraints.

import { useRef } from "react";
import { gsap, useGSAP, EASE, DUR, prefersReducedMotion } from "@/lib/gsap";
import styles from "./Mvp.module.css";

interface Column {
  k: string;
  title: string;
  body: string;
}

const COLUMNS: Column[] = [
  {
    k: "own",
    title: "End-to-end ownership",
    body: "Research synthesis, IA, design systems, and WCAG 2.2 AA hi-fi UI — one person carrying a project from question to shipped interface.",
  },
  {
    k: "constraints",
    title: "Designed for real constraints",
    body: "Post-care states, low digital confidence, fatigue, glare. Two decades of frontline support and endurance coaching set the bar for what 'usable' means.",
  },
  {
    k: "documented",
    title: "Decisions, documented",
    body: "Gen-AI-assisted and roughly 30% faster, with every decision reasoned and owned — not generated and accepted.",
  },
];

export function Mvp() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Rules draw left→right.
      gsap.fromTo(
        `.${styles.rule}`,
        { scaleX: 0, transformOrigin: "left" },
        {
          scaleX: 1,
          duration: DUR.slow,
          ease: EASE.emphasized,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        },
      );

      // Columns fade/slide up, staggered, beginning just after the rules.
      if (gridRef.current) {
        gsap.from(gridRef.current.children, {
          y: 24,
          autoAlpha: 0,
          duration: DUR.layout,
          ease: EASE.expressive,
          stagger: 0.08,
          delay: 0.15,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        });
      }
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="mvp-title"
    >
      <span className={styles.ambient} data-speed="0.85" aria-hidden="true" />

      <div className={styles.inner}>
        <span className={styles.rule} aria-hidden="true" />

        <h2 id="mvp-title" className={styles.heading} data-speed="1.15">
          How the work gets made
        </h2>

        <div ref={gridRef} className={styles.grid}>
          {COLUMNS.map((col) => (
            <article key={col.k} className={styles.col}>
              <h3 className={styles.colTitle}>{col.title}</h3>
              <p className={styles.colBody}>{col.body}</p>
            </article>
          ))}
        </div>

        <span className={styles.rule} aria-hidden="true" />
      </div>
    </section>
  );
}

export default Mvp;
