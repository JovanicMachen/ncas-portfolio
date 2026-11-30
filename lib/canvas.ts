"use client";

/** Shared helpers for the procedural canvas artwork. */

export const TAU = Math.PI * 2;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Size a canvas's backing store to its CSS box (or an explicit logical size) and return a scaled context. */
export function fitCanvas(canvas: HTMLCanvasElement, opts: { width?: number; height?: number; dpr?: number } = {}) {
  const rect = canvas.getBoundingClientRect();
  const w = opts.width ?? Math.max(1, rect.width);
  const h = opts.height ?? Math.max(1, rect.height);
  const dpr = opts.dpr ?? Math.min(window.devicePixelRatio || 1, 2);
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

/**
 * Register synchronous print handlers. `before` must draw a static frame immediately,
 * because the browser snapshots the canvas right after `beforeprint` returns.
 */
export function onPrint(before: () => void, after: () => void) {
  window.addEventListener("beforeprint", before);
  window.addEventListener("afterprint", after);
  return () => {
    window.removeEventListener("beforeprint", before);
    window.removeEventListener("afterprint", after);
  };
}

/** Track whether an element is on screen, so animation loops can idle when it is not. */
export function watchVisibility(el: Element, cb: (visible: boolean) => void) {
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: "120px" });
  io.observe(el);
  return () => io.disconnect();
}

export type Theme = { ink: string; cobalt: string; paper: string; rule: string; mute: string };

/** Light palette, also used for every print snapshot. Values are "r,g,b" for use in rgba(). */
export const LIGHT: Theme = { ink: "22,22,22", cobalt: "52,89,199", paper: "248,247,244", rule: "216,213,206", mute: "95,94,90" };

/** Current theme colours read from the CSS variables. */
export function themeColors(): Theme {
  const cs = getComputedStyle(document.documentElement);
  const get = (n: string, f: string) => (cs.getPropertyValue(n).trim() || f).split(/\s+/).join(",");
  return {
    ink: get("--c-ink", LIGHT.ink),
    cobalt: get("--c-cobalt", LIGHT.cobalt),
    paper: get("--c-paper", LIGHT.paper),
    rule: get("--c-rule", LIGHT.rule),
    mute: get("--c-mute", LIGHT.mute),
  };
}

export function onThemeChange(cb: () => void) {
  window.addEventListener("themechange", cb);
  return () => window.removeEventListener("themechange", cb);
}

export function monoFont(px: number) {
  const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
  return `${px}px ${fam}, ui-monospace, monospace`;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
