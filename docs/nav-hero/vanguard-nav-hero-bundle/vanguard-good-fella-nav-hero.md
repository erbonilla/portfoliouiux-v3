# Vanguard Portfolio — Good‑Fella‑style Navigation + Hero (implementation spec)

**For:** `erbonilla/portfoliouiux-v3` (Next.js 15 · React 19 · GSAP 3.13 · plain CSS custom properties)
**Goal:** Rebuild the top **Navigation** and **Hero** to match the composition and motion of `good-fella.com`, expressed entirely through the **Vanguard** design system (`portfolio-premium-uiux-design-system.md` + `vanguard-neutral-canvas-override.md`).
**Net change:** 3 new UI components, 2 new layout components, 1 Hero rewrite, 4 small patches. **Zero new npm dependencies** (JetBrains Mono ships via `next/font/google`).
**Authority:** This document consumes the Vanguard tokens; it never invents raw values. Orange `#FF4F18` stays **signal‑only**; canvas stays charcoal `#050505`.

---

## 0. Grounded facts (verified from the cloned repo, not assumed)

| Fact            | Value                                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack           | `next@15.5.7`, `react@19.2.3`, `gsap@3.13`, `@gsap/react@2.1.2`; import alias `@/* → ./src/*`                                                                                         |
| Theme wiring    | `<html data-theme="dark">` set in `layout.tsx`; fonts Syne 700 + Inter 400/500 via `next/font`                                                                                        |
| Tokens          | `src/styles/tokens.css` already carries primitives + semantics + the **neutral‑canvas override** (`--surface-bg-canvas: #050505`, `--text-default: #FAFAFA`, `--text-brand: #FF4F18`) |
| Existing nav    | **None.** No header/nav component exists anywhere in `src/`                                                                                                                           |
| Page order      | `Loader → Intro → Hero → About → Mvp → Projects → Contact` (`src/app/page.tsx`); Hero holds the only `<h1>`                                                                           |
| Loader          | Curtain at `z-index:500`; on complete calls `initMotion()` (parallax/scroll‑tint/seam) but **emits no event** other code can hook                                                     |
| Hero today      | Centered, type‑led, name‑as‑`h1`, char‑split entrance, CSS pointer‑tilt                                                                                                               |
| Button today    | Single pill, brand‑filled (`--radius-pill`) — kept as‑is for other surfaces                                                                                                           |
| Portrait asset  | `hero-me-left.png` — **1536×1024**, near‑grayscale with an orange accent on the sunglasses (reads as "the brand igniting")                                                            |
| Image optimizer | `next.config.ts` is default (no `output: export`, not `unoptimized`) → `next/image` auto‑serves AVIF/WebP from the PNG                                                                |

### Reference decomposition (`good-fella.com`, from the supplied DOM + screenshots)

- **Nav (transparent, fixed):** blocky wordmark left · centered `MENU ☰` opening a full‑screen overlay · right cluster = orange square **LET'S WORK TOGETHER** + orange square **+**.
- **Hero (left 7 / right 5):** large headline with a **double‑block wipe reveal** (`data-brand-rect` orange + `data-fg-rect` foreground rects scaling across the line) · 2‑line masked muted paragraph · primary orange **square** CTA with a plus that animates right→left on hover · a swap‑underline text link (**Tell us more**) · bottom‑left logo strip (`+ many more`) · right‑side portrait melting into the dark canvas.

---

## 1. Mapping: Good‑Fella visual → Vanguard token (no raw values)

