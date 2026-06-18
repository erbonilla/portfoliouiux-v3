"use client";

// src/components/sections/About.tsx
// Full-bleed coach-turned-designer portrait followed by the About copy. The
// portrait carries the organic ignition effect; the text and controls sit below
// the photo on the canonical charcoal canvas.

import { useRef } from "react";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import { ABOUT } from "@/lib/content";
import { useIgniteReveal } from "@/lib/useIgniteReveal";
import styles from "./About.module.css";

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const orangeRef = useRef<HTMLImageElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const tagsRef = useRef<HTMLUListElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);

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
        // No tracking. Reveal a centred orange bloom statically at 50% scroll.
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: "50% center",
          once: true,
          onEnter: () => {
            const width =
              sectionRef.current?.getBoundingClientRect().width ?? 1200;
            gsap.set(orangeRef.current, {
              "--mx": 50,
              "--my": 50,
              "--rx": width * 0.55,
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
      <div className={styles.band} data-speed="0.88">
        <img
          className={styles.base}
          src={ABOUT.portrait.grayscaleSrc}
          alt={ABOUT.portrait.alt}
          width={ABOUT.portrait.width}
          height={ABOUT.portrait.height}
          decoding="async"
        />
        <div className={styles.revealWrap}>
          <img
            ref={orangeRef}
            className={styles.reveal}
            src={ABOUT.portrait.orangeSrc}
            alt=""
            aria-hidden="true"
            width={ABOUT.portrait.width}
            height={ABOUT.portrait.height}
            loading="lazy"
            decoding="async"
          />
        </div>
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
      </div>

      <div className={styles.content}>
        <h2 id="about-title" className={styles.title}>
          Coach turned designer
        </h2>

        <p ref={leadRef} className={styles.lead}>
          {ABOUT.body.map((line, index) => (
            <span key={index}>
              {line.join("")}
              {index < ABOUT.body.length - 1 ? " " : null}
            </span>
          ))}
        </p>

        <ul ref={tagsRef} className={styles.tags} aria-label="Capabilities">
          {ABOUT.capabilityTags.map((tag) => (
            <li key={tag} className={styles.tag}>
              {tag}
            </li>
          ))}
        </ul>

        <div className={styles.resume}>
          {ABOUT.resumeLinks.map((link) =>
            link.variant === "secondary" ? (
            <a
              key={link.href}
              className={styles.btnSecondary}
              href={link.href}
              download={link.download}
            >
              <span className={styles.btnLabel}>{link.label}</span>
            </a>
            ) : (
            <a
              key={link.href}
              className={styles.btnLink}
              href={link.href}
              download={link.download}
            >
              {link.label}
            </a>
            ),
          )}
        </div>

        <ul ref={stripRef} className={styles.strip} aria-label="Experience">
          {ABOUT.experience.map((item) => (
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
