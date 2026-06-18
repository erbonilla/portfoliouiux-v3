# Vanguard Portfolio — Cinematic Motion & Scroll Choreography Plan

**Version:** motion.5
**Type:** Section-by-section animation specification + implementation prompts + complete shipped page + orchestrated profiling harness
**Authority chain (do not override upstream):**

1. `portfolio-premium-uiux-design-system.md` (alpha.1) — tokens, type, color, radius, motion primitives.
2. `vanguard-neutral-canvas-override.md` (override.1) — charcoal canvas `#050505`, near-white text `#FAFAFA`, orange `#FF4F18` as **signal only**.
3. `portfolio-recruiter-grade-build-guide.md` (alpha.3) — section specs, asset manifest, verification checks.
4. `portfolio-initial-project-setup.md` (setup.1) — Next.js 15 + `@gsap/react`, `lib/gsap.ts` single registration point.

**Engineering target:** Next.js 15 App Router · GSAP 3.13+ (ScrollTrigger, SplitText) · plain CSS custom properties · WCAG 2.2 AA.

---

## 0. Reconciling the cinematic brief with the locked budgets

The brief asks for Three.js, Lenis, and heavy 3D. Your own build guide (§4, §7) and setup doc (§1.2, §12) **defer all three** behind a ≤250KB gz JS budget, an LCP < 2.5s mobile target, and a GSAP-only v1. This plan resolves the tension by **tiering** the motion instead of discarding either side:

| Tier                                    | Ships in v1                                                                                           | Cost                                          | Trigger to promote                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Tier 1 — Core cinematic (GSAP only)** | All section entrances, scrub gallery, crossfades, parallax depth, text-fill, color-shift, CSS 3D tilt | GSAP ≈ 70KB gz, fits budget                   | Ships now                                                                                            |
| **Tier 2 — Lenis smooth scroll**        | Liquid scrub feel across the whole page                                                               | Lenis ≈ 7KB gz                                | After profiling shows native-scroll jank (setup §12)                                                 |
| **Tier 3 — Three.js depth**             | One WebGL hero/loader accent, lazy-loaded                                                             | Three ≈ 120KB+ gz, **breaks budget if eager** | Post-launch, behind loader, dynamic `import()` only, never blocking the 0–5s window (build guide §4) |

**Rule:** every effect below is authored as **Tier 1 GSAP** first. Tier 2/3 are documented as drop-in enhancements with their own load gates. Nothing in Tier 2/3 is allowed to regress LCP, the 250KB budget, or the reduced-motion contract.

**Non-negotiables threaded through every spec:**

- Animate **transform + opacity only** (and CSS custom-property color for scroll-tied tints). No layout-triggering properties.
- `prefers-reduced-motion: reduce` → every entrance renders final-state instantly; scrubs become static; the portrait crossfade shows the orange frame statically at 50% scroll (build guide §7).
- Orange `#FF4F18` is **signal**, not environment — it appears on CTA, focus, active, and expressive emphasis only (override §1). No orange wash backgrounds unless a section opts in via `data-canvas="brand"` (override §6).
- Motion timing maps to semantic tokens: `motion/duration/*` and `easing/expressive = cubic-bezier(0.16, 1, 0.3, 1)` → GSAP fallback `expo.out` (setup §7).

---

## 1. Global motion foundation

### 1.1 Single registration point — extend `src/lib/gsap.ts`

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

// Token-mapped timing (design system §14, §21)
export const EASE = {
  expressive: "expo.out", // cubic-bezier(0.16,1,0.3,1) fallback
  emphasized: "power4.out", // cubic-bezier(0.2,0,0,1) fallback
  standard: "power2.out",
  linear: "none",
} as const;

export const DUR = {
  hover: 0.1,
  transition: 0.3,
  layout: 0.6,
  hero: 1,
  slow: 0.8,
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One global guard: if reduced motion, kill all ScrollTriggers' scrub + force end states.
export const initMotion = () => {
  if (prefersReducedMotion()) {
    ScrollTrigger.getAll().forEach((t) => t.disable(false));
    gsap.globalTimeline.progress(1); // snap everything to final
  }
};

export { gsap, ScrollTrigger, SplitText, useGSAP };
```

### 1.2 Parallax depth system — `data-speed` driver (global)

A single ScrollTrigger reads `data-speed` on any element and moves it relative to scroll. Foreground text gets `data-speed > 1` (moves faster), background imagery `data-speed < 1` (moves slower) → the 3D depth the brief wants, with one cheap handler.

```ts
// lib/parallax.ts
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

export function initParallax() {
  if (prefersReducedMotion()) return;
  gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed || "1");
    gsap.to(el, {
      yPercent: () => (1 - speed) * 18, // background drifts down, foreground up
      ease: "none",
      scrollTrigger: {
        trigger: el.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6, // liquid lag
      },
    });
  });
}
```

- **Target:** any `[data-speed]` element.
- **Type:** slide (translateY via `yPercent`).
- **Easing:** `none` (scrub-linear; the lag comes from `scrub: 0.6`).
- **Properties:** `yPercent` only.
- **Layer convention:** background imagery `data-speed="0.8"`, mid `data-speed="1"`, foreground text `data-speed="1.15"`–`"1.25"`.

### 1.3 Scroll-tied fluid color transition (global, token-safe)

Tie a CSS custom property to overall scroll progress so the canvas warms/cools subtly between chapters — **without** introducing off-system colors. Drive a single `--scroll-tint` opacity on a fixed overlay that blends `neutral/950 → neutral/900`, never orange backgrounds.

```ts
// lib/scrollTint.ts — drives one var, no repaints of real content
gsap.to(document.documentElement, {
  // 0 at top (#050505) → subtle warm lift toward neutral/900 mid-page → back
  "--scroll-tint": 1,
  ease: "none",
  scrollTrigger: { start: "top top", end: "bottom bottom", scrub: 1 },
});
```

```css
/* globals.css — overlay sits at z-index/base, pointer-events:none */
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: var(--color-neutral-900);
  opacity: calc(var(--scroll-tint, 0) * 0.35);
  transition: none;
}
```

- **Result:** chapters feel like they shift temperature with scroll, staying 100% inside the neutral ramp. Orange remains signal-only. Disabled under reduced motion (var stays 0).

### 1.4 Lenis (Tier 2 — gated)

```ts
// lib/lenis.ts — only mount after profiling decision (setup §12)
import Lenis from "lenis";
import { ScrollTrigger, gsap, prefersReducedMotion } from "@/lib/gsap";

