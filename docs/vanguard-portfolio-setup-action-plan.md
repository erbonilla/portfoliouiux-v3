# Vanguard Portfolio — Initial Project Setup: Action Plan

**Version:** plan.1 · 2026-06-12
**Project:** Personal UI/UX portfolio — accessible health, wellness, fitness & endurance case studies
**Owner:** Edgar Bonilla G. — UX/UI Designer · Zarcero, Costa Rica · Remote-ready · ES/EN
**Stack (locked):** Next.js 15 (App Router) + TypeScript + GSAP via `@gsap/react` + plain CSS custom properties · pnpm · Vercel
**Authority chain:** `portfolio-premium-uiux-design-system.md` (Vanguard alpha.1) governs all visual tokens → `portfolio-recruiter-grade-build-guide.md` (alpha.3) governs content, sections, and claims → this plan executes day-one setup. Never override upstream documents from here.

**Goal of this plan:** go from an empty folder to a **deployed, public, token-wired skeleton** in one working session (~3–4 hours), so every later session builds sections instead of plumbing.

---

## Phase overview

| Phase | Outcome                                                      | Est. time |
| ----: | ------------------------------------------------------------ | --------: |
|     0 | Environment verified                                         |    10 min |
|     1 | Repo scaffolded (Next 15 + GSAP)                             |    10 min |
|     2 | Folder structure + assets in place                           |    20 min |
|     3 | Vanguard token contract wired (`tokens.css` + `globals.css`) |    40 min |
|     4 | Syne/Inter self-hosted via `next/font`; metadata set         |    15 min |
|     5 | GSAP foundation (`lib/gsap.ts`) + proof component            |    30 min |
|     6 | Page skeleton + `lib/content.ts` (single source of copy)     |    30 min |
|     7 | Quality tooling (scripts, Prettier, ESLint)                  |    10 min |
|     8 | First production deploy on Vercel + domain alignment         |    20 min |
|     9 | Day-one verification gate (6 checks)                         |    20 min |

---

## Phase 0 — Prerequisites

Verify each tool before scaffolding. Fix versions first; everything downstream assumes them.

```bash
node -v        # must be ≥ 20.9 LTS
corepack enable && pnpm -v   # pnpm ≥ 9
git -v         # any recent
pnpm dlx vercel -v           # optional — Vercel dashboard works too
```

**Also confirm now (blockers if missing):**

1. All asset files exist locally with their **exact** final names (see Phase 2 manifest). The build guide's links assume these names — renaming later breaks §8/§10 checks.
2. You can sign in to the Vercel account that owns `portfolio-uiux-smoky.vercel.app` (the URL printed on both resumes). Phase 8 depends on it.

**Acceptance:** all version checks pass; assets and Vercel access confirmed.

---

## Phase 1 — Scaffold

```bash
pnpm create next-app@latest vanguard-portfolio \
  --typescript --app --eslint --no-tailwind --src-dir --import-alias "@/*"
cd vanguard-portfolio
pnpm add gsap @gsap/react
pnpm add -D prettier
git init && git add -A && git commit -m "chore: scaffold next 15 + gsap"
```

When prompted **"Turn on Turbopack for next dev?" → Yes.**

**Why `--no-tailwind` is deliberate:** the Vanguard system's developer-handoff contract (system §31) is CSS custom properties consumed semantically. Utility classes invite raw values, which violates the system's "semantic before specific" rule and would fail the build guide's claim/token audits (checks 13–14). Plain CSS + CSS Modules per component is the styling model for v1.

**Acceptance:** `pnpm dev` boots the default app; initial commit exists.

---

## Phase 2 — Project structure & assets

Create the skeleton now, fill later. Empty placeholder files are fine — the structure is the contract.

```txt
src/
  app/
    layout.tsx          fonts, metadata, <html data-theme="dark">
    page.tsx            single page: section components in order
    globals.css         imports tokens.css; base reset; focus ring
  components/
    sections/           Loader.tsx Intro.tsx Hero.tsx About.tsx
                        Mvp.tsx Projects.tsx Contact.tsx
    ui/                 Button.tsx GlassCard.tsx Tag.tsx SplitHeading.tsx
  lib/
    gsap.ts             single GSAP registration point + reduced-motion guard
    content.ts          ALL verified copy/claims/URLs (build guide §2 & §6)
  styles/
    tokens.css          Vanguard custom properties (system §31)
public/
  assets/
```

