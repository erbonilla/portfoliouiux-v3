"use client";

// src/components/sections/About.tsx
// FULL-BLEED coach-turned-designer band. The portrait fills the page width with
// the face looking down into the copy, which is composed OVER a neutral scrim
// (not side-by-side). grayscale rests on-canvas; orange is revealed organically
// along the cursor — "the brand igniting" — so orange stays a signal contained
// in this one band, never a resting wash (override §1).
//
// Reveal mechanics live in useIgniteReveal (CSS mask + turbulence + gsap.quickTo;
// no WebGL). Under reduced motion there is no tracking: a centred orange bloom is
// shown statically once the page passes 50% scroll (build guide §7).
//
// Copy is resume-verified (build guide §2, §6.2). The decorative orange frame is
// aria-hidden; the grayscale base carries the one combined alt.

import { useRef } from "react";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import { useIgniteReveal } from "@/lib/useIgniteReveal";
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
  const orangeRef = useRef<HTMLImageElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const tagsRef = useRef<HTMLUListElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);

  /* Organic ignition reveal across the full band: cursor-trailing on a fine
     pointer; a scroll-driven bloom on touch; static under reduced motion. */
  useIgniteReveal(sectionRef, orangeRef);

  useGSAP(
    () => {
      // Preload the orange frame the moment About scrolls into view so the
      // first reveal is instant (it's lazy in markup until then).
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        once: true,
        onEnter: () => {
          if (orangeRef.current) orangeRef.current.loading = "eager";
        },
      });

      if (prefersReducedMotion()) {
        // No tracking. Reveal a centred orange bloom statically at 50% scroll so
        // the "ignition" still reads without motion — a signal, not a full wash.
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: "50% center",
          once: true,
          onEnter: () => {
            const w = sectionRef.current?.getBoundingClientRect().width ?? 1200;
            gsap.set(orangeRef.current, {
              "--mx": 50,
              "--my": 50,
              "--rx": w * 0.55,
            });
          },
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
          start: "top 70%",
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
            start: "top 80%",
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
      className={styles.section}
      aria-labelledby="about-title"
    >
      {/* FULL-BLEED PORTRAIT BAND — drifts slower than the page (parallax). */}
      <div className={styles.band} data-speed="0.88">
        <img
          className={styles.base}
          src="/assets/me-grayscale.png"
          alt="Edgar Bonilla G., UX/UI designer"
          width={1672}
          height={941}
          decoding="async"
        />
        <div className={styles.revealWrap}>
          <img
            ref={orangeRef}
            className={styles.reveal}
            src="/assets/me-orange.png"
            alt=""
            aria-hidden="true"
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
          />
        </div>
        {/* organic, liquid reveal edge — toggled on by JS only while revealing */}
        <svg className={styles.defs} aria-hidden="true" focusable="false">
          <filter
            id="aboutLiquid"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.009 0.013"
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={26}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
        <div className={styles.scrim} />
      </div>

      {/* OVERLAID CONTENT — single column over the scrim, full width. */}
      <div className={styles.content}>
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
    </section>
  );
}

export default About;
