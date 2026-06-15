# AGENTS.md — Vanguard Portfolio

Guidance for Codex when working in this repository. Read this before editing,
then use the project docs as the source of truth when details conflict.

## What this project is

A single-page, type-led UI/UX portfolio for **Edgar Bonilla G. — UX/UI Designer ·
Accessible health · Wellness · Fitness · Endurance**. The audience is recruiters
and design leaders scanning in 30-60 seconds. The shipped visual world is
cinematic and restrained: charcoal canvas `#050505`, near-white type `#FAFAFA`,
orange `#FF4F18` as signal only, sharp 0-2px geometry, Syne 700 uppercase display,
Inter body, and GSAP scroll choreography.

## Authority chain (never invert it)

1. `docs/portfolio-premium-uiux-design-system.md` (alpha.1) — tokens, type,
   color, radius, motion primitives, and component rules.
2. `vanguard-neutral-canvas-override.md` (override.1) — charcoal canvas
   `#050505`, near-white text `#FAFAFA`, orange `#FF4F18` as **signal only**.
   If the standalone file is not present, follow the override as reflected in
   `CLAUDE.md`, `README.md`, `asset-generation-prompts.md`, and
   `src/styles/tokens.css`.
3. `portfolio-recruiter-grade-build-guide.md` (alpha.3) — section specs, copy,
   claims, asset manifest, links, and verification checks.
4. `portfolio-initial-project-setup.md` (setup.1) and
   `docs/vanguard-portfolio-setup-action-plan.md` (plan.1) — scaffold,
   tooling, day-one gate, and deploy alignment.
5. `vanguard-cinematic-motion-plan.md` (motion.5) — shipped motion layer,
   global drivers, and section choreography.

When a request conflicts with these documents, say so and point to the governing
section instead of silently diverging. When in doubt: design system wins on
visual decisions, neutral-canvas override wins on color environment, motion plan
wins on animation, build guide wins on copy and links.

## Commands

```bash
pnpm dev        # next dev --turbopack
pnpm build      # must pass before deploy; check first-load JS
pnpm lint
pnpm format     # prettier --write .
pnpm dlx vercel --prod
```

Package manager is **pnpm**. Never use npm or yarn.

## Context7

When library/API documentation, setup steps, or version-specific examples are
needed, use Context7 first and keep commands pnpm-compatible. This project has a
project-scoped Codex MCP config at `.codex/config.toml`; set
`CONTEXT7_API_KEY` before starting Codex so Context7 can authenticate.

## Stack (locked for v1 — do not propose alternatives)

- Next.js 15, App Router, TypeScript `strict: true`, `src/` dir, `@/*` import
  alias.
- **No Tailwind.** Plain CSS custom properties + CSS Modules. Utility classes
  invite raw values and break the token contract.
- GSAP 3.13+ via `@gsap/react` (`useGSAP`) with ScrollTrigger and SplitText.
- Native scroll in v1. No Lenis unless profiling proves native scrub jank.
- No Three.js in v1. Any future WebGL is post-launch, lazy-loaded, and budget
  gated.
- Fonts via `next/font/google` only: Syne 700 and Inter 400/500. No external
  font requests.
- Hosting: Vercel.

## Architecture

```txt
src/app/layout.tsx        fonts, metadata, <html lang="en" data-theme="dark">
src/app/page.tsx          SERVER component; fixed order:
                          Loader → Intro → Hero → About → Mvp → Projects → Contact
src/components/sections/  CLIENT components ("use client")
src/components/ui/        Button, GlassCard, Tag, SplitHeading
src/lib/gsap.ts           ONLY place gsap/plugins/useGSAP are imported & registered
src/lib/motion.ts         global parallax, scroll-tint, section-crossfade drivers
src/lib/content.ts        ONLY source of copy, claims, chips, and URLs
src/styles/tokens.css     ONLY place primitive tokens live
public/assets/            fixed filenames — never rename
```

- `<Hero />` contains the **only `h1`** on the page. Preserve heading order.
- `page.tsx` stays a server component; sections are client components.
- `Loader.onComplete` fires `initMotion()` once. Do not start global motion from
  individual components.
- `#seam-overlay` is the single fixed overlay used by the section-crossfade
  driver.

## Token & color rules (hard requirements)

- Components consume **semantic** tokens only: `--text-default`,
  `--surface-bg-canvas`, `--space-inset-xl`, `--radius-control-md`, etc.
  Primitives (`--color-brand-500`, `--size-3`, raw hex/px/ms) are referenced
  only inside `src/styles/tokens.css`.
- Any raw value in component CSS must carry `/* QA exception: <reason> */` on
  the same line. These are audited.
- Dark mode is canonical (`data-theme="dark"`): canvas = neutral 950 `#050505`,
  default text = neutral 50 `#FAFAFA`, muted text = neutral 400 `#A3A3A3`,
  borders = neutral 800/900, focus/CTA/active signal = brand 500 `#FF4F18`.
- Orange is **signal, not environment**. Use it for CTA, focus, active state, and
  expressive emphasis. Do not return to an orange full-bleed canvas unless a
  documented section explicitly opts into `data-canvas="brand"`.
- Project teals (`#14B8A6`, `#0E8A9A`, `#061A26`) appear only inside composited
  project screenshots or glass cards, never on the page canvas.
- Approved contrast pairs include `#FAFAFA` on `#050505`, `#FF4F18` on
  `#050505`, `#A3A3A3` on `#050505`, and `#000000` on `#FF4F18`. Check any new
  text/background pair against WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text
  and UI.

## Content & claim rules

- All copy, claims, chips, and URLs come from `src/lib/content.ts`. Never
  hardcode claims or links in components.
