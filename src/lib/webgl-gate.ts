// src/lib/webgl-gate.ts
// Tier-3 promotion gate (motion §0 / §3.4). The WebGL fluid reveal is an
// enhancement that may NEVER block the initial paint, regress LCP, or run where
// it would hurt: it loads only when ALL of these hold. Anything false → the
// section falls back to the CSS/GSAP crossfade (the documented Tier-1 path).

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** True only on a capable, motion-allowed, mouse-driven, WebGL-supporting client. */
export function canEnableWebGL(): boolean {
  if (typeof window === "undefined") return false;

  // 1. Respect reduced motion — the fluid reveal is motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  // 2. Need a fine pointer (mouse). Touch/coarse pointers get the static path,
  //    both for interaction quality and to spare mobile GPUs/battery.
  if (!window.matchMedia("(pointer: fine)").matches) return false;

  const nav = navigator as NavigatorWithMemory;

  // 3. Memory floor (build guide budget discipline). Absent => assume OK.
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return false;

  // 4. Honor Data Saver.
  if (nav.connection?.saveData) return false;

  // 5. Actual WebGL support.
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}
