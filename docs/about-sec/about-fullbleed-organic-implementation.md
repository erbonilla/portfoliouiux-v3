# About — Full-Bleed Organic Reveal · Analysis + Implementation

**Version:** motion add-on v2 (supersedes the side-by-side "ignition reveal")
**Target:** `erbonilla/portfoliouiux-v3` · Next 15.5 · React 19 · GSAP 3.13 · TS `strict`
**Reference:** the initial hero of `mohamedshehata.net` — analysed below, then adapted full-bleed.
**Authority chain:** design-system `alpha.1` → override `override.1` → build guide `alpha.3` → setup `setup.1` → motion `motion.2`. Upgrades **motion §2.4** (About) only.

---

## Part 1 — Analysis of the Shehata hero (full-bleed emphasis)

```html
<div class="hero-photo-wrap">
  <img id="hero-photo" src="./assets/hero-orange.jpg"
       style="transform: translate(0%, 4.1571%) translate3d(0,0,0); translate:none; rotate:none; scale:none;">
</div>
<canvas id="hero-gl" width="2550" height="840"></canvas> <!-- three-skull fluid sim -->
```

### Layout & structure
- **Full-bleed band, not a column.** The portrait occupies the entire hero width (~3.04∶1); the face is framed at the **top, looking down**, so the gaze leads the eye into the content stacked below. There is no side-by-side split — content composes **within the same full-width frame**.
- **Two layers, one frame.** A DOM `<img>` (parallax, LCP, fallback) plus a `<canvas>` (`2550×840`, DPR-2 backing store) sized to the band. The `<img>` paints first; the canvas overlays the interactive reveal.
- **Parallax fingerprint.** `transform: translate(0%, 4.1571%) translate3d(0,0,0)` + cleared `translate/rotate/scale` = GSAP `yPercent` with `force3D`; the photo drifts slower than scroll for depth.

### Mouse interactions
- `pointermove` injects velocity-scaled splats into a **ping-pong fluid sim**; the reveal **trails** the cursor as an organic, advected smear (not a disc). Stop → dissipation heals it; the field self-resets.

### Animation behaviour, timing, motion characteristics
- **Two clocks:** parallax is **scroll-scrubbed** (no duration); the fluid is a **rAF loop** (~60fps, clamped dt). Persistence is a **decay constant** (~0.97–0.99/frame), not a tween — the "liquid" comes from the solver (bilinear advection + Jacobi pressure), and momentum continues briefly after the cursor stops.

### Variants & states
Idle (solid scene) · active (reveal along trail) · settling (dissipate) · scroll (parallax) · no-WebGL/reduced-motion (static `<img>`) · resize (FBOs reallocated, DPR re-capped).

### Other observations
DPR capped at 2 and the sim grid downscaled to bound fragment cost; the DOM `<img>` paints first so the heavy canvas never blocks LCP. The whole effect is **decorative and additive** over a semantic image.

**Transferable to Vanguard:** the *full-bleed face-looking-down composition*, the *photo parallax*, and the *cursor-trailing organic reveal* — reproduced below without the ~120KB WebGL cost.

---

## Part 2 — What was wrong with v1, and the fix

| Symptom (v1 screenshot) | Cause | Fix (v2) |
|---|---|---|
| Portrait was a **small card beside the copy** | About used a `5fr/7fr` grid with a constrained portrait card | Rebuilt as a **full-bleed band** with copy composed **over** it |
| Big Intro line **overlapped** "Coach turned designer" | `Intro` pinned with `pinSpacing:false` → the line bled down over Hero/About | **Removed the pin**; opaque full-bleed About also covers any bleed |
| Reveal felt mechanical | Clean radial crossfade | **Organic** turbulence-displaced mask trailing the cursor |

---

## Part 3 — Adaptation: full-bleed organic About

**Polarity stays inverted (the key system move).** Rest = **grayscale** (neutral, on the `#050505` canvas); the cursor **adds** orange. So even at full-bleed, orange is a *signal contained in one band*, never a resting wash — tightening override §1. (A resting full-bleed *orange*, the literal Shehata look, is an override §1 deviation: log on System-QA and gate behind `data-canvas="brand"` per override §6 if ever wanted.)

### Layout & structure

```
section.section  (full-bleed, min-block-size clamp(680px,96svh,1040px), align-items:flex-end, isolate, bg #050505)
├─ div.band  [data-speed="0.88"]              ← parallax, inset:-8% 0 (drift headroom)
│   ├─ img.base     me-grayscale.png          ← rest scene; LCP; carries the one alt
│   ├─ div.revealWrap  (filter target)        ← carries #aboutLiquid while revealing
│   │   └─ img.reveal  me-orange.png           ← cursor-trailing radial MASK; aria-hidden
│   ├─ svg.defs > filter#aboutLiquid           ← feTurbulence + feDisplacementMap
│   └─ div.scrim                               ← neutral gradient → AA text over photo
└─ div.content  (z-2, single column, max 1120, over the scrim)
    ├─ h2#about-title  "Coach turned designer"  (NOT the h1 — Hero owns it)
    ├─ p.lead          resume-verified hook
    ├─ ul.tags         7 capability pills
    ├─ .resume         Resume — EN / CV — ES
    └─ ul.strip        Kyndryl · Amazon · HP · Oxygeno
```

