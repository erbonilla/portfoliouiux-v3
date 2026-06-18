# Vanguard Portfolio — Motion Layer (drop-in `src/`)

The complete cinematic motion layer for the Vanguard portfolio: seven sections
(Loader → Intro → Hero → About → MVP → Projects → Contact) plus the global
parallax, scroll-tint, and section-crossfade drivers. Plain CSS custom
properties, GSAP 3.13+ via `@gsap/react`, no Tailwind. Typechecks clean under
`strict: true`.

Full spec, section-by-section, lives in `vanguard-cinematic-motion-plan.md`
(motion.5).

---

## 1. What's in here

```
src/
  app/
    layout.tsx          next/font (Syne + Inter), dark-theme root, metadata
    page.tsx            mounts the full page in spec order + seam overlay
    globals.css         reset, focus ring, scroll-tint + seam overlays, RM guard
  components/sections/
    Loader.tsx          curtain: star mark, orange progress rule, scaleY wipe
    Intro.tsx           text-fill bridge line (--fill background-clip)
    Hero.tsx            the ONLY <h1>; char-split entrance + CSS pointer-tilt
    About.tsx           portrait crossfade (hover+focus), reveals, resume links
    Mvp.tsx             method beat: rule-draw + staggered columns
    Projects.tsx        the signature scrub gallery (3 rows)
    Contact.tsx         char-split close + single orange CTA breath
  lib/
    gsap.ts             single registration point; EASE/DUR; prefersReducedMotion
    motion.ts           global drivers; initMotion() fired by Loader.onComplete
    content.ts          claim-audited source of truth for the gallery rows
  styles/
    tokens.css          design-system §31 tokens + neutral-canvas override.1
    *.module.css        one CSS Module per section
```

These files assume a Next.js 15 App Router project scaffolded per
`portfolio-initial-project-setup.md` (setup.1). If you already ran that setup,
copy `src/` over the generated one.

---

## 2. Install

Prerequisites: Node ≥ 20.9 LTS, pnpm ≥ 9.

```bash
# from your project root (Next.js 15 App Router, --src-dir, @/* alias)
pnpm add gsap @gsap/react
```

> **SplitText note:** `gsap/SplitText` is part of GSAP's standard distribution as
> of 3.13 (it was a Club plugin before). If your `gsap` version predates 3.13,
> upgrade — `Hero.tsx` and `Contact.tsx` import `SplitText` from `gsap/SplitText`.

Then copy this `src/` into your project (it expects the `@/*` import alias →
`./src/*`, already set by `create-next-app --import-alias "@/*"`).

---

## 3. Assets — required before media renders

Place these in `public/assets/` (names are referenced verbatim by
`lib/content.ts` and the section components; see build guide §8):

| File                                                    | Used by         | Notes                                              |
| ------------------------------------------------------- | --------------- | -------------------------------------------------- |
| `asset-01-osteoplus-wide-duo.webp` (+ `.png` fallback)  | Projects Row 1  | composited real screens                            |
| `asset-03-atlan-wide-hero.webp` (+ `.png` fallback)     | Projects Row 2  | composited real screens                            |
| `asset-05-endurance-coach-teaser-video.webm` (+ `.mp4`) | Projects Row 3  | muted/loop/playsinline                             |
| `asset-05-endurance-coach-teaser-poster.jpg`            | Projects Row 3  | video poster, carries meaning under reduced motion |
| `me-grayscale.png`                                      | About           | portrait default frame, 1672×941                   |
| `me-orange.png`                                         | About           | portrait hover/focus frame, pixel-aligned 1672×941 |
| `edgar-bonilla-resume.pdf`                              | About + Contact | EN, `<a download>`                                 |
| `edgar-bonilla-resume-es.pdf`                           | About + Contact | ES, `<a download>`                                 |

Until these exist the page runs and all motion fires — the media slots just
render empty. To swap any path, edit `lib/content.ts` (gallery) or the relevant
section component (portraits/resumes); nothing is hardcoded across multiple
files.

---

## 4. Run

```bash
pnpm dev      # http://localhost:3000
```

On first load you should see: the **Loader curtain** lift (masking the font
swap), the **Intro** line fill as you scroll, the **Hero** name char-split in,
and chapter seams **dissolve** between sections.

---

## 5. Verify (the checks static typechecking can't cover)

1. **Performance** — DevTools → Performance, enable **4× CPU throttle**, scroll
   Projects Row 1. Target **≥ 55fps** during the scrub. In the Rendering panel,
   confirm only `transform`/`opacity` repaint (no layout thrash).
2. **Reduced motion** — DevTools → Rendering → emulate
   `prefers-reduced-motion: reduce`. Expect: curtain gone instantly (no scroll
   lock), Intro line fully filled (no pin), every entrance at final state,
   scrubs static, WIP video hidden, About portrait reveals orange at 50% scroll,
   Contact breath does not play.
3. **Keyboard + a11y** — Tab through the whole page. Exactly **one `h1`**
   (Hero), heading order preserved, orange focus ring on every control, both
   resume links + the mailto operable, and the **phone number appears nowhere**
   (it lives only on the resume PDFs). The View button navigates natively under
   reduced motion and plays the wipe otherwise.
4. **Budget / LCP** — these need a real build, not `dev`:
   ```bash
   pnpm build      # check first-load JS for "/" in the output
   ```
   Targets: ≤ 250KB gz total JS, LCP < 2.5s on mid-range mobile (build guide §7,
   setup §1). GSAP is ~70KB gz; staying under budget is why Lenis (Tier 2) and
   Three.js (Tier 3) are deferred — see the motion plan §0.

---

## 6. What's deferred (deliberately)

- **Lenis smooth scroll (Tier 2)** — add only if native scrub feels stepped on
  mid-range Android, after profiling. ~7KB gz. Plan §1.4.
- **Three.js depth accent (Tier 3)** — post-launch, lazy-loaded behind the
  loader, never blocking the 0–5s window or the budget. Plan §3.4.

Neither is required for a complete, recruiter-ready v1.

---

## 7. House rules (so edits stay on-system)

- Components consume **semantic** tokens only (`--text-default`,
  `--surface-bg-canvas`, `--space-inset-xl`); primitives stay in `tokens.css`.
  Any raw value in a component needs a `/* QA exception: reason */` comment.
- **Orange `#FF4F18` is signal, not environment** — CTA, focus, active,
  expressive emphasis. The canvas stays charcoal `#050505` (override.1). Project
  teals appear **only inside glass cards**, never on the canvas.
- Import GSAP from `@/lib/gsap`, never from `gsap` directly in components.
- Gallery copy lives in `lib/content.ts` — keep it traceable to the resume /
  case studies (claim audit, build guide check 13). No claims about the WIP
  Endurance Coach row.