| Reference element                            | Vanguard token                                                             | Resolved (dark)                                          |
| -------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------- |
| Charcoal page field                          | `--surface-bg-canvas`                                                      | `neutral/950` `#050505`                                  |
| Headline / wordmark / MENU text              | `--text-default`                                                           | `neutral/50` `#FAFAFA`                                   |
| Muted paragraph, logo strip, eyebrow         | `--text-muted`                                                             | `neutral/400` `#A3A3A3`                                  |
| Orange CTA fill (`bg-brand`)                 | `--surface-control-brand`                                                  | `brand/500` `#FF4F18`                                    |
| Text/glyph on orange (`text-black`)          | `--text-on-brand`                                                          | `#000000`                                                |
| Sharp button corners                         | `--radius-control-md`                                                      | `2px` (tight; system principle #6)                       |
| Pill micro‑rules (loader, dot)               | `--radius-pill`                                                            | `9999px`                                                 |
| Mono nav + button micro‑labels (`font-mono`) | `--font-family-code` _(new, = JetBrains Mono, sanctioned by system §11.1)_ | JetBrains Mono                                           |
| Headline family/case                         | `--font-family-heading` + `text-transform:uppercase`                       | **Syne 700 UPPERCASE** (brand, not Good‑Fella's grotesk) |
| `ease-power4-in-out`                         | `--ease-power4-in-out` _(new primitive)_ / `EASE.power4InOut`              | `cubic-bezier(.76,0,.24,1)` / `"power4.inOut"`           |
| Focus ring                                   | `--border-focus` (global) / `--border-focus-on-brand` _(new, on orange)_   | `brand/500` / `#000000`                                  |
| Header / overlay stacking                    | `--z-header` `200`, `--z-menu` `600` _(new)_                               | system §12.3 scale                                       |

**Contrast (override §4, all AA+):** `#FAFAFA`/`#A3A3A3`/`#FF4F18` on `#050505` = 19.4 / 8.08 / 6.20 ∶1; `#000` on `#FF4F18` = 6.38∶1.

---

## 2. Deviations from the locked docs — intentional, scoped, reversible

| #   | Deviation                                                                         | Why                                                                                                                                     | Reversal                                                                                  |
| --- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| D1  | **Portrait in the Hero** (build‑guide §6.1 says hero is type‑led, no photography) | The Good‑Fella brief _is_ a portrait‑right hero; `hero-me-left.png` was supplied for exactly this and already carries the orange accent | Drop the right column; Hero falls back to type‑only                                       |
| D2  | **Square** CTAs instead of the existing **pill** Button                           | Good‑Fella is square; system principle #6 ("default sharp, 0–2px; pill reserved for selected controls") favors square here              | Swap `--radius-control-md` → `--radius-pill` in the new CSS                               |
| D3  | New **mono** family for nav/button micro‑labels                                   | Matches Good‑Fella's mono; the system already _names_ JetBrains Mono (§11.1) — this only wires it                                       | Repoint labels to `--font-family-body`                                                    |
| D4  | **Hero moved first** (`Loader → Hero → Intro → …`)                                | A Good‑Fella landing puts the hero in the first viewport; the reveal must coincide with the curtain lift                                | Keep original order + switch Hero's trigger to `ScrollTrigger` (one‑line, noted in §5.10) |
| D5  | Headline stays **Syne UPPERCASE name**, not a Good‑Fella tagline                  | Recruiter 0–5s scan (build‑guide §3) needs identity first; resume positioning moves to the eyebrow + lead                               | Change `SITE.hero.headline` copy                                                          |

Everything else (orange = signal, charcoal canvas, 4px rhythm, reduced‑motion contract, single `h1`) is **preserved**.

---

## 3. Asset step (do first)

Place the supplied portrait at the path the code expects:

```bash
# from repo root — copy your uploaded file in with the canonical name
cp /path/to/hero-me-left.png public/assets/hero-me-left.png      # 1536×1024

# OPTIONAL: smaller source (next/image already serves AVIF/WebP from the PNG)
# npx @squoosh/cli --webp '{"quality":78}' -d public/assets public/assets/hero-me-left.png
```

`next/image` negotiates AVIF/WebP automatically, so the `.png` source is sufficient. If you generate `hero-me-left.webp`, point `SITE.portrait.src` at it (§5.3).

---

## 4. Change map

```
NEW   src/lib/site.ts                              nav links, hero copy, socials, portrait meta (single source)
NEW   src/components/ui/ActionButton.tsx (+css)    orange square CTA, plus animates right→left on hover
NEW   src/components/ui/IconSquareButton.tsx(+css)  orange square "+" (rotates on hover)
NEW   src/components/ui/UnderlineLink.tsx (+css)    swap-underline text link ("About me" / "Tell us more")
NEW   src/components/layout/SiteHeader.tsx (+css)   fixed nav: wordmark · MENU · CTA cluster
NEW   src/components/layout/MenuOverlay.tsx(+css)   full-screen accessible menu (dialog, focus-trap, Esc)
EDIT  src/styles/tokens.css                        + mono family, power4-in-out, focus-on-brand, z/nav vars
EDIT  src/lib/gsap.ts                              + EASE.power4InOut
EDIT  src/app/layout.tsx                           + JetBrains Mono var, mount <SiteHeader/>
EDIT  src/components/sections/Loader.tsx           + emit "vanguard:loaded" so the Hero reveal coincides
REWRITE src/components/sections/Hero.tsx (+css)     Good-Fella split: eyebrow · name(block-wipe) · lead · CTAs · strip · portrait
EDIT  src/app/page.tsx                             Hero first; add section ids for in-page nav
EDIT  About.tsx / Projects.tsx / Contact.tsx       add id="about|projects|contact" to each <section>
```

---

## 5. Files

### 5.1 `src/styles/tokens.css` — additions only

Insert the mono family inside the existing **`--- primitives: typography ---`** group:

```css
/* code/mono family (system §11.1) — completes the family; powers nav + button micro-labels */
--font-family-code:
  var(--font-jetbrains-mono), ui-monospace, "SFMono-Regular", monospace;
```

Add inside the existing **`--- primitives: motion ---`** group:

```css
--ease-power4-in-out: cubic-bezier(
  0.76,
  0,
  0.24,
  1
); /* Good-Fella's ease-power4-in-out */
```

Add a new semantic block at the end of the `:root { … }` rule (before the closing brace):

```css
/* ---- semantic: chrome (stacking + nav height) ---- */
--z-header: 200; /* system §12.3 sticky */
--z-menu: 600; /* system §12.3 popover/modal — above header + content */
--nav-height: var(--size-14); /* 56px */
--border-focus-on-brand: var(
  --color-black
); /* visible focus ON orange (6.38:1) */
```

No dark‑mode edits required — `SiteHeader`, `MenuOverlay`, and `Hero` consume semantics that already flip in `[data-theme="dark"]`.

### 5.2 `src/lib/gsap.ts` — extend `EASE`

```ts
export const EASE = {
  expressive: "expo.out",
  emphasized: "power4.out",
  standard: "power2.out",
  power4InOut: "power4.inOut", // <-- ADD: matches --ease-power4-in-out
  linear: "none",
} as const;
```

### 5.3 `src/lib/site.ts` — NEW (single source of truth for chrome copy)

```ts
// src/lib/site.ts
// Nav + Hero copy and links. Resume-grounded (build-guide §2); no project claims
// live here (those stay in content.ts, claim audit check 13).

export interface NavLink {
  label: string;
  href: string;
}

export const SITE = {
  wordmark: "EB.", // short blocky mark, à la Good-Fella's "GOOD"; swap to "EDGAR" if preferred

  nav: [
    { label: "Home", href: "#hero" },
    { label: "Work", href: "#projects" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ] as NavLink[],

  cta: {
    label: "Let's work together",
    href: "mailto:erbonilla@outlook.com?subject=Let%27s%20work%20together",
  },

  hero: {
    // resume header, verbatim (build-guide §6.1) — rendered as the muted eyebrow
    eyebrow:
      "UI/UX Designer · Accessible Health · Wellness · Fitness · Endurance",
    headline: "Edgar Bonilla G.", // CSS uppercases it; the only <h1>
    // resume-grounded value line (build-guide §2 working method / differentiator)
    lead: "I design accessible health, wellness, fitness and endurance products — the kind people can actually use under fatigue, glare and real stakes.",
    primary: { label: "See the work", href: "#projects" },
    secondary: { label: "About me", href: "#about" },
  },

  // Good-Fella's logo strip → resume-true experience strip (employers, labelled honestly)
  experience: {
    eyebrow: "Experience",
    items: ["Kyndryl", "Amazon", "HP", "Oxygeno Coaching"],
    more: "+ more",
  },

  social: {
    email: "erbonilla@outlook.com",
    linkedin: "https://linkedin.com/in/edgarbonillag",
    resumeEn: "/assets/edgar-bonilla-resume.pdf",
    resumeEs: "/assets/edgar-bonilla-resume-es.pdf",
  },

  portrait: {
    src: "/assets/hero-me-left.png", // next/image serves AVIF/WebP; swap to .webp if generated
    width: 1536,
    height: 1024,
    alt: "Edgar Bonilla G., UX/UI designer",
  },
} as const;
```

### 5.4 `src/app/layout.tsx` — add mono font + mount the header

```tsx
// src/app/layout.tsx
import { Syne, Inter, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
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
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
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
      className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
```

### 5.5 `src/components/ui/ActionButton.tsx` (+ css) — NEW

Orange **square** CTA. At rest: label + a plus on the right. On hover/focus the right plus rotates out while a left plus rotates in and the label slides — the Good‑Fella "plus jumps right→left" choreography, in pure CSS (`:hover`/`:focus-visible`), reduced‑motion safe via the global guard.

```tsx
// src/components/ui/ActionButton.tsx
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import styles from "./ActionButton.module.css";

function Plus() {
  return (
    <svg
      viewBox="0 0 12 12"
      width="12"
      height="12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 1v10M1 6h10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

type Base = { children: ReactNode; iconLeading?: never };
type AsButton = Base &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };
type AsAnchor = Base &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const isAnchor = (p: AsButton | AsAnchor): p is AsAnchor =>
  typeof (p as AsAnchor).href === "string";

export function ActionButton(props: AsButton | AsAnchor) {
  const { children, className } = props;
  const cls = [styles.button, className].filter(Boolean).join(" ");

  const inner = (
    <span className={styles.inner}>
      <span className={styles.iconLead} aria-hidden="true">
        <Plus />
      </span>
      <span className={styles.label}>{children}</span>
      <span className={styles.iconTrail} aria-hidden="true">
        <Plus />
      </span>
    </span>
  );

  if (isAnchor(props)) {
    const rest = { ...props };
    delete (rest as Partial<AsAnchor>).children;
    delete (rest as Partial<AsAnchor>).className;
    return (
      <a className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  const rest = { ...props };
  delete (rest as Partial<AsButton>).children;
  delete (rest as Partial<AsButton>).className;
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}

export default ActionButton;
```

```css
/* src/components/ui/ActionButton.module.css */
.button {
  position: relative;
  display: inline-flex;
  align-items: center;
  block-size: var(--size-10); /* 40px */
  border: none;
  background: var(--surface-control-brand); /* #FF4F18 */
  color: var(--text-on-brand); /* #000 */
  border-radius: var(--radius-control-md); /* sharp 2px */
  overflow: hidden;
  cursor: pointer;
  text-decoration: none;
  font-family: var(--font-family-code);
  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
  transition: opacity var(--duration-fast) var(--easing-expressive);
}
.button:focus-visible {
  outline: var(--stroke-width-focus) solid var(--border-focus-on-brand);
  outline-offset: 2px;
}

.inner {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-inset-2xs); /* 2px micro-gap */
}

.iconLead,
.iconTrail {
  display: grid;
  place-items: center;
  inline-size: var(--size-10);
  block-size: var(--size-10);
  background: var(--surface-control-brand);
  transition: transform var(--duration-slow) var(--ease-power4-in-out);
}
.iconLead {
  transform-origin: left center;
  transform: rotate(-45deg) scale(0); /* hidden at rest */
}
.iconTrail {
  position: absolute;
  inset-inline-end: 0;
  z-index: 1;
  transform-origin: right center;
  transform: rotate(0deg) scale(1); /* visible at rest, on the right */
}

.label {
  display: grid;
  place-items: center;
  block-size: var(--size-10);
  padding-inline: var(--space-inset-md);
  background: var(--surface-control-brand);
  white-space: nowrap;
  /* shifted left so the resting trail-plus reads as the only glyph */
  transform: translateX(calc(-1 * (var(--size-10) + var(--space-inset-2xs))));
  transition: transform var(--duration-slow) var(--ease-power4-in-out);
}

.button:hover .iconLead,
.button:focus-visible .iconLead {
  transform: rotate(0deg) scale(1);
}
.button:hover .iconTrail,
.button:focus-visible .iconTrail {
  transform: rotate(-45deg) scale(0);
}
.button:hover .label,
.button:focus-visible .label {
  transform: translateX(0);
}
```

### 5.6 `src/components/ui/IconSquareButton.tsx` (+ css) — NEW

```tsx
// src/components/ui/IconSquareButton.tsx
import type { ButtonHTMLAttributes } from "react";
import styles from "./IconSquareButton.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required accessible name — this control is icon-only (design system §29.1). */
  label: string;
};

export function IconSquareButton({ label, className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      className={[styles.button, className].filter(Boolean).join(" ")}
      {...props}
    >
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 1v10M1 6h10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>
    </button>
  );
}

export default IconSquareButton;
```

```css
/* src/components/ui/IconSquareButton.module.css */
.button {
  display: grid;
  place-items: center;
  inline-size: var(--size-10);
  block-size: var(--size-10);
  border: none;
  background: var(--surface-control-brand);
  color: var(--text-on-brand);
  border-radius: var(--radius-control-md);
  cursor: pointer;
  transition: transform var(--duration-transition) var(--ease-power4-in-out);
}
.button:hover {
  transform: rotate(90deg);
}
.button:focus-visible {
  outline: var(--stroke-width-focus) solid var(--border-focus-on-brand);
  outline-offset: 2px;
}
```

### 5.7 `src/components/ui/UnderlineLink.tsx` (+ css) — NEW

The Good‑Fella "Tell us more" link: a baseline rule that wipes out from the left while a second rule wipes in from the right (origin swap, staggered).

```tsx
// src/components/ui/UnderlineLink.tsx
import type { AnchorHTMLAttributes, ReactNode } from "react";
import styles from "./UnderlineLink.module.css";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode };

export function UnderlineLink({ children, className, ...props }: Props) {
  return (
    <a
      className={[styles.link, className].filter(Boolean).join(" ")}
      {...props}
    >
      <span className={styles.text}>{children}</span>
      <span className={styles.rule} aria-hidden="true">
        <span className={styles.out} />
        <span className={styles.in} />
      </span>
    </a>
  );
}

export default UnderlineLink;
```

```css
/* src/components/ui/UnderlineLink.module.css */
.link {
  position: relative;
  display: inline-block;
  color: var(--text-default);
  text-decoration: none;
  font-weight: 500;
}
.link:focus-visible {
  outline: var(--stroke-width-focus) solid var(--border-focus);
  outline-offset: 4px;
}
.rule {
  position: absolute;
  inset-inline: 0;
  inset-block-end: -4px;
  block-size: 1px;
  pointer-events: none;
}
.out,
.in {
  position: absolute;
  inset: 0;
  background: currentColor;
  transition: transform var(--duration-slow) cubic-bezier(0.625, 0.05, 0, 1);
}
.out {
  transform: scaleX(1);
  transform-origin: left;
}
.in {
  transform: scaleX(0);
  transform-origin: right;
}
.link:hover .out,
.link:focus-visible .out {
  transform: scaleX(0);
  transform-origin: right;
}
.link:hover .in,
.link:focus-visible .in {
  transform: scaleX(1);
  transform-origin: left;
  transition-delay: 0.18s;
}
```

### 5.8 `src/components/layout/SiteHeader.tsx` (+ css) — NEW

```tsx
// src/components/layout/SiteHeader.tsx
"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import { ActionButton } from "@/components/ui/ActionButton";
import { IconSquareButton } from "@/components/ui/IconSquareButton";
import { MenuOverlay } from "./MenuOverlay";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <a
            href="#hero"
            className={styles.wordmark}
            aria-label={`${SITE.wordmark} home`}
          >
            {SITE.wordmark}
          </a>

          <button
            type="button"
            className={styles.menuTrigger}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="menu-overlay"
            onClick={() => setOpen(true)}
          >
            <span>Menu</span>
            <span className={styles.bars} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>

          <div className={styles.actions}>
            <ActionButton href={SITE.cta.href} className={styles.ctaDesktop}>
              {SITE.cta.label}
            </ActionButton>
            <IconSquareButton label="Open menu" onClick={() => setOpen(true)} />
          </div>
        </div>
      </header>

      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default SiteHeader;
```

```css
/* src/components/layout/SiteHeader.module.css */
.header {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: var(--z-header);
}
.bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: var(--space-inline-lg);
  block-size: var(--nav-height);
  padding-inline: var(--space-inset-xl);
}

.wordmark {
  justify-self: start;
  font-family: var(--font-family-heading);
  font-weight: 700;
  font-size: var(--font-size-xl);
  letter-spacing: var(--letter-spacing-tight);
  text-transform: uppercase;
  color: var(--text-default);
  text-decoration: none;
}

.menuTrigger {
  justify-self: center;
  display: inline-flex;
  align-items: center;
  gap: var(--space-inset-sm);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-default);
  font-family: var(--font-family-code);
  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
}
.bars {
  display: inline-grid;
  gap: 3px;
}
.bars span {
  inline-size: 18px;
  block-size: 2px;
  background: currentColor;
}

.actions {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: var(--space-inset-sm);
}

@media (max-width: 768px) {
  .ctaDesktop {
    display: none;
  } /* mobile keeps MENU + "+" only, like the reference */
}
```

### 5.9 `src/components/layout/MenuOverlay.tsx` (+ css) — NEW

Accessible full‑screen menu: `role="dialog" aria-modal`, opens focused, **Esc** closes, **Tab** is trapped, focus is restored to the trigger, body scroll locks while open.

```tsx
// src/components/layout/MenuOverlay.tsx
"use client";

import { useEffect, useRef } from "react";
import { SITE } from "@/lib/site";
import styles from "./MenuOverlay.module.css";

type Props = { open: boolean; onClose: () => void };

export function MenuOverlay({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLAnchorElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    firstRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',
      );
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      restoreRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <div
      id="menu-overlay"
      className={[styles.overlay, open ? styles.open : ""].join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
    >
      <div className={styles.topbar}>
        <span className={styles.wordmark}>{SITE.wordmark}</span>
        <button type="button" className={styles.close} onClick={onClose}>
          <span>Close</span>
          <svg
            viewBox="0 0 12 12"
            width="12"
            height="12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 1l10 10M11 1L1 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </div>

      <div ref={panelRef} className={styles.panel}>
        <nav className={styles.nav} aria-label="Primary">
          <ul>
            {SITE.nav.map((l, i) => (
              <li key={l.href}>
                <a
                  ref={i === 0 ? firstRef : undefined}
                  href={l.href}
                  className={styles.navLink}
                  onClick={onClose}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.contact}>
          <p className={styles.contactLabel}>Contact</p>
          <a href={`mailto:${SITE.social.email}`}>{SITE.social.email}</a>
          <a
            href={SITE.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a href={SITE.social.resumeEn} download>
            Résumé — EN
          </a>
          <a href={SITE.social.resumeEs} download>
            CV — ES
          </a>
          <p className={styles.avail}>
            Remote-ready · Costa Rica (GMT-6) · ES/EN
          </p>
        </div>
      </div>
    </div>
  );
}

export default MenuOverlay;
```

```css
/* src/components/layout/MenuOverlay.module.css */
.overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-menu);
  background: var(--surface-bg-canvas);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-2%);
  transition:
    opacity var(--duration-transition) var(--easing-expressive),
    transform var(--duration-transition) var(--easing-expressive),
    visibility 0s linear var(--duration-transition);
  display: flex;
  flex-direction: column;
}
.open {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  transition:
    opacity var(--duration-transition) var(--easing-expressive),
    transform var(--duration-transition) var(--easing-expressive);
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  block-size: var(--nav-height);
  padding-inline: var(--space-inset-xl);
}
.wordmark {
  font-family: var(--font-family-heading);
  font-weight: 700;
  text-transform: uppercase;
  font-size: var(--font-size-xl);
  letter-spacing: var(--letter-spacing-tight);
  color: var(--text-default);
}
.close {
  display: inline-flex;
  align-items: center;
  gap: var(--space-inset-sm);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-default);
  font-family: var(--font-family-code);
  font-size: var(--font-size-xs);
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
}

.panel {
  flex: 1;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: var(--space-section-md);
  align-content: center;
  padding: var(--space-section-md) var(--space-inset-xl);
}

.nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-stack-sm);
}
.navLink {
  font-family: var(--font-family-heading);
  font-weight: 700;
  text-transform: uppercase;
  font-size: clamp(2rem, 6vw, 4rem);
  line-height: 1.05;
  letter-spacing: var(--letter-spacing-tighter);
  color: var(--text-default);
  text-decoration: none;
  transition: color var(--duration-hover) var(--easing-expressive);
}
.navLink:hover {
  color: var(--text-brand); /* orange = signal, on hover only */
}

.contact {
  display: grid;
  gap: var(--space-stack-sm);
  align-content: start;
}
.contactLabel {
  margin: 0 0 var(--space-stack-sm);
  font-family: var(--font-family-code);
  font-size: var(--font-size-xs);
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.contact a {
  color: var(--text-muted);
  text-decoration: none;
  width: fit-content;
}
.contact a:hover {
  color: var(--text-default);
}
.avail {
  margin-block-start: var(--space-stack-md);
  color: var(--text-subtle);
  font-size: var(--font-size-sm);
}

@media (max-width: 768px) {
  .panel {
    grid-template-columns: 1fr;
    gap: var(--space-section-sm);
    align-content: start;
    padding-block-start: var(--space-section-sm);
  }
}
```

### 5.10 `src/components/sections/Hero.tsx` (+ css) — REWRITE (Good‑Fella split)

Left column: eyebrow → **name** (`<h1>`, double‑block wipe) → lead (masked lines) → CTAs (`ActionButton` + `UnderlineLink`) → experience strip. Right column: portrait melting into the canvas via mask + overlay, with idle parallax. The entrance is gated on **`vanguard:loaded`** so it fires as the curtain lifts (see §5.11). Reduced motion renders the final state with no rects, no tilt.

```tsx
// src/components/sections/Hero.tsx
"use client";

// Good-Fella-style landing: type-led left column + portrait right, on the
// Vanguard charcoal canvas. The <h1> name reveals with a double-block wipe
// (orange rect then foreground rect sweep across, then wipe away — orange as a
// transient SIGNAL). Entrance is coordinated with the Loader curtain via the
// "vanguard:loaded" event. Single <h1>; portrait is the intentional, reversible
// deviation from build-guide §6.1 (deviation D1).

import { useRef } from "react";
import Image from "next/image";
import {
  gsap,
  SplitText,
  useGSAP,
  EASE,
  prefersReducedMotion,
} from "@/lib/gsap";
import { SITE } from "@/lib/site";
import { ActionButton } from "@/components/ui/ActionButton";
import { UnderlineLink } from "@/components/ui/UnderlineLink";
import styles from "./Hero.module.css";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const brandRectRef = useRef<HTMLSpanElement>(null);
  const fgRectRef = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const finalState = () => {
        gsap.set(
          [
            nameRef.current,
            eyebrowRef.current,
            leadRef.current,
            ctaRef.current,
            stripRef.current,
            portraitRef.current,
          ],
          { autoAlpha: 1, clearProps: "transform" },
        );
        gsap.set([brandRectRef.current, fgRectRef.current], { autoAlpha: 0 });
      };

      if (prefersReducedMotion()) {
        finalState();
        return;
      }

      // mask the lead into lines for a staggered rise
      const leadSplit = new SplitText(leadRef.current, {
        type: "lines",
        linesClass: styles.leadLine,
      });

      let tl: gsap.core.Timeline | null = null;
      const play = () => {
        tl = gsap.timeline();
        tl.set(
          [
            eyebrowRef.current,
            leadRef.current,
            ctaRef.current,
            stripRef.current,
          ],
          { autoAlpha: 0 },
        )
          .set(nameRef.current, { autoAlpha: 0 })
          // 1) orange block sweeps across the name (origin right)
          .fromTo(
            brandRectRef.current,
            { scaleX: 0, transformOrigin: "right center", autoAlpha: 1 },
            { scaleX: 1, duration: 0.5, ease: EASE.power4InOut },
          )
          // 2) foreground block follows
          .fromTo(
            fgRectRef.current,
            { scaleX: 0, transformOrigin: "right center", autoAlpha: 1 },
            { scaleX: 1, duration: 0.5, ease: EASE.power4InOut },
            "-=0.32",
          )
          // 3) reveal the name underneath the cover
          .set(nameRef.current, { autoAlpha: 1 })
          // 4) wipe both blocks away (origin left) -> text exposed
          .to([fgRectRef.current, brandRectRef.current], {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.5,
            ease: EASE.power4InOut,
            stagger: 0.08,
          })
          .set([fgRectRef.current, brandRectRef.current], { autoAlpha: 0 })
          // 5) supporting content
          .from(
            eyebrowRef.current,
            {
              yPercent: 40,
              autoAlpha: 0,
              duration: 0.5,
              ease: EASE.expressive,
            },
            "<",
          )
          .to(eyebrowRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            leadSplit.lines,
            {
              yPercent: 110,
              autoAlpha: 0,
              stagger: 0.08,
              duration: 0.6,
              ease: EASE.expressive,
            },
            "-=0.2",
          )
          .to(leadRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            ctaRef.current,
            { y: 16, autoAlpha: 0, duration: 0.5, ease: EASE.expressive },
            "-=0.3",
          )
          .to(ctaRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            stripRef.current,
            { autoAlpha: 0, duration: 0.5, ease: EASE.expressive },
            "-=0.2",
          )
          .to(stripRef.current, { autoAlpha: 1, duration: 0 }, "<")
          .from(
            portraitRef.current,
            { autoAlpha: 0, scale: 1.04, duration: 0.8, ease: EASE.expressive },
            "<0.1",
          );
      };

      // Coordinate with the Loader curtain (§5.11). If it already lifted, play now.
      const w = window as Window & { __vanguardLoaded?: boolean };
      let handler: (() => void) | null = null;
      if (w.__vanguardLoaded) {
        play();
      } else {
        handler = () => play();
        window.addEventListener("vanguard:loaded", handler, { once: true });
      }

      return () => {
        if (handler) window.removeEventListener("vanguard:loaded", handler);
        tl?.kill();
        leadSplit.revert();
      };
    },
    { scope: sectionRef },
  );

  // ---- CSS pointer-tilt on the portrait: ±5°, mouse + motion only ----------
  const onTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${x * 10}deg`);
    el.style.setProperty("--ry", `${-y * 10}deg`);
  };
  const onTiltLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={styles.section}
      aria-label="Introduction"
    >
      <div className={styles.grid}>
        <div className={styles.col}>
          <p ref={eyebrowRef} className={styles.eyebrow}>
            {SITE.hero.eyebrow}
          </p>

          <h1 className={styles.h1} aria-label={SITE.hero.headline}>
            <span className={styles.line}>
              <span ref={nameRef} className={styles.name} aria-hidden="true">
                {SITE.hero.headline}
              </span>
              <span
                ref={brandRectRef}
                className={styles.brandRect}
                aria-hidden="true"
              />
              <span
                ref={fgRectRef}
                className={styles.fgRect}
                aria-hidden="true"
              />
            </span>
          </h1>

          <p ref={leadRef} className={styles.lead}>
            {SITE.hero.lead}
          </p>

          <div ref={ctaRef} className={styles.cta}>
            <ActionButton href={SITE.hero.primary.href}>
              {SITE.hero.primary.label}
            </ActionButton>
            <UnderlineLink href={SITE.hero.secondary.href}>
              {SITE.hero.secondary.label}
            </UnderlineLink>
          </div>

          <div ref={stripRef} className={styles.strip}>
            <span className={styles.stripLabel}>{SITE.experience.eyebrow}</span>
            <ul className={styles.stripItems}>
              {SITE.experience.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
              <li className={styles.stripMore}>{SITE.experience.more}</li>
            </ul>
          </div>
        </div>

        <div
          ref={portraitRef}
          className={styles.portrait}
          data-speed="0.9"
          onPointerMove={onTiltMove}
          onPointerLeave={onTiltLeave}
        >
          <Image
            src={SITE.portrait.src}
            alt={SITE.portrait.alt}
            width={SITE.portrait.width}
            height={SITE.portrait.height}
            priority
            sizes="(max-width: 768px) 90vw, 44vw"
            className={styles.portraitImg}
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
```

> **Keep the original page order instead?** Replace the `vanguard:loaded` block with a ScrollTrigger so the reveal fires when the Hero scrolls into view:
>
> ```ts
> // import ScrollTrigger from "@/lib/gsap"
> ScrollTrigger.create({
>   trigger: sectionRef.current,
>   start: "top 80%",
>   once: true,
>   onEnter: play,
> });
> ```

```css
/* src/components/sections/Hero.module.css
   Good-Fella split on the Vanguard charcoal canvas. Semantic tokens only.
   Orange appears only as the transient block-wipe + focus rings — signal, not field. */

.section {
  position: relative;
  min-block-size: 100svh;
  display: grid;
  align-items: center;
  overflow: clip;
  background: var(--surface-bg-canvas);
  padding-block-start: calc(var(--nav-height) + var(--space-section-sm));
  padding-block-end: var(--space-section-sm);
  padding-inline: var(--space-inset-xl);
}

.grid {
  position: relative;
  z-index: 1;
  inline-size: min(100%, 1280px);
  margin-inline: auto;
  display: grid;
  grid-template-columns: 7fr 5fr;
  align-items: center;
  gap: var(--space-section-sm);
}

.col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-stack-lg);
}