- Face framed top via `object-position: center 16%`, gazing down into the copy.
- **Scrim** (token-pure `color-mix` of `--color-neutral-950`): transparent over the face, ~92% at the bottom where text lives → near-white copy on near-`#050505` = AAA; body text never sits over vivid orange.
- **Band parallax** via the global `[data-speed]` driver (`0.88`) — the Shehata photo drift.

### The organic reveal (the "same effect", on budget)

1. **Cursor-trailing mask.** A soft radial mask on `.reveal`; `gsap.quickTo` eases `--mx/--my` toward the cursor (`0.5s expo.out`) → the **lag is the liquid feel**. `--rx` grows on enter, heals on leave. `--rx:0` at rest ⇒ grayscale.
2. **Organic edge.** `.revealWrap` carries `filter: url(#aboutLiquid)` (`feTurbulence` fractal noise → `feDisplacementMap`, `scale 26`). Because the filter wraps the **already-masked** image, it warps the **edge**, not just the interior — a liquid boundary, not a circle. Toggled on **only while a fine pointer reveals** (zero idle cost).
3. **Radius is px, rect-scaled.** CSS forbids `%` radii on `circle`; `--rx` is a unitless number resolved with `calc(var(--rx)*1px)`, target derived from the live band width so it scales responsively.

### Mouse / input interactions

| Input | Response |
|---|---|
| `pointerenter` (fine) | Disc jumps to entry point; filter on; `--rx` grows `0 → 0.42·W` (`0.35s expo.out`) |
| `pointermove` (fine) | `quickTo` eases the disc toward the cursor (`0.5s expo.out`) → organic trail across the **whole** band |
| `pointerleave` (fine) | `--rx → 0` (`0.6s power2.out`); filter + `will-change` cleared |
| Touch / no-hover | **Scroll-bloom**: `--rx 0 → 0.5·W` scrubbed as the band centres; **no filter** (keeps low-end GPUs smooth) |
| Reduced motion | No tracking; a **centred static bloom** (`--rx ≈ 0.55·W`) at 50% scroll |

### Timing & motion characteristics

| Property | Driver | Duration | Ease |
|---|---|---|---|
| `--mx/--my` | `gsap.quickTo` | `0.5s` rolling | `expo.out` |
| `--rx` enter | `gsap.to` | `0.35s` | `expo.out` |
| `--rx` leave | `gsap.to` | `0.6s` (asymmetric cool-down) | `power2.out` |
| `--rx` touch | scrubbed ScrollTrigger | scroll | `none` |
| band parallax | `[data-speed]` | scrubbed | `none` |
| entrances (lead/tags/strip) | `gsap.from` + `once` | `0.6/0.6/0.3s`, stagger `0.06/0.04` | `expo.out` |

Two clocks, like the source: reveal is pointer/scroll-driven; parallax + entrances are scroll-driven; they never contend (different properties/elements).

### Variants & states
Idle (grayscale) · active (organic trail) · settling (heal) · touch-bloom · reduced-motion static bloom · resize (radii recomputed from rect) · no-`@property`/old engine (`--rx:0` fallback keeps it hidden).

### Accessibility
One combined `alt` on the grayscale base; orange frame `aria-hidden`. Reveal is **decorative/ambient** — identity is fully in the base image, so it needs no keyboard trigger. Scrim guarantees AA for all overlaid copy. Focus rings unchanged (`--border-focus`). One `h1` (Hero) preserved.

### Performance & budget
0 KB added (no deps; Three.js absent). Filter active **only** on fine-pointer reveal and toggled off on leave; touch path is filter-free. transform/opacity/**mask** only. **Gate:** ≥55fps at 4× CPU throttle while sweeping the cursor — if the full-bleed filter drags on a given GPU, drop the two wrapper-filter lines to fall back to the clean radial reveal.

---

## Part 4 — Files (all verified: `tsc` clean, ESLint 0 errors, patch applies clean to `main`)

| File | Change |
|---|---|
| `src/components/sections/About.tsx` | **rewritten** — full-bleed band + overlaid content + reveal wiring |
| `src/components/sections/About.module.css` | **rewritten** — band, scrim, mask, `.revealWrap` |
| `src/lib/useIgniteReveal.ts` | **new** — fine-pointer trail / touch bloom / RM-safe |
| `src/app/globals.css` | typed `@property --mx/--my/--rx` appended |
| `src/components/sections/Intro.tsx` | **pin removed** — fixes the seam overlap |

Apply: `git am < about-fullbleed-organic.patch` (see `APPLY.md` for manual/rollback/tuning).

---

## Part 5 — Still deferred (Tier 3)

The faithful **WebGL fluid** ignite (ping-pong sim, `mix(grayscale, orange, density)` + UV displacement) remains post-launch, behind the loader, lazy + capability-gated, dropped if it can't hold LCP/250 KB. This full-bleed Tier-1 is the on-budget stand-in; the band, parallax, scrim, and grayscale↔orange textures it establishes are exactly what a Tier-3 promotion would reuse.
