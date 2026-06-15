# Design System

## Overview

Vanguard is a premium, type-led portfolio system for Edgar Bonilla G. The canonical surface is a brand-orange full-bleed canvas with dark-glass panels, uppercase Syne display type, Inter body copy, tight 0-2px geometry, pill controls, and GSAP-powered scroll choreography.

## Source Of Truth

1. `docs/portfolio-premium-uiux-design-system.md` governs tokens, type styles, contrast pairs, component rules, and developer handoff.
2. `docs/vanguard-portfolio-setup-action-plan.md` governs the day-one scaffold and verification gate.
3. `CLAUDE.md` and `AGENTS.md` preserve agent-facing repository rules.

## Color

- Brand canvas: `#FF4F18`.
- Dark glass surface: `#050505`.
- Dark border: `#262626`.
- Muted text: `#A3A3A3`.
- Text on brand: `#000000`.
- Accent: `#A08C6C`.

Approved contrast pairs:

- `#FF4F18` on `#050505`.
- `#A3A3A3` on `#050505`.
- `#000000` on `#FF4F18`.

Components must consume semantic CSS custom properties only. Primitive tokens live in `src/styles/tokens.css`.

## Typography

- Display: Syne 700, uppercase, tight but not cramped.
- Body and UI: Inter 400 and 500.
- Fonts load only through `next/font/google`.
- The hero contains the only `h1`.

## Layout

The composition is full-bleed and type-led, with dark glass surfaces over the orange canvas. Page order is fixed: Loader, Intro, Hero, About, Mvp, Projects, Contact. `src/app/page.tsx` remains a server component; section components are client components.

## Components

Initial UI kit:

- Button.
- GlassCard.
- Tag.
- SplitHeading.

Use one CSS Module per component or section. Raw values in component CSS require a same-line `/* QA exception: reason */` comment.

## Motion

GSAP is imported and registered only through `src/lib/gsap.ts`. Every animation starts with the reduced-motion guard and animates transform and opacity only. Timing maps to the documented motion tokens: hover 0.1s, transition 0.3s, layout 0.6s, hero 1s.

## Assets

Required public assets live in `public/assets/` with fixed filenames. Originals may remain elsewhere, but public filenames must not be renamed once referenced.

## Quality Bar

Day-one setup must pass the six-check skeleton gate: build, fonts, tokens, assets, GSAP with reduced motion, and public deploy readiness. Section work must pass the recruiter-grade checks before being called ready.
