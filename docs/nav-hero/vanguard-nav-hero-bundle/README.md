# Vanguard — Good-Fella Navigation + Hero · drop-in bundle

Rebuilds the **Navigation** and **Hero** of `erbonilla/portfoliouiux-v3` to match
the composition and motion of good-fella.com, expressed entirely through the
existing **Vanguard** design tokens. Charcoal canvas stays `#050505`; orange
`#FF4F18` stays signal-only. **Zero new npm dependencies** (JetBrains Mono ships
via `next/font/google`).

Verified in a clean checkout: `tsc --noEmit` passes under `strict`, and
`next build` compiles + prerenders with **164 kB First Load JS** on `/`
(within the ≤250 KB budget).

---

## What's in here

```
vanguard-nav-hero.patch     ← apply this to get everything at once
files/                       ← the same files, if you prefer to copy by hand
README.md                    ← this file
```

You also need the portrait asset (binary, not in the patch):
copy your uploaded `hero-me-left.png` to `public/assets/hero-me-left.png`.

---

## Option A — apply the patch (recommended)

From the repo root, on a clean working tree:

```bash
git checkout -b feat/nav-hero
git apply --stat vanguard-nav-hero.patch    # preview
git apply --check vanguard-nav-hero.patch   # dry-run, must be silent
git apply vanguard-nav-hero.patch           # apply

# add the portrait (the patch can't carry the binary)
cp /path/to/hero-me-left.png public/assets/hero-me-left.png
```

If `git apply` reports context drift (only if you've edited these files since the
clone), fall back to Option B for the conflicting file(s).

## Option B — copy files in

Copy everything under `files/` over your `src/` tree (paths already match), then
add the portrait asset as above. The 5 EDIT files
(`tokens.css`, `gsap.ts`, `layout.tsx`, `page.tsx`, `globals.css`) and the
3 one-line section-id edits (`About/Projects/Contact.tsx`) are full copies, so
overwriting is safe on an unmodified clone.

---

## File inventory

**New (11)**

- `src/lib/site.ts` — single source of truth for nav/hero copy + links
- `src/components/ui/ActionButton.tsx` + `.module.css` — orange square CTA, plus animates right→left on hover/focus
- `src/components/ui/IconSquareButton.tsx` + `.module.css` — orange `+` square, rotates 90° on hover
- `src/components/ui/UnderlineLink.tsx` + `.module.css` — origin-swap underline link
- `src/components/layout/SiteHeader.tsx` + `.module.css` — fixed nav (wordmark · MENU · CTA + `+`)
- `src/components/layout/MenuOverlay.tsx` + `.module.css` — full-screen accessible menu (dialog, focus-trap, Esc, scroll-lock)

**Edited (8)**

- `src/styles/tokens.css` — `--font-family-code`, `--ease-power4-in-out`, `--z-header/--z-menu`, `--nav-height`, `--border-focus-on-brand`
- `src/lib/gsap.ts` — `EASE.power4InOut`
- `src/app/layout.tsx` — JetBrains Mono var + mounts `<SiteHeader/>`
- `src/app/page.tsx` — Hero is now the landing section
- `src/app/globals.css` — `scroll-margin` so anchors clear the fixed header
- `src/components/sections/Loader.tsx` — emits `vanguard:loaded` so the Hero reveal coincides with the curtain lift
- `src/components/sections/{About,Projects,Contact}.tsx` — one `id` each for in-page nav

**Rewritten (1)**

- `src/components/sections/Hero.tsx` + `.module.css` — Good-Fella split (eyebrow · name with double-block wipe · masked lead · CTAs · experience strip · melted portrait)

---

## Verify

```bash
pnpm install            # no new deps
npx tsc --noEmit        # strict typecheck — clean
pnpm build              # or: npx next build  (needs network for next/font on first build)
pnpm dev                # http://localhost:3000
```

Manual QA: fixed transparent header; MENU + `+` open the overlay (Esc / Close /
link all close it, Tab trapped, focus restored); the name plays the
orange→foreground block wipe as the loader lifts; CTA plus slides right→left on
hover; portrait melts into `#050505`; `prefers-reduced-motion` renders every
state instantly with no wipe/tilt/scroll-lock.

---

## Notes

- The portrait you supplied is JPEG bytes with a `.png` name — harmless, because
  `next/image` re-encodes from the actual bytes to AVIF/WebP. If you'd rather be
  tidy, rename it to `hero-me-left.jpg` and update `SITE.portrait.src` in
  `src/lib/site.ts`.
- Every deviation from the locked design docs (portrait in hero, square vs pill
  CTAs, mono micro-labels, Hero-first ordering, name-as-h1) is independently
  reversible — see §9 of the companion spec `vanguard-good-fella-nav-hero.md`.
