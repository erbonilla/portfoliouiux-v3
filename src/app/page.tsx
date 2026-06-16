// src/app/page.tsx
// The complete page, in spec order (motion plan §2):
//   Loader → Intro → Hero → About → MVP → Projects → Contact.
// The Loader's onComplete fires the global drivers (parallax, scroll-tint,
// section crossfade) via lib/motion.ts. The #seam-overlay is the fixed element
// the section-crossfade driver dissolves between chapters (§3.1).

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
        <Hero />
        <Intro />
        <About />
        <Mvp />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
