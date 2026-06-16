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