export function initLenis() {
  if (prefersReducedMotion()) return null; // native scroll under RM
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
```

Mount in a top-level client effect. **Gate:** add only when native scrub feels stepped on mid-range Android. Cost ≈ 7KB gz — safe within budget; the deferral is about avoiding scroll-handler conflicts, not weight.

---

## 2. Section-by-section choreography

Architecture is fixed: **Loader → Intro → Hero → About → MVP → Projects → Contact**, one `h1` (Hero). Each section is a `"use client"` component scoping its own `useGSAP`.

---

### 2.1 Loader — `components/sections/Loader.tsx` — ✅ SHIPPED

**Role:** the 0–2s gate that masks font swap and any Tier-3 lazy load. This is the one place a cinematic flourish is allowed before content.

> **Shipped as two files plus the extracted driver module**, typechecked clean under `strict: true`:
>
> - `src/components/sections/Loader.tsx` — curtain timeline, scroll lock, reduced-motion bypass.
> - `src/styles/Loader.module.css` — full-bleed overlay, star mark, orange progress rule.
> - `src/lib/motion.ts` — `initParallax()`, `initScrollTint()`, and a once-only `initMotion()` the Loader calls on complete. This **replaces the temporary `HarnessMotion` component** from motion.3; the Loader is now the single orchestration point, as the spec always intended.

| Field       | Spec                                                                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Target(s)   | Full-bleed `#050505` overlay; centered four-point star mark (`icon/default` → `neutral/50`); thin orange progress rule                    |
| Type        | scale + fade (mark) → rotate + expand (reveal)                                                                                            |
| Properties  | `scale`, `opacity`, `rotate`, `scaleY` for the wipe                                                                                       |
| Duration    | mark in `0.6` (`DUR.layout`); progress rule `~1.0`; exit wipe `0.8` (`DUR.slow`)                                                          |
| Easing      | mark `EASE.expressive`; exit wipe `EASE.emphasized`                                                                                       |
| Delays      | progress rule starts `-0.2` overlapping the mark                                                                                          |
| Stagger     | n/a (single mark)                                                                                                                         |
| Callbacks   | `onComplete` → `display:none` the overlay, restores scroll, fires `initMotion()` (parallax + scroll-tint, once), preloads About portraits |
| Repeat/yoyo | none                                                                                                                                      |

**Cinematic move:** the star mark scales from `0.7 → 1` while the orange progress rule fills **left→right** (text-fill technique, §3.2 applied to a rule). On complete, the whole overlay does a **rotate(-2deg) + scaleY wipe upward** revealing the Hero — the "curtain" that sets the editorial tone.

**As shipped:** the curtain **locks body scroll** (`overflow: hidden`) only while it plays, restoring it on complete — so the page can't be scrolled behind the curtain. Under reduced motion the overlay is set to `display: none` immediately, scroll is never locked, and `initMotion()` still fires so static content is correct. The star mark is an inline SVG using `currentColor` (= `icon/default` → `neutral/50`), and the progress rule is the one sanctioned orange element in the loader. Portrait preload uses `new Image()` so the About crossfade's first hover is instant.

```tsx
useGSAP(
  () => {
    const finish = () => {
      document.body.style.overflow = "";
      initMotion();
      preloadPortraits();
    };
    if (prefersReducedMotion()) {
      gsap.set(overlayRef.current, { autoAlpha: 0, display: "none" });
      finish();
      return;
    }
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
        { scaleX: 1, transformOrigin: "left", duration: 1, ease: "none" },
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
```

---

### 2.2 Intro — `components/sections/Intro.tsx` — ✅ SHIPPED

**Role:** one-line statement bridge between curtain and Hero. Brief's **fill animation** lives here.

> **Shipped as two files**, typechecked clean under `strict: true`: `Intro.tsx` + `Intro.module.css`. The line uses the §3.2 background-clip text-fill driven by a `--fill` custom property (0%→100%), scrubbed.

| Field       | Spec                                                                                          |
| ----------- | --------------------------------------------------------------------------------------------- |
| Target(s)   | Single editorial line, Syne uppercase fluid clamp, `neutral/50` fill over a 22%-opacity ghost |
| Type        | text-fill (background-clip reveal) left→right, tied to a short scrub                          |
| Properties  | `--fill` custom property `0% → 100%` on a left-anchored gradient clipped to the glyphs        |
| Duration    | scrub-driven across `~40vh` (`end: "+=40%"`)                                                  |
| Easing      | `none` (scrub `0.6`)                                                                          |
| Delays      | —                                                                                             |
| Stagger     | n/a (continuous fill)                                                                         |
| Callbacks   | pins the line (`pin`, `pinSpacing: false`) while the fill reads                               |
| Repeat/yoyo | none                                                                                          |

**As shipped:** the unfilled text sits at `color-mix(... 22%, transparent)` so the reveal reads as ink flowing in rather than text appearing. Under reduced motion the CSS sets `--fill: 100%` and the JS skips the pin entirely, so the line is simply fully painted with no scroll-jacking.

---

### 2.3 Hero — `components/sections/Hero.tsx` _(the only `h1`)_ — ✅ SHIPPED

**Role:** 0–5s identity hit. **Type-led, no photography** (build guide §6.1). This is the signature entrance.

> **Shipped as two files**, typechecked clean under `strict: true`:
>
> - `src/components/sections/Hero.tsx` — char-split masked entrance, sub-row, CSS pointer-tilt, idle parallax hooks.
> - `src/styles/Hero.module.css` — fluid display clamp, per-line clip masking, tilt transform, ambient depth layer.
>
> The name and sub-row are constants in the component (identity, not project claims). The spec table documents the shipped behavior.

| Field          | Spec                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| Target(s)      | "EDGAR BONILLA G." `display/lg` fluid clamp, 2–3 masked lines, char-split; sub-row `label/md` resume line |
| Animation type | **rotate + slide + fade** (char entrance), then idle parallax                                             |
| Properties     | `yPercent` (110 → 0), `rotate` (4 → 0), `opacity` (0 → 1) per char; sub-row `opacity` + `y`               |
| Duration       | chars `0.6` (`DUR.layout`); sub-row `0.5`                                                                 |
| Easing         | `EASE.expressive` (`expo.out`)                                                                            |
| Delays         | sub-row overlaps `-0.3` before the name finishes; never appears before it starts                          |
| Stagger        | chars `0.02`, line-masked (per-line `overflow:hidden` so chars rise from a clean edge)                    |
| Callbacks      | timeline fires on mount (curtain has already lifted); `split.revert()` on cleanup                         |
| Repeat/yoyo    | none for entrance; subtle idle: foreground name `data-speed="1.2"`, ambient backdrop `data-speed="0.85"`  |

```tsx
useGSAP(
  () => {
    if (prefersReducedMotion()) return; // text intact, no transform
    const split = new SplitText(wordBlockRef.current, {
      type: "lines,chars",
      linesClass: styles.line,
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
      "-=0.3",
    );
    return () => split.revert();
  },
  { scope: sectionRef },
);
```

**A11y (as shipped):** the real `<h1>` carries `aria-label={NAME}`; the visible text that SplitText shreds lives in an inner `<span aria-hidden="true">`, so the screen reader hears the full name exactly once and never the per-character debris. SplitText runs on the inner span (not the `<h1>`) and `split.revert()` restores clean DOM on unmount, which keeps the accessible name stable across re-renders.

**Cinematic 3D tilt (Tier 1, CSS-driven, shipped):** the word-block has a pointer-reactive tilt with zero JS animation loop — `--rx`/`--ry` CSS variables set on `pointermove`, capped at ±6°. It early-returns unless `pointerType === "mouse"` and motion is allowed, and the CSS sets `transform: none` under reduced motion, so touch and RM users get a flat block. See §3.3.

---

### 2.4 About — `components/sections/About.tsx` — ✅ SHIPPED

**Role:** the coach-turned-designer hook + portrait crossfade signature + resume downloads.

> **Shipped as two drop-in files**, typechecked clean under `strict: true`:
>
> - `src/components/sections/About.tsx` — portrait crossfade (hover + focus), staggered reveals, resume `<a download>` links, reduced-motion fallback.
> - `src/styles/About.module.css` — glass portrait card, two pixel-aligned stacked frames, semantic-token-only styling.
>
> Resume-verified copy is inlined from build guide §2/§6.2 (the About lead is the one section where copy is identity, not project claims, so it lives in the component rather than `content.ts`). The spec tables below document the shipped behavior.

#### 2.4a Portrait crossfade module (the quiet signature)

| Field          | Spec                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| Target(s)      | `me-grayscale.png` (default) ↔ `me-orange.png` (`aria-hidden`), pixel-aligned 1672×941, in a glass card |
| Type           | **crossfade** (opacity) on hover **and** focus                                                          |
| Properties     | `opacity` of the orange frame `0 → 1`                                                                   |
| Duration       | `0.3` (`DUR.transition`)                                                                                |
| Easing         | `EASE.expressive`                                                                                       |
| Callbacks      | preload `me-orange` on About `enter` (ScrollTrigger `onEnter`) so first hover is instant                |
| Reduced motion | **no crossfade**; orange frame shown statically once page hits 50% scroll (build guide §7)              |

```tsx
// hover + focus both trigger; the card is focusable (tabIndex=0) for keyboard parity
const fade = (on: boolean) => {
  if (prefersReducedMotion() || !orangeRef.current) return;
  gsap.to(orangeRef.current, {
    autoAlpha: on ? 1 : 0,
    duration: DUR.transition,
    ease: EASE.expressive,
  });
};
```

> Reads as "the brand igniting." One combined `alt="Edgar Bonilla G., UX/UI designer"`; second image `aria-hidden`.

**As shipped:** the orange frame is `loading="lazy"` in markup and flipped to `eager` by a one-shot ScrollTrigger when About reaches `top 85%`, so the image is decoded before the first hover but never blocks initial load. Under reduced motion the crossfade handler short-circuits and a separate ScrollTrigger sets the orange frame visible at `50% center` scroll — the ignition still reads, statically (build guide §7). The card carries both pointer (`onMouseEnter/Leave`) and focus (`onFocus/Blur`) handlers so keyboard users get the same reveal.

#### 2.4b Lead paragraph + capability tags + experience strip

| Field      | Spec                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| Target(s)  | Lead paragraph (`body/lg`), capability tags (`Tag`), experience strip (`label/sm`)                              |
| Type       | slide + fade, staggered, scroll-revealed                                                                        |
| Properties | `y` (24 → 0), `opacity`                                                                                         |
| Duration   | `0.6` (`DUR.layout`)                                                                                            |
| Easing     | `EASE.expressive`                                                                                               |
| Stagger    | tags `0.06`; strip items `0.04`                                                                                 |
| Callbacks  | ScrollTrigger `start: "top 78%", once: true`                                                                    |
| Parallax   | paragraph `data-speed="1.1"`, portrait card `data-speed="0.9"` → text leads the image (foreground-faster depth) |

#### 2.4c Resume buttons

Secondary button **Resume — EN** → `/assets/edgar-bonilla-resume.pdf`; muted link **CV — ES** → `/assets/edgar-bonilla-resume-es.pdf`. Real `<a download>`. No motion beyond standard hover (`motion/duration/hover`, color/border only — design system §21 hover rule).

---

### 2.5 MVP — `components/sections/Mvp.tsx` — ✅ SHIPPED

**Role:** method/positioning beat between story and work. Best treatment: **editorial parallax with rule-draw**.

> **Shipped as two files**, typechecked clean under `strict: true`: `Mvp.tsx` + `Mvp.module.css`. Copy is resume-verified working method (build guide §2): end-to-end ownership, designing for real constraints, decisions documented — three columns bracketed by two drawing rules.

| Field      | Spec                                                                         |
| ---------- | ---------------------------------------------------------------------------- |
| Target(s)  | Section heading (`heading/h2`), three method columns, two hairline rules     |
| Type       | rule-draw (scaleX) + staggered column fade/slide                             |
| Properties | rules `scaleX 0→1`; columns `y` + `opacity`                                  |
| Duration   | rules `0.8`; columns `0.6`                                                   |
| Easing     | rules `EASE.emphasized`; columns `EASE.expressive`                           |
| Delays     | columns begin `+0.15` after rule starts                                      |
| Stagger    | columns `0.08`                                                               |
| Callbacks  | `start: "top 75%", once: true`                                               |
| Parallax   | heading `data-speed="1.15"` over a `data-speed="0.85"` ambient layer → depth |
| Color      | neutral only; **no orange wash**                                             |

The **rules drawing left→right** at the section's top and bottom edges are the connective cinematic tissue into the gallery (build guide §6.3 "rules drawing at row boundaries").

---

### 2.6 Projects gallery — `components/sections/Projects.tsx` _(the single signature element)_ — ✅ SHIPPED

**Role:** the flagship scrub-driven gallery — 3 rows, alternating drift, this is where the brief's "expand imagery during transitions," "scrub," and "crossfade between sections" concentrate. Copy comes **only** from `lib/content.ts` (claim audit, check 13).

> **This section is now production code, not a sketch.** Four drop-in files ship alongside this plan, typechecked clean under `strict: true`:
>
> - `src/lib/gsap.ts` — single registration point, token-mapped `EASE`/`DUR`, `prefersReducedMotion()`.
> - `src/lib/content.ts` — the claim-audited source of truth for all three rows (no claims live in components).
> - `src/components/sections/Projects.tsx` — section + row + media + button, scrub mechanics, CSS pointer-tilt, View-button wipe.
> - `src/styles/Projects.module.css` — semantic-token-only styling, glass material, contained project hue, full reduced-motion collapse.
>
> Place them at the paths shown (matching setup §4). They assume `gsap`, `@gsap/react` installed and the `@/*` import alias. The spec table below documents what the code does.

**Shared row mechanics (all 3 rows):**
| Field | Spec |
|---|---|
| Type | **scrub scale + slide (expansion) + crossfade** |
| Properties | media `scale` (1.06 → 1, _expands toward rest as it centers_), `xPercent` drift (±6–10vw), copy `xPercent` counter-drift, `opacity` crossfade at row seams |
| Easing | `none` (scrub); `scrub: 0.8` for liquid lag |
| Scrub window | `start: "top bottom", end: "bottom top"` per row |
| Drift | Row1 image-left/copy-right, Row2 image-right/copy-left, Row3 image-left; **drift halved on compact** (`matchMedia`) |
| Stagger | within a row, chips fade up `0.05` once the row passes `top 70%` |
| Callbacks | row `onEnter` lazy-decodes its WebP/AVIF; **View button wipe** → `location.assign()` (JS-off safe `<a>` underneath) |
| 3D tilt | each media card gets the CSS pointer-tilt (§3.3), ±5°, framed in glass |
| Repeat/yoyo | none — scrub is bidirectional by nature |

**Implementation notes (as shipped — refinements over the original sketch):**

- The per-row scrub is wrapped in `gsap.matchMedia()` with named conditions (`isCompact`/`isWide`) rather than a single media query, so the ±8vw → ±4vw drift swap and the reduced-motion bailout are handled by GSAP's own context and auto-cleaned on unmount via `mm.revert()`.
- `side` is derived from `project.side` (`left → -1`, `right → +1`) so row direction is data-driven from `content.ts`, not hardcoded per row.
- Media uses `<picture>` (WebP `srcSet` + sized fallback) for images and a `<video>` (muted/loop/playsInline/poster) for the WIP row; the CSS module hides `video.media` entirely under reduced motion so only the poster's meaning remains.
- The 3D tilt is a `useTilt()` hook writing `--rx`/`--ry` CSS variables on `pointermove`; it early-returns unless `pointerType === "mouse"` and motion is allowed, so touch and reduced-motion users get a flat card with zero handlers firing.
- The View-button wipe guards modified clicks (`metaKey`/`ctrlKey`/`shiftKey`/middle-click) and reduced motion before calling `preventDefault()`, so "open in new tab" and keyboard users keep native navigation; the orange wipe only plays for a plain left-click with motion enabled, then `location.assign()`.

```tsx
// Core of the shipped per-row scrub (see Projects.tsx for the full component):
useGSAP(
  () => {
    if (prefersReducedMotion()) return; // rest state, no triggers
    const mm = gsap.matchMedia();
    mm.add(
      { isCompact: "(max-width:768px)", isWide: "(min-width:769px)" },
      (ctx) => {
        const drift = (ctx.conditions as { isCompact: boolean }).isCompact
          ? 4
          : 8;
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
    return () => mm.revert();
  },
  { scope: rowRef },
);
```

**Row-specific content (verbatim from build guide §6.3 — do not invent claims):**

- **Row 1 — Osteóplus (flagship, image-left):** "From medical repository to Action Dashboard — a senior-friendly rehab PWA." Chips: WCAG 2.2 AA · 48/56px targets · ES/EN · North Star: Weekly Adherence Rate · 39 components / 442 variants. Buttons: **View case study** → `case-study-osteoplus.vercel.app` · muted **Live product** → `osteoplus-v2-9.vercel.app/es`. Project teal `#14B8A6`, framed **inside** the glass card only.
- **Row 2 — Atlan Performance (image-right):** eyebrow `SPORTS · ENDURANCE TELEMETRY · 2026`; `heading/h3` "Liquid Precision & The Quiet Sage — an offline-first coaching PWA for executive endurance athletes." Chips: Offline-first PWA · Bilingual ES/EN · Wet-mode legibility · Self-initiated concept. Buttons: **View case study** → `https://case-study-atlan.vercel.app/` · muted **Live product** → `https://atlan-performance.vercel.app/`. Case-study deep-ocean `#061A26`, product teal `#0E8A9A` — both inside glass.
- **Row 3 — Endurance Coach (image-left, WIP):** greeked teaser video (asset 05), **zero feature claims**, "Notify me" mailto → `erbonilla@outlook.com`. Video: muted, loop, playsinline, poster set, **hidden under reduced motion**.

**"Wet mode" easter-egg (optional, Tier 1):** as Row 2 (Atlan) centers, allow the section to opt into `data-canvas="brand"`? **No** — keep neutral; instead let the Atlan card's internal glass tint toward `#061A26` via a scoped CSS var. Orange stays signal.

---

### 2.7 Contact — `components/sections/Contact.tsx` — ✅ SHIPPED

**Role:** the close. Big statement + primary action.

> **Shipped as two files**, typechecked clean under `strict: true`: `Contact.tsx` + `Contact.module.css`. The statement is an `<h2>` (Hero keeps the only `<h1>`), char-split with the same aria-label/aria-hidden pattern; the orange dot on the primary action is the one sanctioned expressive-orange moment.

| Field       | Spec                                                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| Target(s)   | "LET'S BUILD SOMETHING HEALTHY." char-split, action row (mailto primary, LinkedIn, Resume EN, CV ES), availability line |
| Type        | char entrance (yPercent + fade), then a **single orange CTA breath**                                                    |
| Properties  | chars `yPercent` + `opacity`; CTA dot `scale` micro-pulse                                                               |
| Duration    | chars `0.6`; CTA pulse `0.6` (`duration/expressive`)                                                                    |
| Easing      | `EASE.expressive`; pulse `EASE.standard`                                                                                |
| Stagger     | chars `0.02`                                                                                                            |
| Callbacks   | `start: "top 80%", once: true`; `split.revert()` on cleanup                                                             |
| Repeat/yoyo | CTA pulse: **yoyo, repeat 1** (one breath, then rests — a loop would break "signal not decoration")                     |

**As shipped:** primary mailto → `erbonilla@outlook.com`; secondary LinkedIn `linkedin.com/in/edgarbonillag`, Resume EN, CV ES (real `<a download>`). Availability: "Remote-ready · Costa Rica (GMT-6) · ES/EN". **Phone is absent from the page** — it lives only on the resume PDFs (build guide §6.4), verified by the build check. Under reduced motion the entrance and the breath are skipped; the statement and actions render at rest.

---

## 3. Reusable motion recipes

### 3.1 Section crossfade between chapters (global) — ✅ SHIPPED

A thin fixed overlay (`neutral/950`) ramps `opacity 0 → 0.4 → 0` across each section seam, scrubbed, so chapters dissolve rather than cut. Pointer-events none. Disabled under reduced motion.

> **Shipped** as `initSectionCrossfade()` in `lib/motion.ts`, fired by `initMotion()` (so the Loader owns it). The fixed `#seam-overlay` element is rendered once in `page.tsx` and styled in `globals.css`; the driver attaches a scrubbed timeline to each `main > section`. If the overlay element is absent the driver is a no-op.

```ts
gsap
  .timeline({
    scrollTrigger: {
      trigger: section,
      start: "bottom 60%",
      end: "bottom 20%",
      scrub: true,
    },
  })
  .to(seamOverlay, { autoAlpha: 0.4, ease: "none" })
  .to(seamOverlay, { autoAlpha: 0, ease: "none" });
```

### 3.2 Text-fill left→right / top→bottom (Intro, Loader rule, headings)

Mask a duplicate of the text and reveal via `clip-path` or `background-size`, scrubbed:

```css
.fill {
  background: linear-gradient(var(--text-default) 0 0) left / var(--fill, 0%)
    100% no-repeat;
  -webkit-background-clip: text;
  background-clip: text;
  color: color-mix(in srgb, var(--text-default) 22%, transparent);
}
```

```ts
gsap.to(el, {
  "--fill": "100%",
  ease: "none",
  scrollTrigger: { trigger: el, start: "top 85%", end: "top 45%", scrub: 0.6 },
});
```

Swap gradient direction to `top` for top→bottom. Under reduced motion: set `--fill:100%` statically.

### 3.3 Cinematic 3D tilt (CSS-var pointer reaction, no animation loop)

```css
.tilt {
  transform: perspective(900px) rotateX(var(--ry, 0deg))
    rotateY(var(--rx, 0deg));
  transform-style: preserve-3d;
  transition: transform var(--duration-transition, 300ms)
    var(--easing-expressive);
}
@media (hover: none) {
  .tilt {
    transform: none;
  }
} /* touch: off */
@media (prefers-reduced-motion: reduce) {
  .tilt {
    transform: none;
    transition: none;
  }
}
```

```ts
el.addEventListener("pointermove", (e) => {
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5,
    y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--rx", `${x * 12}deg`); // ±6°
  el.style.setProperty("--ry", `${-y * 12}deg`);
});
el.addEventListener("pointerleave", () => {
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
});
```

Applied to: Hero word-block (±6°), each gallery media card (±5°). Pure CSS transition handles smoothing — no rAF, zero JS-animation cost.

### 3.4 Three.js depth accent (Tier 3 — gated, post-launch)

```tsx
// Lazy, never in the initial bundle; mounts behind the loader, after first paint.
const Depth = dynamic(() => import("@/components/three/DepthField"), {
  ssr: false,
  loading: () => null,
});
// Render only if: not reduced motion, pointer:fine, deviceMemory >= 4, and after loader onComplete.
```

Scope it to **one** subtle particle/displacement plane behind the Hero or as the loader's core, `<= 60fps` capped, disposed on unmount. If it cannot stay within budget + LCP, it does not ship. This is an enhancement, not a dependency.

---

## 4. Performance & accessibility gates (every section must pass)

| Gate             | Bar                                                                                         | Source                |
| ---------------- | ------------------------------------------------------------------------------------------- | --------------------- |
| JS budget        | ≤ 250KB gz total; first-load `/` ≤ 160KB before sections                                    | setup §11, guide §7   |
| LCP              | < 2.5s mid-range mobile                                                                     | setup §1              |
| Frame rate       | ≥ 55fps at 4× CPU throttle during scrub                                                     | guide §10             |
| Properties       | transform + opacity (+ CSS var color) only; no layout thrash                                | guide §7              |
| Reduced motion   | every entrance → final state; scrubs static; crossfade → static orange at 50%; video hidden | guide §7, override    |
| View button      | works with JS off (real `<a>`); wipe is progressive enhancement                             | guide §10             |
| Color discipline | orange = signal only; teals only inside glass cards; canvas stays `#050505`                 | override §1, guide §5 |
| Focus            | visible `border/focus` ring on every control; tilt/crossfade reachable by keyboard          | design system §22     |
| Contrast         | `#FAFAFA`/`#A3A3A3`/`#FF4F18` on `#050505` all ≥ AA                                         | override §4           |
| One `h1`         | Hero only; heading order preserved                                                          | guide §6              |
| Claims           | every gallery claim traces to content.ts → resume/case-study sources                        | guide check 13        |

---

## 4A. Shipped files & profiling harness

### 4A.1 File manifest (drop-in, paths match setup §4)

| File                                   | Status  | Purpose                                                                                                                                  |
| -------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/gsap.ts`                      | shipped | Single registration point; token-mapped `EASE`/`DUR`; `prefersReducedMotion()`.                                                          |
| `src/lib/content.ts`                   | shipped | Claim-audited source of truth for the three gallery rows.                                                                                |
| `src/lib/motion.ts`                    | shipped | Global drivers: `initParallax()`, `initScrollTint()`, `initSectionCrossfade()`, once-only `initMotion()`. Called by `Loader.onComplete`. |
| `src/components/sections/Loader.tsx`   | shipped | Curtain timeline, scroll lock, RM bypass, orchestrates `initMotion()`.                                                                   |
| `src/styles/Loader.module.css`         | shipped | Full-bleed overlay, star mark, orange progress rule.                                                                                     |
| `src/components/sections/Intro.tsx`    | shipped | Text-fill bridge line, scrub-driven `--fill`, brief pin, RM static.                                                                      |
| `src/styles/Intro.module.css`          | shipped | Background-clip text fill, fluid Syne clamp.                                                                                             |
| `src/components/sections/Hero.tsx`     | shipped | The only `h1`; char-split masked entrance, sub-row, CSS pointer-tilt.                                                                    |
| `src/styles/Hero.module.css`           | shipped | Fluid display clamp, line masking, tilt transform, ambient layer.                                                                        |
| `src/components/sections/About.tsx`    | shipped | Portrait crossfade, reveals, resume downloads.                                                                                           |
| `src/styles/About.module.css`          | shipped | About styling; stacked pixel-aligned portrait frames.                                                                                    |
| `src/components/sections/Mvp.tsx`      | shipped | Method beat; rule-draw + staggered columns, parallax depth.                                                                              |
| `src/styles/Mvp.module.css`            | shipped | Heading + 3-column grid + drawing hairline rules.                                                                                        |
| `src/components/sections/Projects.tsx` | shipped | Scrub gallery — rows, media, buttons, tilt, View-wipe.                                                                                   |
| `src/styles/Projects.module.css`       | shipped | Gallery styling; glass, contained project hue, RM collapse.                                                                              |
| `src/components/sections/Contact.tsx`  | shipped | Char-split close, single orange CTA breath, action row (phone off-page).                                                                 |
| `src/styles/Contact.module.css`        | shipped | Display statement, primary mailto w/ orange dot, secondary links.                                                                        |
| `src/styles/tokens.css`                | shipped | Design-system §31 tokens with override.1 dark-mode applied.                                                                              |
| `src/app/globals.css`                  | shipped | Reset, focus ring, scroll-tint + seam overlays, RM guard.                                                                                |
| `src/app/layout.tsx`                   | shipped | `next/font` Syne + Inter, dark-theme root, metadata.                                                                                     |
| `src/app/page.tsx`                     | shipped | Mounts the **complete page** Loader → Intro → Hero → About → MVP → Projects → Contact, plus the seam overlay.                            |

**Page status: complete.** All seven sections (§2.1–§2.7) and the global recipes (parallax §1.2, scroll-tint §1.3, section crossfade §3.1, text-fill §3.2, CSS tilt §3.3) are shipped and orchestrated. What remains is **content wiring and verification**, not new motion: composite the gallery assets into `public/assets/`, run the build-guide checks 1–16 and override QA 1–8, and confirm the JS-budget/LCP gates against a real build. Tier 2 (Lenis) and Tier 3 (Three.js) remain deliberately deferred per §0.

> **Architecture note:** the temporary `HarnessMotion.tsx` from motion.3 was retired in motion.4. The global drivers (parallax, scroll-tint, section crossfade) live in `lib/motion.ts` and are fired once by the Loader's `onComplete` — the orchestration the spec always called for.

### 4A.2 How to run & verify

`page.tsx` mounts the complete page. The Loader lifts, fires `initMotion()`, and the seven sections behave as they will in production.

1. Drop the files at the paths above; ensure `gsap`, `@gsap/react` are installed and the `@/*` alias is set (setup §3).
2. Place real exports in `public/assets/` — the composited gallery WebP/AVIF (build guide §8), the WIP teaser video + poster, and the two portraits `me-grayscale.png` / `me-orange.png`, plus the two resume PDFs. Until then, media slots render empty but motion still runs.
3. `pnpm dev`. Watch the **Loader curtain** lift (font swap masked behind it), the **Intro** line fill on scroll, the **Hero** char-split entrance, then chapter seams **dissolve** between sections.
4. DevTools → Performance, **4× CPU throttle**, scroll Row 1 of the gallery. Target ≥ 55fps during the scrub. Confirm only `transform`/`opacity` repaint in the Rendering panel.
5. Toggle **prefers-reduced-motion: reduce**: the curtain vanishes instantly (no scroll lock), the Intro line is fully filled (no pin), every entrance snaps to final state, scrubs are static, the WIP video is hidden, the About portrait reveals orange at 50% scroll, and the Contact breath does not play.
6. Tab through the whole page: exactly one `h1` (Hero), heading order Intro→Contact preserved, every control shows the orange focus ring, both resume links and the mailto are keyboard-operable, and the phone number appears **nowhere** on the page (resume PDFs only). The View button navigates natively under reduced motion and plays the wipe otherwise.

---

## 5. Build order (motion layer, slots into build-guide §11 step 4)

2. Loader curtain → fires `initMotion()` on complete — **shipped** as `Loader.tsx`, `Loader.module.css`, `lib/motion.ts`.
3. Hero char-split entrance + CSS tilt (the 0–5s hit) — **shipped** as `Hero.tsx`, `Hero.module.css`.
4. About portrait crossfade (hover+focus, RM static) + staggered reveals — **shipped** as `About.tsx`, `About.module.css`.
5. Intro text-fill + MVP rule-draws — **shipped** as `Intro.tsx`/`Intro.module.css`, `Mvp.tsx`/`Mvp.module.css`.
6. **Projects scrub gallery** (the signature) — **shipped** as `lib/gsap.ts`, `lib/content.ts`, `Projects.tsx`, `Projects.module.css`. Drop in, wire `content.ts` asset paths to your composited exports, validate 55fps at 4× throttle on Row 1, then confirm Rows 2–3.
7. Contact char entrance + single CTA breath — **shipped** as `Contact.tsx`, `Contact.module.css`.
8. Global section crossfade (§3.1) + scroll-tint (§1.3) — **shipped** in `lib/motion.ts` + `globals.css` seam overlay.
9. Run guide checks 1–16 + override QA 1–8; confirm budget/LCP.
10. **Only then** evaluate Tier 2 (Lenis) against real scroll feel; Tier 3 (Three.js) post-launch behind the loader.

---

## 6. Changelog

| Version  | Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| motion.1 | 2026-06-14 | Initial cinematic motion + scroll-choreography spec. Tiered GSAP-first/Lenis-gated/Three-deferred to fit the locked 250KB·LCP·reduced-motion contract. Section-by-section animation specs for Loader→Contact; reusable crossfade, text-fill, CSS 3D-tilt, parallax `data-speed`, and scroll-tied neutral color-shift recipes. Orange held as signal-only per override.1.                                                                                                                                                                                                                                                                                                                                                                      |
| motion.2 | 2026-06-14 | Projects scrub gallery (§2.6) promoted from spec to **shipped code**: `lib/gsap.ts`, `lib/content.ts`, `Projects.tsx`, `Projects.module.css` — typechecked clean under `strict: true`. Added matchMedia-based drift, data-driven row direction, `<picture>`/`<video>` media handling, `useTilt` hook, and guarded View-button wipe. §5 build order and notes updated accordingly.                                                                                                                                                                                                                                                                                                                                                             |
| motion.3 | 2026-06-14 | About section (§2.4) promoted to **shipped code**: `About.tsx`, `About.module.css` — portrait crossfade (hover+focus, lazy→eager preload, RM static reveal at 50% scroll), staggered reveals, resume `<a download>` links. Added a runnable **profiling harness** (§4A): `tokens.css` (§31 + override.1), `globals.css`, `layout.tsx`, `page.tsx`, `HarnessMotion.tsx` — mounts About + Projects in isolation for the 55fps/4×-throttle and reduced-motion checks. All files typecheck clean under `strict: true`. File manifest and build order updated.                                                                                                                                                                                     |
| motion.4 | 2026-06-14 | Loader (§2.1) and Hero (§2.3) promoted to **shipped code**: `Loader.tsx`/`Loader.module.css` (curtain with star mark + orange progress rule, scroll lock, scaleY wipe reveal, RM bypass) and `Hero.tsx`/`Hero.module.css` (the only `h1`, char-split masked entrance, CSS pointer-tilt ±6°, idle parallax). Extracted global drivers into `lib/motion.ts` (`initParallax`/`initScrollTint`/once-only `initMotion`) called by `Loader.onComplete`; **retired the temporary `HarnessMotion.tsx`** in favor of that real orchestration. Harness `page.tsx` now mounts the full chain Loader → Hero → About → Projects. All files typecheck clean under `strict: true`. Manifest, profiling steps, and build order updated.                       |
| motion.5 | 2026-06-14 | **Page complete.** Final three sections promoted to **shipped code**: `Intro.tsx`/`Intro.module.css` (text-fill bridge via `--fill` background-clip, brief pin), `Mvp.tsx`/`Mvp.module.css` (rule-draw + staggered method columns, parallax depth), `Contact.tsx`/`Contact.module.css` (char-split close, single orange CTA breath yoyo×1, phone off-page). Added `initSectionCrossfade()` to `lib/motion.ts` + `#seam-overlay` in `page.tsx`/`globals.css` (§3.1). `page.tsx` now mounts the complete spec-order page Loader → Intro → Hero → About → MVP → Projects → Contact. Verified single `h1`, heading order, and phone absence. All files typecheck clean under `strict: true`. Manifest, run/verify steps, and build order updated. |
