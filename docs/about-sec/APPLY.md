# About Full-Bleed Organic Reveal — Apply Guide

Corrects the About section from a **side-by-side card** into a **full-bleed portrait
band**: the grayscale face fills the page width and looks down into the copy, which is
composed **over** a neutral scrim (not beside a small image). The orange is revealed
**organically** along the cursor (turbulence-displaced mask + `gsap.quickTo`, no WebGL),
and the Intro→About **seam overlap** is fixed.

**Target:** `erbonilla/portfoliouiux-v3` @ `main` · Next 15.5 · React 19 · GSAP 3.13
**Cost:** 0 new dependencies. **Verified:** `tsc --noEmit` clean, ESLint 0 errors, applies clean to `main`.
**Supersedes** the earlier `about-ignition-reveal` change set — apply this one instead (it includes the reveal).

---

## Bundle

```
about-fullbleed-organic.patch        ← git am / git apply ready (primary)
APPLY.md                             ← this file
files/                               ← full edited files (manual-drop alternative)
  src/lib/useIgniteReveal.ts             (new / rewritten for full-bleed)
  src/app/globals.css                    (edited — 3 @property rules appended)
  src/components/sections/About.tsx          (rewritten — full-bleed band)
  src/components/sections/About.module.css   (rewritten — full-bleed band)
  src/components/sections/Intro.tsx          (edited — pin removed, fixes overlap)
```

Five files: **1 new**, **4 edited**. No tokens, no deps.

---

## Apply

```bash
git checkout main && git pull
git checkout -b feat/about-fullbleed-organic
git am < about-fullbleed-organic.patch        # commit message preserved
# or, to stage without the canned commit:
git apply --3way about-fullbleed-organic.patch
```

Preview / sanity:

```bash
git apply --check about-fullbleed-organic.patch   # silent = clean
git apply --stat  about-fullbleed-organic.patch
```

Manual alternative — copy `files/` over the matching repo paths (overwrite). `globals.css`
is your file **plus** three appended `@property` rules; if you've edited it since, prefer the patch.

> Already applied the earlier `about-ignition-reveal` patch? Revert it first
> (`git revert` / `git reset --hard`), then apply this one — it is the full version.

---

## Verify

```bash
pnpm install            # no new packages
pnpm exec tsc --noEmit  # clean
pnpm lint               # 0 errors (two pre-existing no-img-element warnings remain)
pnpm dev
```

**Browser smoke test:**

| Check | Expected |
|---|---|
| Layout | Portrait is **full page width**, face up top looking down; copy sits in a single column **over** the lower scrim — not beside a card |
| At rest | Band is **grayscale**; no orange |
| Move cursor (desktop) | An **organic** orange shape (liquid edge, not a clean circle) trails the cursor across the band |
| Leave | Heals back to grayscale over ~0.6s |
| Touch device | Orange **blooms** from centre as the band scrolls to centre (no per-frame filter — stays smooth) |
| Reduced motion | A **static centred** orange bloom appears past 50% scroll; no tracking |
| Intro line | "Design that holds up…" no longer **overlaps** "Coach turned designer" |
| Text contrast | All copy readable over the scrim (AA); body text never sits over vivid orange |
| Perf (4× CPU throttle, sweep the cursor) | ≥ 55 fps; if the turbulence filter drags on your hardware, see "Tuning" |

---

## What changed

- **`src/components/sections/About.tsx`** — rebuilt as a full-bleed `<section>`: a `.band`
  (grayscale base + wrapped orange reveal + SVG `#aboutLiquid` turbulence filter + scrim) behind a
  single `.content` column. Reveal driven by `useIgniteReveal(sectionRef, orangeRef)`; reduced-motion
  shows a centred static bloom at 50% scroll; entrance staggers + eager-preload retained.
- **`src/components/sections/About.module.css`** — full-bleed band, `object-position` framing the
  downward gaze, neutral **scrim** gradient (`color-mix`, token-pure) for AA text over the photo,
  the cursor-trailing radial **mask** on the orange layer, and a `.revealWrap` that carries the
  filter so the displacement warps the **masked edge**.
- **`src/lib/useIgniteReveal.ts`** — three input paths: fine-pointer organic trail (filter on the
  wrapper, only while revealing), touch scroll-bloom (no filter — cheap), reduced-motion no-op.
- **`src/app/globals.css`** — three typed `@property` rules (`--mx/--my/--rx`).
- **`src/components/sections/Intro.tsx`** — removed the `pin` (it used `pinSpacing:false`, which bled
  the line down over Hero/About). The fill still scrubs as the line passes; the seam no longer overlaps.

---

## Design notes & decisions

- **Orange stays signal even full-bleed.** The band **rests grayscale** (neutral, on the `#050505`
  canvas); orange appears only on interaction, inside this one band. A resting full-bleed *orange*
  (the literal mohamedshehata.net look) would be an override §1 deviation — log it on the System-QA
  page and gate it behind `data-canvas="brand"` (override §6) if you ever want it. Default here is
  the system-honest grayscale-rest.
- **"Organic" = turbulence-displaced mask**, the on-budget approximation of the WebGL fluid. The true
  ping-pong fluid sim is **Tier 3** (deferred, gated) — not in this change set.
- **Two `<img>` lint warnings are pre-existing** — the stacked-layer mask needs raw `<img>`, not
  `next/image`. No new warnings introduced.

## Tuning

- **Filter too heavy on your GPU?** Drop the organic edge and keep the clean radial reveal: in
  `useIgniteReveal.ts`, delete the two `if (layer.parentElement) gsap.set(layer.parentElement, …)`
  lines. Everything else still works.
- **Reveal disc size** — `baseR` (fine pointer, `0.42 × width`) and `bloom` (touch, `0.50 × width`).
- **Organic-ness** — `feTurbulence baseFrequency` (lower = larger blobs) and `feDisplacementMap scale`
  (higher = more warp) in `About.tsx`.
- **Band height / face framing** — `min-block-size` and `object-position` in `About.module.css`.

## Rollback

```bash
git revert HEAD                 # or: git reset --hard HEAD~1
# manual:
git checkout -- src/app/globals.css src/components/sections/About.tsx \
                src/components/sections/About.module.css src/components/sections/Intro.tsx
rm src/lib/useIgniteReveal.ts
```