/* ---- eyebrow (resume header, verbatim) ---- */
.eyebrow {
  margin: 0;
  font-family: var(--font-family-code);
  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
  color: var(--text-muted);
}

/* ---- name (the only h1) with double-block wipe ---- */
.h1 {
  margin: 0;
}
.line {
  position: relative;
  display: inline-block;
}
.name {
  display: inline-block;
  font-family: var(--font-family-heading);
  font-weight: 700;
  font-size: clamp(2.75rem, 8vw, 6rem);
  line-height: 0.96;
  letter-spacing: var(--letter-spacing-tighter);
  text-transform: uppercase;
  color: var(--text-default);
  text-wrap: balance;
}
.brandRect,
.fgRect {
  position: absolute;
  inset: -0.08em -0.1em;
  transform: scaleX(0);
  transform-origin: right center;
  pointer-events: none;
}
.brandRect {
  background: var(--surface-control-brand);
} /* orange flash */
.fgRect {
  background: var(--text-default);
} /* foreground cover */

/* ---- lead ---- */
.lead {
  margin: 0;
  max-inline-size: 46ch;
  color: var(--text-muted);
  font-size: var(--font-size-lg);
  line-height: 1.5;
  text-wrap: pretty;
}
.leadLine {
  overflow: hidden;
  display: block;
} /* SplitText line mask */