- Every claim must trace to the resume or a published case study.
- Verified public project URLs:
  - `https://case-study-osteoplus.vercel.app`
  - `https://osteoplus-v2-9.vercel.app/es`
  - `https://case-study-atlan.vercel.app/`
  - `https://atlan-performance.vercel.app/`
- The deprecated Atlan preview URL must appear **nowhere** in the codebase.
- **Endurance Coach is WIP:** zero UI/feature claims. Its row uses the greeked
  teaser video/poster and a "Notify me" mailto to `erbonilla@outlook.com` only.
- Contact paths: email `erbonilla@outlook.com`,
  `linkedin.com/in/edgarbonillag`, resume PDFs at
  `/assets/edgar-bonilla-resume.pdf` (EN) and
  `/assets/edgar-bonilla-resume-es.pdf` (ES) as real `<a download>` links.
  **Phone number never appears on the page** — PDFs only.

## Motion rules

- Components import `gsap`, plugins, `useGSAP`, timing/ease constants, and
  `prefersReducedMotion()` from `@/lib/gsap` only. Never import from `gsap`
  directly outside `src/lib/gsap.ts`.
- Use `useGSAP({ scope })` for section timelines; it handles StrictMode cleanup.
- Every animation starts with `if (prefersReducedMotion()) return;` and has a
  fully readable static fallback.
- Animate transform and opacity only, plus CSS custom properties for scroll-tied
  neutral tints. No layout-thrashing properties.
- Global motion drivers live in `@/lib/motion.ts`: parallax via `[data-speed]`,
  scroll tint via `--scroll-tint`, and section crossfade via `#seam-overlay`.
- Timing maps to tokens: hover 0.1s, transition 0.3s, layout 0.6s, slow 0.8s,
  hero 1s. Use the documented GSAP fallbacks (`expo.out`, `power4.out`,
  `none`) from `@/lib/gsap`.
- Split-text headings: real text gets `aria-label`; animated spans get
  `aria-hidden="true"`.

## Accessibility (WCAG 2.2 AA)

- Keep the global `:focus-visible` ring (`--stroke-width-focus` +
  `--border-focus`); never remove outlines.
- Honor `prefers-reduced-motion` everywhere: loader disappears instantly, Intro
  line is fully filled, entrances render final state, scrubs become static, WIP
  video hides, About portrait reveals orange statically at 50% scroll, Contact
  breath does not play.
- Icon-only controls require `aria-label`. Status is never communicated by color
  alone.
- Decorative media (`me-orange.png`, teaser video, dividers, overlays) is hidden
  from assistive tech; the portrait pair uses one combined meaningful alt.
- Keyboard test the whole page: resume links, mailto, project links, and view
  buttons must remain operable.

## Performance budgets

- Total JS ≤ **250 KB gz**; first-load `/` ≤ **160 KB gz** before section growth.
- LCP < 2.5s on mid-range mobile.
- ≥55fps scroll at 4× CPU throttle, especially the Projects scrub gallery.
- Lighthouse: ≥95 performance / 100 accessibility on the skeleton.
- Images: WebP/AVIF where possible, explicit width/height via `next/image`, no
  layout shift. Video is muted, looped, playsinline, has a poster, and is hidden
  under reduced motion.

## Assets

Fixed names in `public/assets/` are part of the contract:

- `asset-01-osteoplus-wide-duo.webp` plus `.png` fallback
- `asset-02-osteoplus-closeup-cta.webp` plus `.png` fallback when wired
- `asset-03-atlan-wide-hero.webp` plus `.png` fallback
- `asset-04-atlan-closeup-mobile.webp` plus `.png` fallback when wired
- `asset-05-endurance-coach-teaser-video.webm` plus `.mp4`
- `asset-05-endurance-coach-teaser-poster.jpg`
- `me-grayscale.png`, `me-orange.png`, `hero-photo.jpg`
- `edgar-bonilla-resume.pdf`, `edgar-bonilla-resume-es.pdf`

Do not rename these. Assets 01-04 are premium charcoal frames with real product
screenshots composited in post; never ask an image model to invent fake product
UI. `hero-photo.jpg` is **not** used in the hero — the hero is typographic. The
portrait pair powers About and must remain pixel-aligned.

## Deploy rules

- Vercel **Deployment Protection must stay OFF for Production**.
- `portfolio-uiux-smoky.vercel.app` (printed on both resumes) must serve this
  build or 308-redirect to it. Resume and live site must never diverge.
- `pnpm build` passes before every deploy.
- Production URL must open in an incognito window with no Vercel auth wall.

## Definition of done

Day-one work passes the 6-check skeleton gate: build size, fonts, tokens, assets,
GSAP + reduced motion, and public deploy. Section/feature work passes the build
guide checks 1-16 plus override QA 1-8 before being called recruiter-ready:
responsive behavior, 55fps scroll, reduced motion, contrast/focus,
headings/landmarks, link integrity, claim audit, asset consistency, resume URL
parity, and PDF hygiene.

## Never do

- Add Tailwind, Lenis, Three.js, a CMS, or light mode in v1 without the documented
  profiling/launch decision.
- Use primitive tokens or raw values in components without a same-line QA
  exception.
- Hardcode copy, claims, chips, or URLs outside `src/lib/content.ts`.
- Add a second `h1`, remove focus outlines, or skip reduced-motion fallbacks.
- Reintroduce orange as the default canvas.
- Put project teals on the canvas.
- Link the deprecated Atlan preview URL or claim anything about Endurance Coach.
- Put the phone number on the page, or put photography in the hero.
- Rename anything in `public/assets/`.
