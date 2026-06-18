// src/lib/content.ts
// Single source of truth for gallery copy. Every claim here traces to:
//   - Osteóplus case study (build-guide §6.3)
//   - Atlan case-study meta + resume "Selected work" copy
//   - resume facts (build-guide §2)
// Components MUST import from here and never hardcode claims (claim audit, check 13).

export type ProjectSide = "left" | "right";
export type ProjectStatus = "case-study" | "wip";

export interface ProjectButton {
  label: string;
  href: string;
  variant: "secondary" | "link"; // "View case study" = secondary; "Live product" = muted link
  external?: boolean;
  download?: boolean;
}

export interface Project {
  id: string;
  status: ProjectStatus;
  side: ProjectSide; // which side the media sits on
  eyebrow: string; // label/md, uppercase
  headline: string; // heading/h3
  oneLiner?: string; // body copy; omitted for WIP
  chips: string[]; // label/sm tags
  /** Project hue — ONLY ever rendered inside the glass card, never on the canvas (guide §5). */
  accent: string;
  media: {
    type: "image" | "video";
    src: string; // primary (composited WebP/AVIF or mp4)
    fallback?: string; // sized fallback
    poster?: string; // video poster
    alt: string;
    width: number;
    height: number;
  };
  buttons: ProjectButton[];
  notifyMailto?: string; // WIP only
}

export interface AboutContent {
  portrait: {
    grayscaleSrc: string;
    orangeSrc: string;
    alt: string;
    width: number;
    height: number;
  };
  eyebrow: string;
  title: string;
  body: string[][];
  capabilityTags: string[];
  resumeLinks: ProjectButton[];
  location: string;
  experience: string[];
  credential: {
    eyebrow: string;
    title: string;
    meta: string;
  };
}

export const ABOUT: AboutContent = {
  portrait: {
    grayscaleSrc: "/assets/me-grayscale.png",
    orangeSrc: "/assets/me-orange.png",
    alt: "Edgar Bonilla G., UX/UI designer",
    width: 1672,
    height: 941,
  },
  eyebrow: "About",
  title: "The coach who became a designer.",
  body: [
    [
      "Twenty-plus years on the frontline of technical support — ",
      "HP",
      ", ",
      "Amazon",
      ", ",
      "Kyndryl",
      " — running parallel with two decades coaching endurance athletes as founder of ",
      "Oxygeno\u00a0Coaching",
      ".",
    ],
    [
      "Both worlds taught the same lesson: people use products under pressure — post-care states, low digital confidence, fatigue, and glare. I design for those constraints, end to end, and every decision is researched, documented, and owned.",
    ],
  ],
  capabilityTags: [
    "Research synthesis",
    "IA",
    "Design systems & tokens",
    "WCAG 2.2 AA",
    "Usability testing",
    "Bilingual ES/EN product design",
    "AI-assisted workflow, decisions owned",
  ],
  resumeLinks: [
    {
      label: "Resume — EN",
      href: "/assets/edgar-bonilla-resume.pdf",
      variant: "secondary",
      download: true,
    },
    {
      label: "CV — ES",
      href: "/assets/edgar-bonilla-resume-es.pdf",
      variant: "link",
      download: true,
    },
  ],
  location: "Currently based in Zarcero, Alajuela, Costa Rica · Remote-ready",
  experience: [
    "Kyndryl 2021–now",
    "Amazon 2020–21",
    "HP 2005–13",
    "Oxygeno Coaching founder 2015–20",
  ],
  credential: {
    eyebrow: "Founder & Head Coach",
    title: "Oxygeno Coaching · 2015–2020",
    meta: "Endurance athletes from sprint to Ironman to ultra",
  },
};

export const PROJECTS: Project[] = [
  {
    id: "osteoplus",
    status: "case-study",
    side: "left",
    eyebrow: "HEALTHCARE · REHAB PWA · 2026",
    headline:
      "From medical repository to Action Dashboard — a senior-friendly rehab PWA.",
    oneLiner:
      "A senior-first rehabilitation companion that turns a clinic's medical records into a daily, do-this-next action surface — built for low digital confidence, large targets, and bilingual care.",
    chips: [
      "WCAG 2.2 AA",
      "48/56px targets",
      "ES/EN",
      "North Star: Weekly Adherence Rate",
      "39 components / 442 variants",
    ],
    accent: "#14B8A6",
    media: {
      type: "image",
      src: "/assets/asset-01-osteoplus-wide-duo.webp",
      fallback: "/assets/asset-01-osteoplus-wide-duo.png",
      alt: "Osteóplus rehab PWA — Today view and clinic home, side by side.",
      width: 1600,
      height: 1000,
    },
    buttons: [
      {
        label: "View case study",
        href: "https://case-study-osteoplus.vercel.app",
        variant: "secondary",
        external: true,
      },
      {
        label: "Live product",
        href: "https://osteoplus-v2-9.vercel.app/es",
        variant: "link",
        external: true,
      },
    ],
  },
  {
    id: "atlan",
    status: "case-study",
    side: "right",
    eyebrow: "SPORTS · ENDURANCE TELEMETRY · 2026",
    headline:
      "Liquid Precision & The Quiet Sage — an offline-first coaching PWA for executive endurance athletes.",
    oneLiner:
      "High-contrast pacing views that stay readable under glare, fatigue and motion; a high-legibility wet-mode theme; a tokenized endurance design system — grounded in 25+ years of real coaching.",
    chips: [
      "Offline-first PWA",
      "Bilingual ES/EN",
      "Wet-mode legibility",
      "Self-initiated concept",
    ],
    accent: "#061A26", // deep-ocean case-study theme; product teal #0E8A9A also lives inside the card
    media: {
      type: "image",
      src: "/assets/asset-03-atlan-wide-hero.webp",
      fallback: "/assets/asset-03-atlan-wide-hero.png",
      alt: "Atlan Performance — offline-first endurance coaching PWA homepage.",
      width: 1600,
      height: 1000,
    },
    buttons: [
      {
        label: "View case study",
        href: "https://case-study-atlan.vercel.app/",
        variant: "secondary",
        external: true,
      },
      {
        label: "Live product",
        href: "https://atlan-performance.vercel.app/",
        variant: "link",
        external: true,
      },
    ],
  },
  {
    id: "endurance-coach",
    status: "wip",
    side: "left",
    eyebrow: "IN PROGRESS",
    headline: "Endurance Coach",
    // NO oneLiner, NO feature claims — honest WIP card (guide §1.6, check 13).
    chips: ["Case study in progress"],
    accent: "#0E8A9A",
    media: {
      type: "video",
      src: "/assets/asset-05-endurance-coach-teaser-video.mp4",
      alt: "Endurance Coach — teaser, work in progress.",
      width: 1600,
      height: 1000,
    },
    buttons: [],
    notifyMailto:
      "mailto:erbonilla@outlook.com?subject=Endurance%20Coach%20—%20notify%20me",
  },
];
