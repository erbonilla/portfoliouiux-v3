"use client";

// src/components/sections/Projects.tsx
// The portfolio's single signature element: a 3-row scrub-driven gallery.
// Each row: media expands + drifts while copy counter-drifts (scrub), chips
// stagger in on enter, media card gets a CSS pointer 3D-tilt, and the primary
// "View case study" button plays a wipe before navigating (progressive
// enhancement over a real <a>, so it works with JS off).
//
// Authority: copy from lib/content.ts only (claim audit); motion tokens from
// lib/gsap.ts; orange stays signal-only; project hues live INSIDE glass cards.

import { useRef, useCallback, type CSSProperties } from "react";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  EASE,
  DUR,
  prefersReducedMotion,
} from "@/lib/gsap";
import { PROJECTS, type Project, type ProjectButton } from "@/lib/content";
import styles from "./Projects.module.css";

/* -------------------------------------------------------------------------- */
/*  3D tilt — CSS-variable driven, no rAF loop. Off on touch + reduced motion. */
/* -------------------------------------------------------------------------- */

function useTilt(maxDeg = 5) {
  const onMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--rx", `${x * maxDeg * 2}deg`);
      el.style.setProperty("--ry", `${-y * maxDeg * 2}deg`);
    },
    [maxDeg],
  );
  const onLeave = useCallback((e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  }, []);
  return { onPointerMove: onMove, onPointerLeave: onLeave };
}

/* -------------------------------------------------------------------------- */
/*  View-button wipe -> navigate. Real <a> underneath = JS-off safe.          */
/* -------------------------------------------------------------------------- */

function handleViewWipe(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string,
  wipeRef: React.RefObject<HTMLSpanElement | null>,
) {
  // Let modified clicks / new-tab behavior pass through untouched.
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  if (prefersReducedMotion() || !wipeRef.current) return; // native nav
  e.preventDefault();
  gsap.fromTo(
    wipeRef.current,
    { scaleX: 0, transformOrigin: "left" },
    {
      scaleX: 1,
      duration: DUR.transition,
      ease: EASE.emphasized,
      onComplete: () => location.assign(href),
    },
  );
}

/* -------------------------------------------------------------------------- */
/*  Button                                                                     */
/* -------------------------------------------------------------------------- */

function GalleryButton({ button }: { button: ProjectButton }) {
  const wipeRef = useRef<HTMLSpanElement>(null);
  const rel = button.external ? "noopener noreferrer" : undefined;
  const target = button.external ? "_blank" : undefined;
  const isView = button.variant === "secondary";

  return (
    <a
      className={isView ? styles.btnSecondary : styles.btnLink}
      href={button.href}
      target={target}
      rel={rel}
      download={button.download}
      onClick={
        isView ? (e) => handleViewWipe(e, button.href, wipeRef) : undefined
      }
    >
      <span className={styles.btnLabel}>{button.label}</span>
      {isView && (
        <span ref={wipeRef} className={styles.btnWipe} aria-hidden="true" />
      )}
    </a>
  );
}

/* -------------------------------------------------------------------------- */
/*  Media (image or WIP video)                                                */
/* -------------------------------------------------------------------------- */

