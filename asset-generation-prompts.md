# Vanguard Portfolio — Asset Generation Prompts

**Version:** assets.1
**Purpose:** Ready-to-use generation prompts for every image and video the
shipped motion layer references, plus optional hover/close-up variants. Grounded
in the Vanguard design system (alpha.1) and the neutral-canvas override (override.1)
so everything reads as one brand.

**Authority:** colors, type, and treatment come from
`portfolio-premium-uiux-design-system.md` and `portfolio-recruiter-grade-build-guide.md` §8.

---

## 0. The shared visual contract (paste into every image prompt)

Every generated image must obey this so the gallery reads as one world:

> **System palette:** charcoal near-black `#050505` ground, near-white `#FAFAFA`
> highlights, signal orange `#FF4F18` used sparingly as the only warm accent,
> warm grey `#A3A3A3` for secondary detail. Dark premium glass aesthetic.
> **Composition:** full-bleed, editorial, generous negative space, tight/sharp
> corners (0–2px radius feel), no rounded cartoonish shapes. **Lighting:** soft
> top key, dark falloff to near-black edges. **Mood:** premium, restrained,
> confident — apparel-brand campaign meets product UI. **Avoid:** stock-photo
> gloss, lens flare, neon, busy gradients, multiple accent colors, watermarks,
> visible UI chrome that isn't part of a real screenshot.

**Important on the project screens:** assets 01–04 are **composites** — the
generated image is the premium _frame/environment_, and you composite the **real
product screenshots** into it in post (build guide §9). Do not ask the model to
invent fake app UI; ask for an empty device/frame/surface with the right lighting
and let the real captures drop in. Project teals (`#14B8A6` Osteóplus,
`#0E8A9A` Atlan product, `#061A26` Atlan case study) belong **only** to the
composited screenshot, never the surrounding frame.

---

## 1. Required by the shipped code

These paths are referenced in `lib/content.ts` / section components. The page
runs without them (empty slots) but needs them to look finished.

### 1.1 `asset-01-osteoplus-wide-duo` — Projects Row 1 media (wide)

**Format:** wide landscape, export `.webp` (primary) + `.png` (fallback), ~1600×1000.

```
A wide, full-bleed editorial product hero frame on a charcoal near-black
(#050505) background. Two empty premium device surfaces — a phone and a tablet —
floating at a slight three-quarter angle on a dark glass plinth, soft top key
light, deep shadow falloff to black at the edges. Surfaces are blank/neutral,
ready for screenshots to be composited in. Tight sharp corners, no rounding.
Restrained, premium, healthcare-grade calm. Single subtle warm-orange (#FF4F18)
rim-light accent on one edge only. No text, no fake UI, no logos. Negative space
top and right for copy.
```

**Post:** composite the real Osteóplus Today-view + clinic-home captures onto the
two surfaces. Teal `#14B8A6` lives only inside those screenshots.

### 1.2 `asset-03-atlan-wide-hero` — Projects Row 2 media (wide)

**Format:** wide landscape, `.webp` + `.png`, ~1600×1000.

```
A wide, full-bleed editorial product hero frame on charcoal near-black (#050505).
A single empty premium phone surface centered-right at a subtle angle, on a dark
glass surface with a faint cool deep-ocean undertone in the shadow only, soft top
key light, falloff to black. Surface blank/neutral for a screenshot composite.
Sense of motion and water without literal water — a quiet, precise, athletic
calm. Sharp tight corners. One restrained warm-orange (#FF4F18) accent glint.
No text, no fake UI, no logos. Negative space left for copy.
```

**Post:** composite the real Atlan homepage capture. Deep-ocean `#061A26` and
product teal `#0E8A9A` live only inside the screenshot.

### 1.3 `asset-05-endurance-coach-teaser-video` — Projects Row 3 (WIP video)

**Format:** short loop, `.webm` (primary) + `.mp4` (fallback), muted, ~6–10s,
plus a poster still `asset-05-endurance-coach-teaser-poster.jpg`.

This is a **greeked teaser** — zero feature claims, no readable UI. It signals
"in progress," nothing more.