Copy your existing files into `public/assets/` **with names unchanged**:

| File                                                        | Use                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------- |
| `asset-01-osteoplus-wide-duo.(png/webp)`                    | Osteóplus gallery media (wide)                          |
| `asset-02-osteoplus-closeup-cta.(png/webp)`                 | Osteóplus hover/secondary                               |
| `asset-03-atlan-wide-hero.(png/webp)`                       | Atlan gallery media (wide)                              |
| `asset-04-atlan-closeup-mobile.(png/webp)`                  | Atlan hover/secondary                                   |
| `asset-05-endurance-coach-teaser-video.(mp4/webm)` + poster | WIP card — muted, loop, playsinline                     |
| `me-grayscale.png` (1672×941)                               | About portrait, default state                           |
| `me-orange.png` (1672×941, pixel-aligned)                   | About portrait, hover/focus crossfade                   |
| `hero-photo.jpg` (1122×1402)                                | About secondary — **not** the hero (type-led hero rule) |
| `edgar-bonilla-resume.pdf`                                  | Resume EN download                                      |
| `edgar-bonilla-resume-es.pdf`                               | CV ES download                                          |

**Acceptance:** every file loads at `http://localhost:3000/assets/<name>`; both PDFs download.

---

## Phase 3 — Tokens: `src/styles/tokens.css`

This is the most important file of day one. Transcribe the design system's **§31 handoff block verbatim** as the base (primitives, light semantic aliases, `[data-theme="dark"]` overrides, radius-mode attributes), then add the day-one primitives below.

```css
:root {
  /* core primitives (system §31) */
  --color-brand-500: #ff4f18;
  --color-accent-500: #a08c6c;
  --color-neutral-950: #050505;
  --color-neutral-800: #262626;
  --color-neutral-400: #a3a3a3;
  --color-black: #000000;
  --color-white: #ffffff;

  /* day-one dimension/motion additions (setup §5) */
  --size-3: 12px;
  --size-4: 16px;
  --size-6: 24px;
  --size-8: 32px;
  --size-14: 56px;
  --radius-md: 2px;
  --radius-rounded-md: 4px;
  --radius-none-md: 0px;
  --radius-pill: 9999px;
  --stroke-width-default: 1px;
  --stroke-width-focus: 2px;
  --blur-glass: 4px;
  --duration-fast: 100ms;
  --duration-normal: 300ms;
  --duration-expressive: 600ms;
  --duration-slower: 1000ms;
  --easing-expressive: cubic-bezier(0.16, 1, 0.3, 1);

  /* light semantic aliases (system §31) */
  --surface-bg-canvas: var(--color-neutral-50);
  --surface-bg-default: var(--color-white);
  --surface-bg-brand: var(--color-brand-500);
  --text-default: var(--color-neutral-950);
  --text-muted: var(--color-neutral-600);
  --text-brand: var(--color-brand-700);
  --text-on-brand: var(--color-black);
  --border-default: var(--color-neutral-200);
  --border-focus: var(--color-brand-500);
  --space-inset-md: var(--size-3);
  --space-inset-xl: var(--size-6);
  --radius-control-md: var(--radius-md);
}

[data-theme="dark"] {
  --surface-bg-canvas: var(--color-brand-500); /* brand full-bleed canvas */
  --surface-bg-default: var(--color-neutral-950); /* dark glass surface */
  --surface-bg-subtle: var(--color-neutral-900);
  --surface-bg-muted: var(--color-neutral-800);
  --text-default: var(--color-brand-500);
  --text-muted: var(--color-neutral-400);
  --text-on-brand: var(--color-black);
  --border-default: var(--color-neutral-800);
  --border-focus: var(--color-brand-500);
}

[data-radius="rounded"] {
  --radius-control-md: var(--radius-rounded-md);
}
[data-radius="no-corner-radius"] {
  --radius-control-md: var(--radius-none-md);
}
```