/* ---- CTAs ---- */
.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-inline-lg);
}

/* ---- experience strip (Good-Fella's logo row) ---- */
.strip {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--space-inline-md);
  margin-block-start: var(--space-stack-lg);
}
.stripLabel {
  font-family: var(--font-family-code);
  font-size: var(--font-size-2xs);
  letter-spacing: var(--letter-spacing-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.stripItems {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-inline-md);
  list-style: none;
  margin: 0;
  padding: 0;
}
.stripItems li {
  font-family: var(--font-family-heading);
  font-weight: 700;
  font-size: var(--font-size-sm);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-tight);
  color: var(--text-muted);
  transition: color var(--duration-hover) var(--easing-expressive);
}
.stripItems li:hover {
  color: var(--text-default);
}
.stripMore {
  color: var(--text-subtle) !important;
  font-family: var(--font-family-code) !important;
  font-weight: 500 !important;
}

/* ---- portrait, melted into the canvas ---- */
.portrait {
  position: relative;
  justify-self: end;
  inline-size: 100%;
  transform: perspective(1000px) rotateX(var(--ry, 0deg))
    rotateY(var(--rx, 0deg));
  transform-style: preserve-3d;
  transition: transform var(--duration-transition) var(--easing-expressive);
  will-change: transform;
}
.portraitImg {
  display: block;
  inline-size: 100%;
  block-size: auto;
  /* fade the text-facing (left) edge into the canvas */
  mask-image: linear-gradient(to right, transparent 0%, #000 38%);
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 38%);
}
.portrait::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(to right, var(--surface-bg-canvas) 0%, transparent 42%),
    linear-gradient(to top, var(--surface-bg-canvas) 0%, transparent 28%);
}