function ProjectMedia({ project }: { project: Project }) {
  const { media } = project;
  if (media.type === "video") {
    const srcType = media.src.endsWith(".webm") ? "video/webm" : "video/mp4";
    const fallbackType = media.fallback?.endsWith(".webm")
      ? "video/webm"
      : "video/mp4";

    return (
      <video
        className={styles.media}
        width={media.width}
        height={media.height}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        // Hidden under reduced motion via CSS (see module).
        aria-label={media.alt}
      >
        <source src={media.src} type={srcType} />
        {media.fallback && <source src={media.fallback} type={fallbackType} />}
      </video>
    );
  }
  return (
    <picture>
      {media.fallback && <source srcSet={media.src} type="image/webp" />}
      <img
        className={styles.media}
        src={media.fallback ?? media.src}
        alt={media.alt}
        width={media.width}
        height={media.height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

/* -------------------------------------------------------------------------- */
/*  Row                                                                        */
/* -------------------------------------------------------------------------- */

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const rowRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLUListElement>(null);
  const tilt = useTilt(5);

  // media on the left => drift sign -1; right => +1
  const side = project.side === "left" ? -1 : 1;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return; // everything renders at rest

      const mm = gsap.matchMedia();

      mm.add(
        {
          isCompact: "(max-width: 768px)",
          isWide: "(min-width: 769px)",
        },
        (ctx: gsap.Context) => {
          const { isCompact } = ctx.conditions as { isCompact: boolean };
          const drift = isCompact ? 4 : 8; // vw; halved on compact (guide §6.3)

          // Media: expands from 1.06 -> 1 while drifting across the row's scroll.
          gsap.fromTo(
            mediaWrapRef.current,
            { scale: 1.06, xPercent: side * -drift },
            {
              scale: 1,
              xPercent: side * drift,
              ease: "none",
              scrollTrigger: {
                trigger: rowRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );

          // Copy counter-drifts at half rate -> parallax depth between layers.
          gsap.fromTo(
            copyRef.current,
            { xPercent: side * (drift * 0.5) },
            {
              xPercent: side * -(drift * 0.5),
              ease: "none",
              scrollTrigger: {
                trigger: rowRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
        },
      );

      // Chips stagger up once the row is comfortably in view (one-shot).
      if (chipsRef.current) {
        gsap.from(chipsRef.current.children, {
          y: 16,
          autoAlpha: 0,
          duration: DUR.layout,
          ease: EASE.expressive,
          stagger: 0.05,
          scrollTrigger: {
            trigger: rowRef.current,
            start: "top 70%",
            once: true,
          },
        });
      }

      return () => mm.revert();
    },
    { scope: rowRef },
  );

  // Expose the project hue to CSS — only ever used inside the glass card.
  const rowStyle = { "--project-accent": project.accent } as CSSProperties;

  return (
    <article
      ref={rowRef}
      className={styles.row}
      data-side={project.side}
      data-status={project.status}
      style={rowStyle}
      aria-labelledby={`${project.id}-headline`}
    >
      {/* MEDIA */}
      <div className={styles.mediaCol}>
        <div
          ref={mediaWrapRef}
          className={styles.mediaCard}
          {...tilt}
          data-speed="0.9" /* background drifts slower (global parallax) */
        >
          <ProjectMedia project={project} />
          {project.status === "wip" && (
            <span className={styles.wipBadge}>Work in progress</span>
          )}
        </div>
      </div>

      {/* COPY */}
      <div ref={copyRef} className={styles.copyCol} data-speed="1.1">
        <p className={styles.eyebrow}>{project.eyebrow}</p>
        <h3 id={`${project.id}-headline`} className={styles.headline}>
          {project.headline}
        </h3>
        {project.oneLiner && (
          <p className={styles.oneLiner}>{project.oneLiner}</p>
        )}

        <ul ref={chipsRef} className={styles.chips}>
          {project.chips.map((chip) => (
            <li key={chip} className={styles.chip}>
              {chip}
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          {project.buttons.map((b) => (
            <GalleryButton key={b.label} button={b} />
          ))}
          {project.notifyMailto && (
            <a className={styles.btnSecondary} href={project.notifyMailto}>
              <span className={styles.btnLabel}>Notify me</span>
            </a>
          )}
        </div>
      </div>

      {/* Hairline rule drawn at the row boundary on enter (guide §6.3). */}
      <span className={styles.rowRule} aria-hidden="true" />
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                    */
/* -------------------------------------------------------------------------- */

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);

  // Draw the boundary rules as each row settles.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils
        .toArray<HTMLElement>(`.${styles.rowRule}`)
        .forEach((rule: HTMLElement) => {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: "left" },
            {
              scaleX: 1,
              ease: EASE.emphasized,
              scrollTrigger: {
                trigger: rule.parentElement,
                start: "top 65%",
                once: true,
              },
              duration: DUR.slow,
            },
          );
        });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className={styles.section}
      aria-label="Selected work"
    >
      <header className={styles.sectionHead}>
        <p className={styles.sectionEyebrow}>SELECTED WORK</p>
        <h2 className={styles.sectionTitle}>Case studies</h2>
      </header>

      {PROJECTS.map((project, i) => (
        <ProjectRow key={project.id} project={project} index={i} />
      ))}
    </section>
  );
}

export default Projects;