(Extend with the full neutral/brand ramps and remaining semantic aliases from system §8/§15 as sections need them — don't pre-create unused tokens.)

`src/app/globals.css` baseline:

```css
html {
  color-scheme: dark;
}
body {
  background: var(--surface-bg-canvas);
  color: var(--text-default);
  font-family: var(--font-inter), system-ui, sans-serif;
  margin: 0;
}
:focus-visible {
  outline: var(--stroke-width-focus) solid var(--border-focus);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Two non-negotiable rules from now on:**

1. Components consume **semantic** tokens only (`--surface-bg-default`, `--text-brand`, `--space-inset-xl`). Primitives stay inside `tokens.css`.
2. Any raw value in component CSS must carry a `/* QA exception: reason */` comment — these are audited in build-guide checks 13–14.

**Acceptance:** dark canvas renders brand-orange `#FF4F18` with `#050505` available as the glass surface; DevTools computed styles on `<body>` show the custom properties resolving.

---

## Phase 4 — Fonts & root layout: `src/app/layout.tsx`

```tsx
import { Syne, Inter } from "next/font/google";
import "@/styles/tokens.css";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-syne",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title:
    "Edgar Bonilla G. — UI/UX Designer · Accessible Health, Wellness, Fitness & Endurance",
  description:
    "UI/UX case studies in healthcare, wellness, fitness and endurance — Osteóplus, Atlan Performance, and more. Remote-ready, bilingual ES/EN, Costa Rica.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${syne.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
```

Then map in `tokens.css`:

```css
:root {
  --font-family-heading: var(--font-syne);
  --font-family-body: var(--font-inter);
}
```

`next/font` self-hosts and preloads both families; the Loader section will mask any residual swap. Syne is loaded at weight 700 only (the system uses no other heading weight); Inter at 400/500.

**Acceptance:** Network panel shows **zero** external font requests; headings render Syne 700, body renders Inter.

---

## Phase 5 — GSAP foundation: `src/lib/gsap.ts`

One registration point. Components import from here — **never** from `gsap` directly. This centralizes the reduced-motion guard and avoids duplicate plugin registration.

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export const EASE_EXPRESSIVE = "expo.out"; // documented fallback for cubic-bezier(0.16,1,0.3,1)
export const DUR = { hover: 0.1, transition: 0.3, layout: 0.6, hero: 1 }; // mirrors motion tokens

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
```

Build one proof component now to validate the whole animation pipeline (and the React 18/19 StrictMode double-run trap, which `useGSAP` solves):

```tsx
"use client";
import { useRef } from "react";
import {
  gsap,
  SplitText,
  useGSAP,
  EASE_EXPRESSIVE,
  prefersReducedMotion,
} from "@/lib/gsap";

export function SplitHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = new SplitText(ref.current, {
        type: "lines,chars",
        linesClass: "mask",
      });
      gsap.from(split.chars, {
        yPercent: 110,
        rotate: 4,
        stagger: 0.02,
        duration: 0.6,
        ease: EASE_EXPRESSIVE,
        scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
      });
    },
    { scope: ref },
  );
  return (
    <h2 ref={ref} aria-label={children}>
      <span aria-hidden="true">{children}</span>
    </h2>
  );
}
```

**Conventions locked here:** section components are client components (`"use client"`); `page.tsx` stays a server component that composes them; animations use transform/opacity only; every timeline checks `prefersReducedMotion()` first.

**Acceptance:** `SplitHeading` animates on scroll in dev; with reduced-motion emulated (DevTools → Rendering), the text renders instantly and fully readable.

---

## Phase 6 — Page skeleton & content source of truth

### 6.1 `src/app/page.tsx`

```tsx
import { Loader } from "@/components/sections/Loader";
import { Intro } from "@/components/sections/Intro";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Mvp } from "@/components/sections/Mvp";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";

export default function Page() {
  return (
    <>
      <Loader />
      <main id="main">
        <Intro />
        <Hero /> {/* the only h1 on the page */}
        <About /> {/* portrait crossfade + resume EN/ES links */}
        <Mvp />
        <Projects /> {/* 3 rows; copy from lib/content.ts only */}
        <Contact />
      </main>
    </>
  );
}
```

Each section can be a stub (`export function Hero() { return <section>Hero</section>; }`) for now — the order and the single-`h1` rule are what matter today.

### 6.2 `src/lib/content.ts` — seed with **verified copy only**

Components never hardcode claims; this file is how the claim audit (build-guide check 13) stays passable. Seed it now with:

- **Identity:** name, role line `UI/UX DESIGNER · ACCESSIBLE HEALTH · WELLNESS · FITNESS · ENDURANCE · COSTA RICA · REMOTE-READY`, email `erbonilla@outlook.com`, LinkedIn `linkedin.com/in/edgarbonillag`. (Phone stays on the PDFs only — never on the page.)
- **The four public URLs:** Osteóplus case study `https://case-study-osteoplus.vercel.app` · Osteóplus product `https://osteoplus-v2-9.vercel.app/es` · Atlan case study `https://case-study-atlan.vercel.app/` · Atlan product `https://atlan-performance.vercel.app/`. The deprecated Atlan preview URL must appear **nowhere** in the codebase.
- **Project rows:** Osteóplus (flagship) and Atlan headlines/chips from build-guide §6.3; Endurance Coach as honest WIP — **zero feature claims**, "Notify me" mailto only.
- **Resume links:** `/assets/edgar-bonilla-resume.pdf` (EN) and `/assets/edgar-bonilla-resume-es.pdf` (ES), both as real `<a download>` targets.

