"use client";

// src/components/sections/Contact.tsx
// The close. Big statement (char-split entrance) + the primary action, then
// ONE orange CTA breath — the single sanctioned expressive-orange moment
// (yoyo, repeat 1: one breath, then rests; a loop would break "signal not
// decoration"). Phone stays off the page (build guide §6.4); it lives on the
// resume PDFs.

import { useRef } from "react";
import {
  gsap,
  SplitText,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import styles from "./Contact.module.css";

const STATEMENT = "LET'S BUILD SOMETHING HEALTHY.";

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLHeadingElement>(null);
  const wordBlockRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const split = new SplitText(wordBlockRef.current, {
        type: "lines,chars",
        linesClass: styles.line,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      tl.from(split.chars, {
        yPercent: 110,
        autoAlpha: 0,
        stagger: 0.02,
        duration: DUR.layout,
        ease: EASE.expressive,
      })
        // the one orange breath: scale up and settle, once
        .to(
          dotRef.current,
          {
            scale: 1.25,
            duration: DUR.layout,
            ease: EASE.standard,
            yoyo: true,
            repeat: 1,
          },
          "-=0.1",
        );

      return () => split.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      className={styles.section}
      aria-labelledby="contact-title"
    >
      <h2
        id="contact-title"
        className={styles.statement}
        aria-label={STATEMENT}
      >
        <span
          ref={wordBlockRef}
          className={styles.wordBlock}
          aria-hidden="true"
        >
          {STATEMENT}
        </span>
      </h2>

      <div className={styles.actions}>
        <a className={styles.primary} href="mailto:erbonilla@outlook.com">
          <span ref={dotRef} className={styles.dot} aria-hidden="true" />
          <span className={styles.primaryLabel}>Email me</span>
        </a>

        <nav className={styles.secondary} aria-label="More ways to connect">
          <a
            className={styles.link}
            href="https://linkedin.com/in/edgarbonillag"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a
            className={styles.link}
            href="/assets/edgar-bonilla-resume.pdf"
            download
          >
            Resume — EN
          </a>
          <a
            className={styles.link}
            href="/assets/edgar-bonilla-resume-es.pdf"
            download
          >
            CV — ES
          </a>
        </nav>
      </div>

      <p className={styles.availability}>
        Remote-ready · Costa Rica (GMT-6) · ES/EN
      </p>
    </section>
  );
}

export default Contact;