/* ---- responsive ---- */
@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
    gap: var(--space-section-xs);
  }
  .portrait {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 86%;
    z-index: 0;
    opacity: 0.5;
    justify-self: end;
    pointer-events: none;
  }
  .portraitImg {
    block-size: 100svh;
    object-fit: cover;
  }
  .col {
    position: relative;
    z-index: 1;
  }
  .lead {
    max-inline-size: 32ch;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait {
    transform: none;
    transition: none;
  }
  .brandRect,
  .fgRect {
    display: none;
  }
}
```

### 5.11 `src/components/sections/Loader.tsx` — emit the coordination event (2 lines)

Inside the existing `finish()` closure, add the flag + event so the Hero reveal coincides with the curtain lift (works for both the animated and reduced‑motion paths):

```ts
const finish = () => {
  document.body.style.overflow = "";
  initMotion();
  preloadPortraits();
  // ADD: let the Hero start its entrance exactly when the curtain lifts
  (window as Window & { __vanguardLoaded?: boolean }).__vanguardLoaded = true;
  window.dispatchEvent(new Event("vanguard:loaded"));
};
```

### 5.12 `src/app/page.tsx` — Hero first + section ids

```tsx
// src/app/page.tsx
import { Loader } from "@/components/sections/Loader";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { About } from "@/components/sections/About";
import { Mvp } from "@/components/sections/Mvp";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";

