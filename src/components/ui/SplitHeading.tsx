"use client";

import { useRef } from "react";
import {
  EASE_EXPRESSIVE,
  SplitText,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from "@/lib/gsap";
import styles from "./SplitHeading.module.css";

type SplitHeadingProps = {
  children: string;
  className?: string;
  level?: 1 | 2 | 3;
};

export function SplitHeading({
  children,
  className,
  level = 2,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const Heading = `h${level}` as const;

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;

      const split = new SplitText(ref.current, {
        type: "lines,chars",
        linesClass: styles.line,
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
    <Heading
      ref={ref}
      className={[styles.heading, className].filter(Boolean).join(" ")}
      aria-label={children}
    >
      <span aria-hidden="true">{children}</span>
    </Heading>
  );
}
