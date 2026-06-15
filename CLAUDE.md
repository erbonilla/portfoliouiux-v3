# CLAUDE.md — Vanguard Portfolio

Guidance for AI coding assistants (Claude Code, Cursor) working in this repo.
Read this before editing. The authority documents in the project root override
anything here on conflict.

---

## What this is

Edgar Bonilla G.'s personal UI/UX portfolio — a single type-heavy landing page
with GSAP scroll choreography, built for recruiters scanning in 30–60 seconds.
Next.js 15 (App Router) + TypeScript + GSAP, plain CSS custom properties, no
Tailwind. Deployed on Vercel.

## Authority chain (do not override upstream)

1. `portfolio-premium-uiux-design-system.md` (alpha.1) — tokens, type, color, radius, motion.
2. `vanguard-neutral-canvas-override.md` (override.1) — charcoal canvas `#050505`, near-white text `#FAFAFA`, orange `#FF4F18` as **signal only**.
3. `portfolio-recruiter-grade-build-guide.md` (alpha.3) — section specs, asset manifest, verification checks.
4. `portfolio-initial-project-setup.md` (setup.1) — framework, scaffold, tooling.
5. `vanguard-cinematic-motion-plan.md` (motion.5) — the shipped motion layer, section by section.

When in doubt, the design system wins on visual decisions; the motion plan wins
on animation; the build guide wins on copy and links.

## Tech stack

- **Next.js 15** App Router, TypeScript `strict: true`, `src/` dir, `@/*` alias.
- **GSAP 3.13+** via `@gsap/react` (`useGSAP`). Plugins: ScrollTrigger, SplitText.
- **Styling:** plain CSS custom properties + CSS Modules per component. **No Tailwind** (the system mandates semantic tokens; utility classes invite raw values).
- **Fonts:** `next/font` — Syne 700 (display), Inter 400/500 (body).
- **Package manager:** pnpm. **Hosting:** Vercel.

## Non-negotiable house rules

1. **Semantic tokens only in components.** Use `--text-default`, `--surface-bg-canvas`, `--space-inset-xl`, etc. Primitives (raw hex/px) live only in `src/styles/tokens.css`. Any raw value in a component needs a `/* QA exception: reason */` comment.
2. **Orange `#FF4F18` is signal, not environment.** CTA, focus, active, expressive emphasis. The canvas stays charcoal `#050505`. Project teals (`#14B8A6`, `#0E8A9A`, `#061A26`) appear **only inside glass cards**, never on the canvas.
3. **Import GSAP from `@/lib/gsap`**, never from `gsap` directly in components. That file is the single registration point and exports token-mapped `EASE`/`DUR` and `prefersReducedMotion()`.
4. **Global motion drivers live in `@/lib/motion.ts`** and are fired once by `Loader.onComplete` (`initMotion()`). Don't fire them from components.
5. **One `<h1>`** on the page — the Hero. Everything else is `<h2>`/`<h3>`. Preserve heading order.
6. **`prefers-reduced-motion` is honored everywhere.** Every entrance must render its final state instantly; scrubs become static; the WIP video hides; the About portrait reveals orange statically at 50% scroll. Never ship an animation without its reduced-motion branch.
7. **Animate transform + opacity only** (plus CSS-variable color for scroll-tied tints). No layout-triggering properties — it breaks the 55fps-at-4×-throttle gate.
8. **Gallery copy lives in `@/lib/content.ts`** — the claim-audited source of truth. Every claim must trace to the resume or a published case study (build guide check 13). **Zero feature claims** about the WIP Endurance Coach row.
9. **Phone number never appears on the page** — resume PDFs only (build guide §6.4).

## Project structure

```
src/
  app/          layout.tsx · page.tsx · globals.css
  components/sections/   Loader Intro Hero About Mvp Projects Contact
  lib/          gsap.ts (registration) · motion.ts (drivers) · content.ts (copy)
  styles/       tokens.css · *.module.css (one per section)
public/assets/  images, video, portraits, resume PDFs (see build guide §8)
```

Page order is fixed: **Loader → Intro → Hero → About → MVP → Projects → Contact**.

## Commands

```bash
pnpm dev        # local dev (Turbopack)
pnpm build      # production build — must pass before deploy; check first-load JS
pnpm lint
pnpm format
```

## Performance gates (every change must hold these)

- JS budget **≤ 250KB gz** total; first-load `/` ≤ 160KB before sections.
- **LCP < 2.5s** on mid-range mobile.
- **≥ 55fps** at 4× CPU throttle during scrub.
- Lighthouse **≥ 95 performance / 100 accessibility** on the skeleton.

## Deferred — do not add without a profiling/launch decision

- **Lenis** smooth scroll (Tier 2): only if native scrub feels stepped after profiling.
- **Three.js** depth (Tier 3): post-launch, lazy behind the loader, never blocking the 0–5s window or the budget.
- **Tailwind, CMS, light mode**: out of scope for v1 (light-mode tokens exist but dark is canonical).

## When editing

- Adding a section? Match the `"use client"` + `useGSAP({ scope: ref })` pattern, add a reduced-motion branch, and a CSS Module using semantic tokens.
- Changing copy in the gallery? Edit `content.ts`, not the component, and keep it traceable to a source.
- Touching tokens? Edit `tokens.css` only; never hardcode the resolved value downstream.
- Before deploy: run build-guide checks 1–16 and override QA 1–8. Confirm the resume URL `portfolio-uiux-smoky.vercel.app` serves this build (or redirects to it) — resume and live site must never diverge.