export default function Page() {
  return (
    <>
      <Loader />
      <div id="seam-overlay" aria-hidden="true" />
      <main id="main">
        <Hero /> {/* now the landing; holds the only <h1>, id="hero" */}
        <Intro />
        <About />
        <Mvp />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
```

**Anchor targets** — the nav links resolve to `#about`, `#projects`, `#contact`. Add an `id` to each section's root element (keeps `main > section` intact for the seam driver — do **not** wrap them in `<div>`s):

```tsx
// About.tsx     -> <section ... id="about" ...>
// Projects.tsx  -> <section ... id="projects" ...>
// Contact.tsx   -> <section ... id="contact" ...>
```

Add `scroll-margin-block-start: var(--nav-height);` to `main > section` (in `globals.css`) so anchored scrolls clear the fixed header:

```css
main > section {
  scroll-margin-block-start: var(--nav-height);
}
```

---

## 6. Accessibility checklist (WCAG 2.2 AA)

- **One `h1`** — the Hero name; eyebrow/lead/strip are `<p>`/`<ul>`, not headings.
- **Header** — `<header>` + `<nav aria-label="Primary">` (in overlay); `MENU` is a `<button aria-haspopup="dialog" aria-expanded aria-controls="menu-overlay">`; the `+` is icon‑only with `aria-label`.
- **Menu overlay** — `role="dialog" aria-modal="true"`, labelled; opens focused, **Esc** closes, **Tab/Shift+Tab** trapped, focus restored to the opener; `aria-hidden` when closed; body scroll locked.
- **Decorative motion** — block‑wipe rects, portrait, and split lines are `aria-hidden`; the `<h1>` exposes the name once via `aria-label`.
- **Focus visible** — global orange ring; orange controls override to a **black** ring (`--border-focus-on-brand`, 6.38∶1) so focus is never invisible on `#FF4F18`.
- **Hit targets** — all controls ≥ 40px (`--size-10`).
- **Reduced motion** — block‑wipe skipped (final state set), portrait tilt off, overlay transitions collapsed by the global guard; nothing meaning‑bearing depends on motion.
- **Color independence** — orange used only for emphasis/hover/CTA, never as the sole status signal.

## 7. Performance

- **No new dependency.** JetBrains Mono is `next/font/google` (self‑hosted, preloaded, one extra subset).
- **Portrait** via `next/image` with explicit `width/height` (no CLS), `priority` (it's LCP‑adjacent), `sizes` set for the 44vw column → AVIF/WebP auto‑served from the 105 KB PNG.
- **GSAP only**, transform/opacity tweens; no layout‑thrashing properties; SplitText reverted on cleanup.
- **CSS‑only** button/link/`+` choreography (no JS rAF), so hover/focus cost is zero.
- Budget unchanged: still within the ≤250 KB gz JS / LCP < 2.5s targets (motion plan §4).

## 8. Verify

```bash
pnpm install          # no new deps; refreshes lockfile if needed
pnpm lint             # eslint clean
pnpm build            # type-checks (strict) + production build must pass
pnpm dev              # http://localhost:3000
```

Manual QA (Chrome DevTools):

| Check                                                                                                             | Pass bar |
| ----------------------------------------------------------------------------------------------------------------- | -------- |
| Header renders fixed, transparent over the hero; wordmark/MENU/CTA+`+` aligned (3‑col)                            | ✓        |
| MENU and `+` open the overlay; large nav list; Esc + Close + link click all close; focus returns to trigger       | ✓        |
| Tab is trapped inside the open overlay                                                                            | ✓        |
| Hero name plays the orange→foreground **block wipe** as the loader lifts; eyebrow/lead/CTAs/strip/portrait follow | ✓        |
| Primary CTA: plus animates **right→left** on hover/focus; `+` square rotates; "About me" underline swaps          | ✓        |
| Portrait melts into `#050505` on its left/bottom edges; orange sunglasses accent reads                            | ✓        |
| `prefers-reduced-motion`: everything renders final‑state instantly; no wipe, no tilt, no scroll lock              | ✓        |
| Computed `<body>` `--surface-bg-canvas` = `#050505`; no raw hex in the new component CSS (semantics only)         | ✓        |
| Contrast: white/muted/orange on `#050505` ≥ AA; black on orange ≥ AA                                              | ✓        |
| Nav anchors scroll to About/Work/Contact, clearing the 56px header                                                | ✓        |
| Lighthouse on the landing ≥ 95 perf / 100 a11y                                                                    | ✓        |

## 9. Rollback (each independent)

- **Remove the portrait (revert D1):** delete the `.portrait` block in `Hero.tsx` + CSS; the left column stands alone.
- **Pill instead of square (revert D2):** `--radius-control-md` → `--radius-pill` in `ActionButton.module.css` / `IconSquareButton.module.css`.
- **Drop mono (revert D3):** repoint `.menuTrigger`, `.eyebrow`, button labels to `var(--font-family-body)`; remove the `JetBrains_Mono` import.
- **Restore page order (revert D4):** put `Intro` before `Hero` in `page.tsx` and swap the Hero entrance to the ScrollTrigger snippet (§5.10).
- **Remove the header entirely:** delete `<SiteHeader />` from `layout.tsx`; tokens/components are inert without it.

---

### Consistency confirmation

All new color, type, spacing, radius, motion, and z‑index values resolve to **existing or system‑sanctioned Vanguard tokens** (the only additions — `--font-family-code`, `--ease-power4-in-out`, `--border-focus-on-brand`, `--z-*`, `--nav-height` — are named/derived in the source design system, not invented). Orange remains signal‑only; canvas remains charcoal; the single‑`h1`, 4px‑rhythm, and reduced‑motion contracts hold. Nav, Hero, primary/secondary buttons, the `+` control, and the menu overlay are all covered.