**Acceptance:** grep for hardcoded URLs/claims in `components/` returns nothing; everything routes through `content.ts`.

---

## Phase 7 — Quality tooling

`package.json` scripts:

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "format": "prettier --write ."
  }
}
```

`.prettierrc` → `{ "singleQuote": false, "semi": true }` (match your other repos if they differ). Keep the ESLint defaults from `create-next-app`. Commit:

```bash
git add -A && git commit -m "feat: tokens, fonts, gsap foundation, page skeleton"
```

---

## Phase 8 — First deploy (day one, not at the end)

```bash
pnpm build          # must pass before the first deploy
pnpm dlx vercel     # link → new project "vanguard-portfolio" → preview deploy
pnpm dlx vercel --prod
```

Immediately in the Vercel dashboard:

1. **Deployment Protection → OFF for Production.** This exact setting is what 401-blocked the old Atlan preview — do not repeat it here.
2. **Domains:** the resumes print `portfolio-uiux-smoky.vercel.app`. Either assign that alias to this project or configure a 308 redirect from it. **Resume and live site must never diverge** (build-guide check 15).
3. Push the repo to **GitHub** and connect it, so every push produces a preview deploy.

**Acceptance:** production URL opens in an incognito window with no Vercel auth wall.

---

## Phase 9 — Day-one verification gate

Do not start building sections until all six pass:

|   # | Check        | Pass bar                                                                                                                        |
| --: | ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
|   1 | `pnpm build` | Zero errors; first-load JS for `/` ≤ 160 KB gz (headroom inside the 250 KB total budget for the GSAP-heavy sections to come)    |
|   2 | Fonts        | Syne/Inter self-hosted by `next/font`; no external font requests in the Network panel                                           |
|   3 | Tokens       | Computed styles on `<body>` show `--surface-bg-canvas` etc.; no raw hex in component CSS without a `/* QA exception */` comment |
|   4 | Assets       | All files load at `/assets/<name>`; both resume PDFs download                                                                   |
|   5 | GSAP         | `SplitHeading` animates on scroll; under emulated reduced motion, text renders instantly and fully                              |
|   6 | Deploy       | Production URL public; Lighthouse on the skeleton ≥ 95 performance / 100 accessibility                                          |

---

## What happens after this plan

Hand off to the build guide's §11 sequence: (1) composite the real screenshots into assets 01–04 and export WebP/AVIF; (2) build sections in order — Loader → Hero → About (portrait crossfade + resume links) → MVP → Projects gallery → Contact; (3) layer the GSAP scroll choreography; (4) run the full recruiter-grade checks 1–16; (5) confirm the resume-URL alias before sending any application.

---

## Decisions log (locked for v1)

| Decision                  | Choice                                                                             | Revisit when                        |
| ------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------- |
| Framework                 | Next.js 15, App Router, TypeScript                                                 | Never for v1                        |
| Styling                   | Plain CSS + Vanguard custom properties; CSS Modules per component; **no Tailwind** | If a second contributor joins       |
| Animation                 | GSAP 3.13+ via `@gsap/react`; native scroll (no Lenis)                             | Only if profiling shows scroll jank |
| 3D / WebGL                | None in v1                                                                         | Post-launch, behind the loader      |
| Theme                     | Dark canonical (brand canvas + glass); light deferred but token-supported          | When light mode is prioritized      |
| Package manager / hosting | pnpm / Vercel, protection off in prod, alias matched to resume URL                 | —                                   |
| CMS                       | None — content is code (`lib/content.ts`)                                          | When case-study pages multiply      |
