"use client";

import { useEffect, useRef } from "react";
import { clamp, fitCanvas, LIGHT, onPrint, onThemeChange, prefersReducedMotion, smoothstep, TAU, themeColors, watchVisibility, type Theme } from "@/lib/canvas";

/**
 * A twisting ribbon of curves.
 *
 *   yᵢ(x,t) = c(x,t) + vᵢ · H · cos(2π·0.62u − 0.18t + 0.9 + 0.85vᵢ) + Σ ripples
 *
 * The cosine "spread" term passes through zero, so the family of lines pinches together and
 * flips over like a twisted ribbon; the small vᵢ-dependent phase makes each line cross at a
 * slightly different x, giving the woven look. The strands are drawn hair-thin.
 *
 * Moving the cursor combs the strands apart; clicking sends one soft swell outward — a single
 * smooth, non-oscillating pulse (the derivative of a Gaussian) that eases in and decays:
 *
 *   Δy = a · (1 − e^{−6τ}) · e^{−λτ} · (d/σ) · exp(½ − d²/2σ²),   d = r − cτ
 */

type Ripple = { x: number; y: number; t0: number; a: number };

/** Shared with the hold-to-explain panel so the numbers it shows are the ones actually drawn. */
export const FIELD = { C: 260, SIGMA: 72, DECAY: 1.1, LENS_R: 150 };
export function fieldGeometry(w: number, h: number) {
  const n = Math.round(clamp(h / 5, 60, 130));
  const step = Math.max(2.5, w / 420);
  const samples = Math.floor((w + step) / step) + 1;
  return { n, step, samples };
}
const C = 260; // wavefront speed, px/s
const SIGMA = 72;
const DECAY = 1.1;

function render(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, ripples: Ripple[], lens: { x: number; y: number; s: number }, col: Theme, now: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = "round";
  const { n, step } = fieldGeometry(w, h);
  const T = t * 0.001;
  const H = h * 0.56;
  const cy = h * 0.38;
  const live = ripples.map((r) => ({ ...r, age: (now - r.t0) / 1000 })).filter((r) => r.age >= 0);

  for (let i = 0; i < n; i++) {
    const v = i / (n - 1) - 0.5;
    const accent = i % 10 === 4;
    ctx.beginPath();
    for (let x = 0; x <= w + step; x += step) {
      const u = x / w;
      const twist = Math.cos(TAU * 0.62 * u - 0.18 * T + 0.9 + 0.85 * v);
      let y =
        cy +
        v * H * twist +
        h * 0.09 * Math.sin(TAU * 0.85 * u + 0.22 * T) +
        h * 0.025 * Math.sin(TAU * 2.2 * u - 0.37 * T + 2.2 * v);
      // ribbon fades into the left edge so it reads as entering the frame
      y += (1 - smoothstep(0, 0.12, u)) * v * h * 0.08;

      const y0 = y;
      for (const r of live) {
        const dx = x - r.x, dy = y0 - r.y;
        const d = Math.sqrt(dx * dx + dy * dy) - C * r.age;
        if (d > 3.5 * SIGMA || d < -3.5 * SIGMA) continue;
        const s = d / SIGMA;
        const env = (1 - Math.exp(-6 * r.age)) * Math.exp(-DECAY * r.age);
        y += r.a * env * s * Math.exp(0.5 - 0.5 * s * s);
      }
      if (lens.s > 0.002) {
        const dx = x - lens.x, dy = y0 - lens.y;
        const g = Math.exp(-(dx * dx + dy * dy) / (2 * FIELD.LENS_R * FIELD.LENS_R)) * lens.s;
        y += 26 * g * Math.tanh(dy / 40);
      }
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (accent) {
      ctx.strokeStyle = `rgba(${col.cobalt},0.75)`;
      ctx.lineWidth = 0.6;
    } else {
      ctx.strokeStyle = `rgba(${col.ink},${(0.13 + 0.1 * (1 - Math.abs(v) * 2)).toFixed(3)})`;
      ctx.lineWidth = 0.4;
    }
    ctx.stroke();
  }
}

export default function WaveField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = prefersReducedMotion();
    const ripples: Ripple[] = [];
    const lens = { x: -1e4, y: -1e4, s: 0, tx: -1e4, ty: -1e4, ts: 0 };
    let col = themeColors();
    let raf = 0, visible = true, printing = false;
    let lastEmit = { x: -1e4, y: -1e4, t: 0 };
    let hold = 0; // 0..1 while the visitor presses and holds (see HeroExplain)

    const draw = (now: number, t: number) => {
      const { ctx, w, h } = fitCanvas(canvas);
      render(ctx, w, h, t, ripples, lens, col, now);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || printing || document.hidden) return;
      lens.x += (lens.tx - lens.x) * 0.07;
      lens.y += (lens.ty - lens.y) * 0.07;
      lens.s += (lens.ts + hold * 2.2 - lens.s) * (hold > 0 ? 0.12 : 0.04);
      for (let i = ripples.length - 1; i >= 0; i--) if ((now - ripples[i].t0) / 1000 > 3.2) ripples.splice(i, 1);
      draw(now, now);
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const emit = (x: number, y: number, a: number) => {
      ripples.push({ x, y, t0: performance.now(), a });
      if (ripples.length > 10) ripples.shift();
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      lens.tx = p.x; lens.ty = p.y; lens.ts = p.inside ? 1 : 0;
      if (lens.x < -9000) { lens.x = p.x; lens.y = p.y; }
      if (!p.inside || reduced) return;
      const now = performance.now();
      if (Math.hypot(p.x - lastEmit.x, p.y - lastEmit.y) > 70 && now - lastEmit.t > 90) {
        emit(p.x, p.y, 6);
        lastEmit = { x: p.x, y: p.y, t: now };
      }
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      if (p.inside && !reduced) emit(p.x, p.y, 24);
    };
    const onLeave = () => (lens.ts = 0);
    // press-and-hold: strands gather around the finger, then a release swell when the panel opens
    const onHold = (e: Event) => {
      const d = (e as CustomEvent<{ p: number; x: number; y: number; done?: boolean }>).detail;
      hold = d.p;
      const r = canvas.getBoundingClientRect();
      lens.tx = d.x - r.left;
      lens.ty = d.y - r.top;
      if (d.done && !reduced) emit(d.x - r.left, d.y - r.top, 42);
    };

    const before = () => {
      printing = true;
      const r = canvas.getBoundingClientRect();
      // keep the on-screen aspect so the frozen frame is not stretched
      const W = 1600, Hh = Math.round((1600 * r.height) / Math.max(1, r.width));
      const { ctx } = fitCanvas(canvas, { width: W, height: Hh, dpr: 1.25 });
      render(ctx, W, Hh, 0, [], { x: 0, y: 0, s: 0 }, LIGHT, 0);
    };
    const after = () => {
      printing = false;
      if (reduced) draw(0, 0);
    };

    const stopVis = watchVisibility(canvas, (v) => (visible = v));
    const stopPrint = onPrint(before, after);
    const stopTheme = onThemeChange(() => {
      col = themeColors();
      if (reduced) draw(0, 0);
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("fieldhold", onHold);
    document.addEventListener("pointerleave", onLeave);
    const onResize = () => reduced && draw(0, 0);
    window.addEventListener("resize", onResize);

    if (reduced) draw(0, 0);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stopVis();
      stopPrint();
      stopTheme();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("fieldhold", onHold);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
