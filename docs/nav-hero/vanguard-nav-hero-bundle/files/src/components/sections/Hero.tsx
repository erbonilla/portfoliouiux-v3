"use client";

// Good-Fella-style landing: type-led left column + portrait right, on the
// Vanguard charcoal canvas. The <h1> name reveals with a double-block wipe
// (orange rect then foreground rect sweep across, then wipe away — orange as a
// transient SIGNAL). Entrance is coordinated with the Loader curtain via the
// "vanguard:loaded" event. Single <h1>; portrait is the intentional, reversible
// deviation from build-guide §6.1 (deviation D1).

import { useRef } from "react";
import Image from "next/image";
import {
  gsap,
  SplitText,
  useGSAP,
  EASE,
  prefersReducedMotion,
} from "@/lib/gsap";
import { SITE } from "@/lib/site";
import { ActionButton } from "@/components/ui/ActionButton";
import { UnderlineLink } from "@/components/ui/UnderlineLink";
import styles from "./Hero.module.css";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const brandRectRef = useRef<HTMLSpanElement>(null);
  const fgRectRef = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const finalState = () => {
        gsap.set(
          [
            nameRef.current,
            eyebrowRef.current,
            leadRef.current,
            ctaRef.current,
            stripRef.current,
            portraitRef.current,
          ],
          { autoAlpha: 1, clearProps: "transform" },
        );
        gsap.set([brandRectRef.current, fgRectRef.current], { autoAlpha: 0 });
      };

      if (prefersReducedMotion()) {
        finalState();
        return;
      }

      // mask the lead into lines for a staggered rise
      const leadSplit = new SplitText(leadRef.current, {
        type: "lines",
        linesClass: styles.leadLine,
      });

      let tl: gsap.core.Timeline | null = null;
      const play = () => {
        tl = gsap.timeline();
        tl.set(
          [
            eyebrowRef.current,
            leadRef.current,
            ctaRef.current,
            stripRef.current,
          ],
          { autoAlpha: 0 },
        )
          .set(nameRef.current, { autoAlpha: 0 })
          // 1) orange block sweeps across the name (origin right)
          .fromTo(
            brandRectRef.current,
            { scaleX: 0, transformOrigin: "right center", autoAlpha: 1 },
            { scaleX: 1, duration: 0.5, ease: EASE.power4InOut },
          )
          // 2) foreground block follows
          .fromTo(
            fgRectRef.current,
            { scaleX: 0, transformOrigin: "right center", autoAlpha: 1 },
            { scaleX: 1, duration: 0.5, ease: EASE.power4InOut },
            "-=0.32",
          )
          // 3) reveal the name underneath the cover
          .set(nameRef.current, { autoAlpha: 1 })
          // 4) wipe both blocks away (origin left) -> text exposed
          .to([fgRectRef.current, brandRectRef.current], {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.5,
            ease: EASE.power4InOut,
            stagger: 0.08,
          })
          .set([fgRectRef.current, brandRectRef.current], { autoAlpha: 0 })
          // 5) supporting content
          .from(
            eyebrowRef.current,
            {
              yPercent: 40,
              autoAlpha: 0,
              duration: 0.5,
              ease: EASE.expressive,
            },
            "<",
          )
          .to(eyebrowRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            leadSplit.lines,
            {
              yPercent: 110,
              autoAlpha: 0,
              stagger: 0.08,
              duration: 0.6,
              ease: EASE.expressive,
            },
            "-=0.2",
          )
          .to(leadRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            ctaRef.current,
            { y: 16, autoAlpha: 0, duration: 0.5, ease: EASE.expressive },
            "-=0.3",
          )
          .to(ctaRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            stripRef.current,
            { autoAlpha: 0, duration: 0.5, ease: EASE.expressive },
            "-=0.2",
          )
          .to(stripRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            portraitRef.current,
            { autoAlpha: 0, scale: 1.04, duration: 0.8, ease: EASE.expressive },
            "<0.1",
          );
      };

      // Coordinate with the Loader curtain. If it already lifted, play now.
      const w = window as Window & { __vanguardLoaded?: boolean };
      let handler: (() => void) | null = null;
      if (w.__vanguardLoaded) {
        play();
      } else {
        handler = () => play();
        window.addEventListener("vanguard:loaded", handler, { once: true });
      }

      return () => {
        if (handler) window.removeEventListener("vanguard:loaded", handler);
        tl?.kill();
        leadSplit.revert();
      };
    },
    { scope: sectionRef },
  );

  // ---- CSS pointer-tilt on the portrait: ±5°, mouse + motion only ----------
  const onTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${x * 10}deg`);
    el.style.setProperty("--ry", `${-y * 10}deg`);
  };
  const onTiltLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={styles.section}
      aria-label="Introduction"
    >
      <div className={styles.grid}>
        <div className={styles.col}>
          <p ref={eyebrowRef} className={styles.eyebrow}>
            {SITE.hero.eyebrow}
          </p>

          <h1 className={styles.h1} aria-label={SITE.hero.headline}>
            <span className={styles.line}>
              <span ref={nameRef} className={styles.name} aria-hidden="true">
                {SITE.hero.headline}
              </span>
              <span
                ref={brandRectRef}
                className={styles.brandRect}
                aria-hidden="true"
              />
              <span
                ref={fgRectRef}
                className={styles.fgRect}
                aria-hidden="true"
              />
            </span>
          </h1>

          <p ref={leadRef} className={styles.lead}>
            {SITE.hero.lead}
          </p>

          <div ref={ctaRef} className={styles.cta}>
            <ActionButton href={SITE.hero.primary.href}>
              {SITE.hero.primary.label}
            </ActionButton>
            <UnderlineLink href={SITE.hero.secondary.href}>
              {SITE.hero.secondary.label}
            </UnderlineLink>
          </div>

          <div ref={stripRef} className={styles.strip}>
            <span className={styles.stripLabel}>{SITE.experience.eyebrow}</span>
            <ul className={styles.stripItems}>
              {SITE.experience.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
              <li className={styles.stripMore}>{SITE.experience.more}</li>
            </ul>
          </div>
        </div>

        <div
          ref={portraitRef}
          className={styles.portrait}
          data-speed="0.9"
          onPointerMove={onTiltMove}
          onPointerLeave={onTiltLeave}
        >
          <Image
            src={SITE.portrait.src}
            alt={SITE.portrait.alt}
            width={SITE.portrait.width}
            height={SITE.portrait.height}
            priority
            sizes="(max-width: 768px) 90vw, 44vw"
            className={styles.portraitImg}
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