```
A slow, looping abstract motion teaser on charcoal near-black (#050505). Soft
out-of-focus suggestion of an athlete in motion and a faint pulse/heartbeat-like
rhythm rendered as minimal near-white (#FAFAFA) linework on black, drifting
slowly. One restrained orange (#FF4F18) point of light that breathes once per
loop. No legible text, no UI screens, no faces in focus. Premium, mysterious,
restrained. Seamless loop. 6–10 seconds.
```

**Poster:** export the calmest single frame (the breath at rest) as the `.jpg`
poster — it must carry the meaning on its own, because the video is hidden under
reduced motion.

### 1.4 Portraits — already shot, do not regenerate

`me-grayscale.png` and `me-orange.png` exist (build guide §8, 1672×941,
pixel-aligned). **Do not regenerate** — the crossfade depends on the two frames
being pixel-identical. Only convert to WebP/AVIF if optimizing. If you ever must
reshoot, the treatment rule is: direct frontal, soft overhead key, near-black or
brand-orange ground — same contract as above.

---

## 2. Optional — close-up / hover variants

The gallery currently uses one media per row. If you want a distinct **hover or
secondary** image per project (the build guide §8 manifest lists these as
`asset-02` and `asset-04`), generate these and wire a second `media` entry. Same
composite rule: generated frame, real screenshot dropped in.

### 2.1 `asset-02-osteoplus-closeup-cta` — Osteóplus hover/secondary

```
A tight editorial close-up frame of a single premium phone surface on charcoal
near-black (#050505), angled, soft top key, deep shadow. Cropped close so one
detail area fills the frame, blank/neutral for a CTA-screenshot composite. Sharp
corners, premium calm, one subtle orange (#FF4F18) edge accent. No text, no fake
UI.
```

**Post:** composite the real Osteóplus CTA capture.

### 2.2 `asset-04-atlan-closeup-mobile` — Atlan hover/secondary

```
A tight editorial close-up of a single premium phone surface on charcoal
near-black (#050505), angled three-quarter, soft top key, cool deep-ocean
undertone in shadow only, blank/neutral for a mobile-screenshot composite.
Athletic precision, restrained. Sharp corners, one orange (#FF4F18) glint. No
text, no fake UI.
```

**Post:** composite the real Atlan mobile capture.

---

## 3. Optional — ambient / texture (only if a section feels bare)

The Hero and MVP already render a CSS radial "ambient" layer in the neutral
ramp, so **no image is required**. Generate one only if you want a richer
backdrop behind the Hero — and keep it subtle enough not to fight the type.

### 3.1 `asset-hero-ambient` (optional, decorative, `aria-hidden`)

```
A near-black (#050505) full-bleed abstract texture: extremely subtle dark glass
caustics and soft grain, barely-there warm-grey (#A3A3A3) depth in the center
fading to pure black at all edges. No focal point, no orange, no shapes that read
as objects. Must sit quietly behind bold uppercase display type without competing.
Very low contrast.
```

**Wiring:** place behind the Hero word-block at `data-speed="0.85"`; it must stay
low-contrast or it breaks the 0–5s type-led read (build guide §6.1).

---

## 4. Export & optimization checklist

For each image:

1. Generate at 2× the display size, then downscale (sharper result).
2. Export **WebP** (primary) and a **PNG/JPG** fallback at the path names above.
3. Target file weights that respect the budget: wide hero images < ~150KB each
   after WebP; close-ups < ~80KB.
4. Strip metadata. Set explicit `width`/`height` (already in the components) to
   avoid layout shift / CLS.
5. For the video: encode `.webm` (VP9/AV1) primary + `.mp4` (H.264) fallback,
   muted, no audio track, short loop, poster frame exported separately.

## 5. Consistency contract (build guide check 14)

Before wiring assets in, eyeball all four project frames together: same charcoal
ground, same lighting direction, same restraint, orange used identically (one
small accent, never a wash). If one looks like a different shoot, regenerate it —
the brand consistency across portfolio + case studies + resume is itself a
portfolio proof point (build guide §2).
