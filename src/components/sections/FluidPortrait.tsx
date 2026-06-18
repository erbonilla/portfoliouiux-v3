"use client";

// src/components/three/FluidPortrait.tsx
// Tier-3 WebGL fluid reveal for the About portrait. Lazy-loaded — this module
// (and three.js) is only fetched when About.tsx renders it, which only happens
// after the section scrolls into view on a gated, capable client. It therefore
// never enters the initial bundle and cannot regress LCP (motion §3.4).
//
// Effect: the orange ("ignited") frame liquid-reveals over the grayscale frame
// via domain-warped simplex noise; the pointer pushes the liquid front, so the
// brand "flows in" under the cursor. A single full-frame plane + fragment
// shader — no FBO ping-pong — keeps it GPU-cheap and trivially disposable.
//
// Lifecycle: textures load → reveal tweens 0→1 once → idle flow + pointer warp.
// Renders nothing meaningful until WebGL is up; the <img> fallback in About sits
// underneath, so any failure degrades to the static portrait with no flash.
// Raf pauses when the canvas is offscreen; everything is disposed on unmount.

import { useEffect, useRef } from "react";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";

type Props = {
  grayscaleSrc: string;
  orangeSrc: string;
  className?: string;
  onReady?: () => void;
};

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uGray;
  uniform sampler2D uOrange;
  uniform float uTime;
  uniform float uReveal;        // 0..1 one-shot liquid sweep
  uniform vec2  uMouse;         // 0..1 pointer, smoothed
  uniform float uMouseStrength; // 0..1 decays after movement
  uniform vec2  uRes;           // canvas px
  uniform vec2  uImgRes;        // texture px (for cover fit)

  // --- Ashima simplex noise (2D) ---------------------------------------
  vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec2 mod289(vec2 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                          + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // background-cover UV so the portrait never stretches
  vec2 coverUv(vec2 uv){
    vec2 ratio = vec2(
      min((uRes.x / uRes.y) / (uImgRes.x / uImgRes.y), 1.0),
      min((uRes.y / uRes.x) / (uImgRes.y / uImgRes.x), 1.0)
    );
    return (uv - 0.5) * ratio + 0.5;
  }

  void main(){
    vec2 uv = coverUv(vUv);
    float t = uTime * 0.12;

    // flowing domain-warped displacement -> liquid feel
    vec2 warp = vec2(
      snoise(uv * 3.0 + vec2(t, 0.0)),
      snoise(uv * 3.0 + vec2(0.0, t) + 100.0)
    );

    // pointer pushes the liquid locally
    vec2 toMouse = vUv - uMouse;
    float d = length(toMouse);
    float ripple = smoothstep(0.32, 0.0, d) * uMouseStrength;
    warp += normalize(toMouse + 1e-4) * ripple * 0.7;

    vec2 disp = warp * 0.018;

    // liquid reveal mask: global sweep + noise boundary + pointer
    float n = snoise(uv * 2.4 + vec2(t * 0.6, -t * 0.4)) * 0.5 + 0.5;
    float field = (1.0 - vUv.y) * 0.55 + n * 0.45 + ripple * 0.6;
    float edge = 1.2 - uReveal * 1.4;
    float mask = smoothstep(edge - 0.16, edge + 0.16, field);

    vec3 gray   = texture2D(uGray,   uv + disp * 0.5).rgb;
    vec3 orange = texture2D(uOrange, uv + disp).rgb;
    vec3 col = mix(gray, orange, clamp(mask, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function FluidPortrait({
  grayscaleSrc,
  orangeSrc,
  className,
  onReady,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: WebGLRenderer | null = null;
    let raf = 0;
    let disposed = false;
    let running = true;
    let mouseStrength = 0;
    const mouse = new Vector2(0.5, 0.5);
    const mouseTarget = new Vector2(0.5, 0.5);

    let glCtx: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return; // hard fail → fallback <img> stays visible underneath
    }

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new PlaneGeometry(2, 2);

    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uGray: { value: null as Texture | null },
        uOrange: { value: null as Texture | null },
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uMouseStrength: { value: 0 },
        uRes: { value: new Vector2(1, 1) },
        uImgRes: { value: new Vector2(1, 1) },
      },
    });

    const mesh = new Mesh(geometry, material);
    scene.add(mesh);

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);
    glCtx = renderer.getContext();

    const setSize = () => {
      if (!renderer) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      (material.uniforms.uRes.value as Vector2).set(
        w * Math.min(window.devicePixelRatio || 1, 2),
        h * Math.min(window.devicePixelRatio || 1, 2),
      );
    };
    setSize();

    // --- load both textures, then start ---------------------------------
    const loader = new TextureLoader();
    let loaded = 0;
    const onTex = (uni: "uGray" | "uOrange", tex: Texture) => {
      tex.colorSpace = SRGBColorSpace;
      material.uniforms[uni].value = tex;
      if (uni === "uOrange" && tex.image) {
        (material.uniforms.uImgRes.value as Vector2).set(
          tex.image.width,
          tex.image.height,
        );
      }
      loaded += 1;
      if (loaded === 2 && !disposed) startReveal();
    };
    loader.load(grayscaleSrc, (t) => onTex("uGray", t));
    loader.load(orangeSrc, (t) => onTex("uOrange", t));

    // one-shot reveal tween (manual, no GSAP dependency in this chunk)
    let revealStart = 0;
    const REVEAL_MS = 1500;
    const startReveal = () => {
      onReady?.();
      revealStart = performance.now();
    };

    // pause raf when offscreen
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running && !raf && !disposed) raf = requestAnimationFrame(tick);
      },
      { threshold: 0 },
    );
    io.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      mouseTarget.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
      mouseStrength = 1;
    };
    container.addEventListener("pointermove", onPointerMove);

    const onResize = () => setSize();
    window.addEventListener("resize", onResize);

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);

    let last = performance.now();
    const tick = () => {
      raf = 0;
      if (disposed || !renderer || !running) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      material.uniforms.uTime.value += dt;

      // ease pointer + decay strength
      mouse.lerp(mouseTarget, 0.12);
      mouseStrength = Math.max(0, mouseStrength - dt * 0.9);
      (material.uniforms.uMouse.value as Vector2).copy(mouse);
      material.uniforms.uMouseStrength.value = mouseStrength;

      if (revealStart > 0) {
        const p = Math.min((now - revealStart) / REVEAL_MS, 1);
        // easeOutCubic
        material.uniforms.uReveal.value = 1 - Math.pow(1 - p, 3);
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // --- teardown -------------------------------------------------------
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      container.removeEventListener("pointermove", onPointerMove);
      renderer?.domElement.removeEventListener("webglcontextlost", onLost);
      (material.uniforms.uGray.value as Texture | null)?.dispose();
      (material.uniforms.uOrange.value as Texture | null)?.dispose();
      geometry.dispose();
      material.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      // best-effort context release
      const lose = glCtx?.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    };
  }, [grayscaleSrc, orangeSrc, onReady]);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}
