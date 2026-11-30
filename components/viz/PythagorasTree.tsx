"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Slider from "../Slider";
import { fitCanvas, LIGHT, onPrint, onThemeChange, themeColors, watchVisibility, type Theme } from "@/lib/canvas";

/**
 * Pythagoras tree: each square spawns two squares on the legs of a right triangle with
 * angle θ. Side lengths scale by cos θ and sin θ, so every generation has the same total
 * area (cos²θ + sin²θ = 1) while the number of squares grows as 2ⁿ.
 */

type V = [number, number];
type Sq = { p: [V, V, V, V]; depth: number };

function build(theta: number, maxDepth: number): Sq[] {
  const out: Sq[] = [];
  const c = Math.cos(theta), s = Math.sin(theta);
  const rec = (A: V, B: V, d: number) => {
    const vx = B[0] - A[0], vy = B[1] - A[1];
    const D: V = [A[0] - vy, A[1] + vx];
    const C: V = [B[0] - vy, B[1] + vx];
    out.push({ p: [A, B, C, D], depth: d });
    if (d >= maxDepth) return;
    // apex P = D + cosθ · rot(v, θ)
    const P: V = [D[0] + c * (vx * c - vy * s), D[1] + c * (vx * s + vy * c)];
    rec(D, P, d + 1);
    rec(P, C, d + 1);
  };
  rec([-0.5, 0], [0.5, 0], 0);
  return out;
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, sq: Sq[], maxDepth: number, col: Theme) {
  const A = col.ink.split(",").map(Number), B = col.cobalt.split(",").map(Number);
  ctx.clearRect(0, 0, w, h);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const q of sq) for (const [x, y] of q.p) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const pad = 18;
  const k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2 - x0 * k;
  const oy = h - pad - ((h - 2 * pad) - (y1 - y0) * k) / 2 + y0 * k;
  const byDepth: Path2D[] = Array.from({ length: maxDepth + 1 }, () => new Path2D());
  for (const q of sq) {
    const path = byDepth[q.depth];
    q.p.forEach(([x, y], i) => (i ? path.lineTo(ox + x * k, oy - y * k) : path.moveTo(ox + x * k, oy - y * k)));
    path.closePath();
  }
  byDepth.forEach((path, d) => {
    const t = maxDepth ? d / maxDepth : 0;
    // graphite trunk → cobalt canopy
    const [r, g, b] = A.map((a, k) => Math.round(a + (B[k] - a) * t));
    ctx.strokeStyle = `rgba(${r},${g},${b},${(0.85 - 0.35 * t).toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 1.1 - 0.06 * d);
    ctx.stroke(path);
  });
}

export default function PythagorasTree() {
  const [deg, setDeg] = useState(38);
  const [depth, setDepth] = useState(10);
  const squares = useMemo(() => build((deg * Math.PI) / 180, depth), [deg, depth]);
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({ squares, depth, dirty: true });
  st.current = { squares, depth, dirty: true };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let visible = false, raf = 0, printing = false;
    let col = themeColors();
    const stopTheme = onThemeChange(() => { col = themeColors(); st.current.dirty = true; });
    const render = (c: Theme = col) => {
      const { ctx, w, h } = fitCanvas(canvas);
      draw(ctx, w, h, st.current.squares, st.current.depth, c);
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || printing || !st.current.dirty) return;
      st.current.dirty = false;
      render();
    };
    const stopVis = watchVisibility(canvas, (v) => { visible = v; st.current.dirty = true; });
    const stopPrint = onPrint(() => { printing = true; render(LIGHT); }, () => { printing = false; st.current.dirty = true; });
    const onResize = () => (st.current.dirty = true);
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); stopVis(); stopPrint(); stopTheme(); window.removeEventListener("resize", onResize); };
  }, []);

  const th = (deg * Math.PI) / 180;
  const total = 2 ** (depth + 1) - 1;

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-8">
      <div className="col-span-12 flex flex-col gap-6 lg:order-2 lg:col-span-4">
        <Slider label="Branch angle" symbol="θ" value={deg} min={10} max={80} step={1} onChange={setDeg} format={(v) => v.toFixed(0)} unit="°" />
        <Slider label="Recursion depth" symbol="n" value={depth} min={1} max={12} step={1} onChange={setDepth} format={(v) => v.toFixed(0)} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-rule pt-4 font-mono text-[12.5px] text-mute">
          <dt>Squares</dt>
          <dd className="text-ink">2ⁿ⁺¹ − 1 = {total.toLocaleString("en-US")}</dd>
          <dt>Scale</dt>
          <dd className="text-ink">cos θ = {Math.cos(th).toFixed(3)}, sin θ = {Math.sin(th).toFixed(3)}</dd>
          <dt>Area / gen.</dt>
          <dd className="text-ink">a²(cos²θ + sin²θ) = a², conserved</dd>
        </dl>
        <p className="text-sm leading-relaxed text-mute">
          One short recursive rule (place two squares on the legs of a right triangle) produces a structure whose complexity grows
          exponentially, while the Pythagorean theorem guarantees each generation keeps the same total area.
        </p>
      </div>
      <figure className="col-span-12 lg:order-1 lg:col-span-8">
        <canvas
          ref={ref}
          role="img"
          aria-label={`Pythagoras tree with branch angle ${deg} degrees and recursion depth ${depth}, ${total} squares.`}
          className="block aspect-[3/2] w-full"
        />
        <figcaption className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[12.5px] text-mute">
          <span>Recursive Pythagoras tree</span>
          <span className="print-only hidden">θ = {deg}°, n = {depth}</span>
        </figcaption>
      </figure>
    </div>
  );
}
