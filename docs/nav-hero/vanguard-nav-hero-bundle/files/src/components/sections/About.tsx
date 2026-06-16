"use client";

// src/components/sections/About.tsx
// The coach-turned-designer hook + the portrait crossfade signature + resume
// downloads. The crossfade reads as "the brand igniting": grayscale -> orange
// on hover AND focus. Under reduced motion there is no crossfade; the orange
// frame is revealed statically once the page passes 50% scroll (build guide §7).
//
// Copy here is resume-verified (build guide §2, §6.2). Decorative second image
// is aria-hidden; one combined alt describes the portrait once.

import { useRef, useCallback } from "react";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import styles from "./About.module.css";

const CAPABILITY_TAGS = [
  "Research synthesis",
  "IA",
  "Design systems & tokens",
  "WCAG 2.2 AA",
  "Usability testing",
  "Bilingual ES/EN product design",
  "AI-assisted workflow, decisions owned",
];

const EXPERIENCE = [
  "Kyndryl 2021–now",
  "Amazon 2020–21",
  "HP 2005–13",
  "Oxygeno Coaching founder 2015–20",
];

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const orangeRef = useRef<HTMLImageElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const tagsRef = useRef<HTMLUListElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);

  /* ---- Crossfade: hover + focus both drive it (keyboard parity) -------- */
  const fade = useCallback((on: boolean) => {
    if (prefersReducedMotion() || !orangeRef.current) return;
    gsap.to(orangeRef.current, {
      autoAlpha: on ? 1 : 0,
      duration: DUR.transition,
      ease: EASE.expressive,
    });
  }, []);

  useGSAP(
    () => {
      // Preload the orange frame the moment About scrolls into view so the
      // first hover is instant (it's lazy in markup until then).
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        once: true,
        onEnter: () => {
          if (orangeRef.current) orangeRef.current.loading = "eager";
        },
      });

      if (prefersReducedMotion()) {
        // No crossfade. Reveal the orange frame statically at 50% scroll so the
        // "ignition" still reads without motion.
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: "50% center",
          once: true,
          onEnter: () => gsap.set(orangeRef.current, { autoAlpha: 1 }),
        });
        return; // skip entrance animations entirely
      }

      // Lead paragraph + tags + strip: staggered slide-up reveal.
      gsap.from(leadRef.current, {
        y: 24,
        autoAlpha: 0,
        duration: DUR.layout,
        ease: EASE.expressive,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });

      if (tagsRef.current) {
        gsap.from(tagsRef.current.children, {
          y: 16,
          autoAlpha: 0,
          duration: DUR.layout,
          ease: EASE.expressive,
          stagger: 0.06,
          scrollTrigger: {
            trigger: tagsRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }

      if (stripRef.current) {
        gsap.from(stripRef.current.children, {
          y: 12,
          autoAlpha: 0,
          duration: DUR.transition,
          ease: EASE.expressive,
          stagger: 0.04,
          scrollTrigger: {
            trigger: stripRef.current,
            start: "top 85%",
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
      id="about"
      className={styles.section}
      aria-labelledby="about-title"
    >
      <div className={styles.grid}>
        {/* PORTRAIT — the quiet signature. data-speed < 1 => drifts slower. */}
        <div className={styles.portraitCol} data-speed="0.9">
          <div
            ref={cardRef}
            className={styles.portraitCard}
            tabIndex={0}
            aria-label="Edgar Bonilla G., UX/UI designer"
            onMouseEnter={() => fade(true)}
            onMouseLeave={() => fade(false)}
            onFocus={() => fade(true)}
            onBlur={() => fade(false)}
          >
            <img
              className={styles.portrait}
              src="/assets/me-grayscale.png"
              alt="Edgar Bonilla G., UX/UI designer"
              width={1672}
              height={941}
              decoding="async"
            />
            <img
              ref={orangeRef}
              className={styles.portraitOrange}
              src="/assets/me-orange.png"
              alt=""
              aria-hidden="true"
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* COPY — data-speed > 1 => leads the image (foreground-faster depth). */}
        <div className={styles.copyCol} data-speed="1.1">
          <h2 id="about-title" className={styles.title}>
            Coach turned designer
          </h2>

          <p ref={leadRef} className={styles.lead}>
            Twenty-plus years of frontline technical support paired with two
            decades of endurance-sport coaching — sprint to Ironman to ultra. I
            design for the constraints those worlds taught me: post-care states,
            low digital confidence, fatigue, and glare. Not a passenger in the
            process; every decision is researched, documented, and owned.
          </p>

          <ul ref={tagsRef} className={styles.tags} aria-label="Capabilities">
            {CAPABILITY_TAGS.map((tag) => (
              <li key={tag} className={styles.tag}>
                {tag}
              </li>
            ))}
          </ul>

          <div className={styles.resume}>
            <a
              className={styles.btnSecondary}
              href="/assets/edgar-bonilla-resume.pdf"
              download
            >
              <span className={styles.btnLabel}>Resume — EN</span>
            </a>
            <a
              className={styles.btnLink}
              href="/assets/edgar-bonilla-resume-es.pdf"
              download
            >
              CV — ES
            </a>
          </div>

          <ul ref={stripRef} className={styles.strip} aria-label="Experience">
            {EXPERIENCE.map((item) => (
              <li key={item} className={styles.stripItem}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default About;
