"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Slider from "../Slider";
import { fitCanvas, LIGHT, monoFont, onPrint, onThemeChange, prefersReducedMotion, themeColors, watchVisibility, type Theme } from "@/lib/canvas";

/**
 * Inviscid potential flow past a Joukowski airfoil.
 *
 * ζ-plane: uniform flow at angle α past a cylinder of radius R centred at μ, with circulation Γ:
 *   w(ζ) = U[(ζ−μ)e^{−iα} + R²e^{iα}/(ζ−μ)] + (iΓ/2π) ln(ζ−μ)
 * The Kutta condition (smooth flow off the trailing edge ζ = 1) fixes Γ = 4πUR sin(α + β).
 * The Joukowski map z = ζ + 1/ζ carries the cylinder to an airfoil. Particles are advanced
 * in the ζ-plane with dζ/dt = conj(dw/dζ) / |dz/dζ|², so equal-time dots show real speed-up.
 */

const MU = { re: -0.09, im: 0.09 };
const R = Math.hypot(1 - MU.re, MU.im);
const BETA = Math.atan2(MU.im, 1 - MU.re);

type Pt = { x: number; y: number };

const surface: Pt[] = (() => {
  const pts: Pt[] = [];
  for (let k = 0; k <= 360; k++) {
    const th = (k / 360) * Math.PI * 2;
    const zr = MU.re + R * Math.cos(th);
    const zi = MU.im + R * Math.sin(th);
    const d = zr * zr + zi * zi;
    pts.push({ x: zr + zr / d, y: zi - zi / d });
  }
  return pts;
})();
const XMIN = Math.min(...surface.map((p) => p.x));
const XMAX = Math.max(...surface.map((p) => p.x));
const CHORD = XMAX - XMIN;
const XMID = (XMIN + XMAX) / 2;

/** Lift coefficient from the Kutta–Joukowski theorem: C_L = 2Γ / (U c). */
export const liftCoefficient = (alpha: number) => (8 * Math.PI * R * Math.sin(alpha + BETA)) / CHORD;
const ALPHA_L0 = -BETA;

function streamlines(alpha: number) {
  const ca = Math.cos(alpha), sa = Math.sin(alpha);
  const gam = 4 * Math.PI * R * Math.sin(alpha + BETA);
  const e1r = ca, e1i = -sa; // e^{-iα}
  const e2r = R * R * ca, e2i = R * R * sa; // R² e^{iα}

  // dζ/dt at ζ
  const vel = (zr: number, zi: number) => {
    const pr = zr - MU.re, pi = zi - MU.im;
    const p2r = pr * pr - pi * pi, p2i = 2 * pr * pi;
    const p2d = p2r * p2r + p2i * p2i;
    // R²e^{iα}/ζ'²
    const tr = (e2r * p2r + e2i * p2i) / p2d, ti = (e2i * p2r - e2r * p2i) / p2d;
    // iΓ/(2πζ')
    const pd = pr * pr + pi * pi;
    const k = gam / (2 * Math.PI);
    const cr = (k * pi) / pd, ci = (k * pr) / pd;
    const Wr = e1r - tr + cr, Wi = e1i - ti + ci;
    // J = 1 − 1/ζ²
    const z2r = zr * zr - zi * zi, z2i = 2 * zr * zi, z2d = z2r * z2r + z2i * z2i;
    const Jr = 1 - z2r / z2d, Ji = z2i / z2d;
    const J2 = Math.max(1e-4, Jr * Jr + Ji * Ji);
    return [Wr / J2, -Wi / J2] as const; // conj(W)/|J|²
  };

  const toView = (zr: number, zi: number): Pt => {
    // z = ζ + 1/ζ, shifted to chord centre and rotated by −α so the freestream is horizontal
    const d = zr * zr + zi * zi;
    const xr = zr + zr / d - XMID, xi = zi - zi / d;
    return { x: xr * ca + xi * sa, y: -xr * sa + xi * ca };
  };

  const lines: Pt[][] = [];
  const M = 23;
  for (let j = 0; j < M; j++) {
    const yv = -2.2 + (4.4 * j) / (M - 1);
    const xv = -5.2;
    // view → z
    const zr0 = xv * ca - yv * sa + XMID, zi0 = xv * sa + yv * ca;
    // ζ = (z + √(z² − 4))/2, choosing the root outside the circle
    const qr = zr0 * zr0 - zi0 * zi0 - 4, qi = 2 * zr0 * zi0;
    const m = Math.hypot(qr, qi);
    let sr = Math.sqrt((m + qr) / 2), si = Math.sign(qi || 1) * Math.sqrt(Math.max(0, (m - qr) / 2));
    let zr = (zr0 + sr) / 2, zi = (zi0 + si) / 2;
    if (Math.hypot(zr - MU.re, zi - MU.im) < R) {
      sr = -sr; si = -si;
      zr = (zr0 + sr) / 2; zi = (zi0 + si) / 2;
    }
    const pts: Pt[] = [];
    const h = 0.018;
    for (let s = 0; s < 3000; s++) {
      const v = toView(zr, zi);
      pts.push(v);
      if (v.x > 5.2 || Math.abs(v.y) > 3) break;
      if (Math.hypot(zr - MU.re, zi - MU.im) < R * 0.998) break;
      // RK2 midpoint
      const [ux, uy] = vel(zr, zi);
      const [mx, my] = vel(zr + 0.5 * h * ux, zi + 0.5 * h * uy);
      let dx = h * mx, dy = h * my;
      const L = Math.hypot(dx, dy);
      if (L > 0.05) { dx *= 0.05 / L; dy *= 0.05 / L; }
      zr += dx; zi += dy;
    }
    lines.push(pts);
  }
  const body = surface.map((p) => {
    const xr = p.x - XMID;
    return { x: xr * ca + p.y * sa, y: -xr * sa + p.y * ca };
  });
  return { lines, body };
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, flow: ReturnType<typeof streamlines>, alpha: number, phase: number, print: boolean, animate: boolean, col: Theme) {
  ctx.clearRect(0, 0, w, h);
  const scale = w / 9.6;
  const X = (x: number) => w / 2 + x * scale;
  const Y = (y: number) => h / 2 - y * scale;

  // grid
  ctx.strokeStyle = `rgba(${col.ink},0.05)`;
  ctx.lineWidth = 1;
  for (let g = -6; g <= 6; g++) {
    ctx.beginPath(); ctx.moveTo(X(g), 0); ctx.lineTo(X(g), h); ctx.stroke();
  }
  for (let g = -3; g <= 3; g++) {
    ctx.beginPath(); ctx.moveTo(0, Y(g)); ctx.lineTo(w, Y(g)); ctx.stroke();
  }

  ctx.strokeStyle = `rgba(${col.ink},${print ? 0.45 : 0.32})`;
  ctx.lineWidth = 0.8;
  for (const line of flow.lines) {
    ctx.beginPath();
    line.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.stroke();
  }

  if (animate) {
    ctx.fillStyle = `rgb(${col.cobalt})`;
    const gap = 34;
    for (const line of flow.lines) {
      for (let i = Math.floor(phase) % gap; i < line.length; i += gap) {
        const p = line[i];
        ctx.beginPath();
        ctx.arc(X(p.x), Y(p.y), 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // body
  ctx.beginPath();
  flow.body.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
  ctx.closePath();
  ctx.fillStyle = `rgb(${col.ink})`;
  ctx.fill();

  // chord line and α annotation
  const le = { x: (-CHORD / 2) * Math.cos(alpha), y: (CHORD / 2) * Math.sin(alpha) };
  const te = { x: (CHORD / 2) * Math.cos(alpha), y: -(CHORD / 2) * Math.sin(alpha) };
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = `rgb(${col.cobalt})`;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(X(le.x - 0.6 * Math.cos(alpha)), Y(le.y + 0.6 * Math.sin(alpha))); ctx.lineTo(X(te.x + 0.6 * Math.cos(alpha)), Y(te.y - 0.6 * Math.sin(alpha))); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(-3.4), Y(0)); ctx.lineTo(X(3.4), Y(0)); ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = monoFont(11);
  ctx.fillStyle = `rgb(${col.cobalt})`;
  ctx.fillText(`α = ${((alpha * 180) / Math.PI).toFixed(1)}°`, X(2.75), Y(0) + (alpha >= 0 ? 16 : -8));
  ctx.fillStyle = `rgba(${col.ink},0.7)`;
  ctx.fillText("U∞ →", X(-4.6), Y(2.2));
}

export default function Airfoil() {
  const [deg, setDeg] = useState(5);
  const alpha = (deg * Math.PI) / 180;
  const flow = useMemo(() => streamlines(alpha), [alpha]);
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({ flow, alpha, dirty: true });
  st.current.flow = flow;
  st.current.alpha = alpha;
  st.current.dirty = true;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = prefersReducedMotion();
    let visible = false, printing = false, raf = 0, phase = 0;
    let col = themeColors();
    const stopTheme = onThemeChange(() => { col = themeColors(); st.current.dirty = true; });
    const s = st.current;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || printing || document.hidden) return;
      if (!reduced) {
        phase += 0.5;
        s.dirty = true;
      }
      if (!s.dirty) return;
      s.dirty = false;
      const { ctx, w, h } = fitCanvas(canvas);
      draw(ctx, w, h, s.flow, s.alpha, phase, false, !reduced, col);
    };
    const stopVis = watchVisibility(canvas, (v) => { visible = v; s.dirty = true; });
    const stopPrint = onPrint(
      () => { printing = true; const { ctx, w, h } = fitCanvas(canvas); draw(ctx, w, h, s.flow, s.alpha, 0, true, false, LIGHT); },
      () => { printing = false; s.dirty = true; },
    );
    const onResize = () => (s.dirty = true);
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); stopVis(); stopPrint(); stopTheme(); window.removeEventListener("resize", onResize); };
  }, []);

  const cl = liftCoefficient(alpha);
  const l0 = (ALPHA_L0 * 180) / Math.PI;

  // C_L(α) inset: linear-range curve from the same model
  const plot = useMemo(() => {
    const pts: string[] = [];
    for (let a = -6; a <= 14; a += 0.5) {
      const x = ((a + 6) / 20) * 200;
      const y = 90 - (liftCoefficient((a * Math.PI) / 180) + 0.4) * 36;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);
  const mx = ((deg + 6) / 20) * 200;
  const my = 90 - (cl + 0.4) * 36;

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-8">
      <figure className="col-span-12 lg:col-span-8">
        <canvas
          ref={ref}
          role="img"
          aria-label={`Streamlines of inviscid flow past a cambered Joukowski airfoil at ${deg.toFixed(1)} degrees angle of attack; modeled lift coefficient ${cl.toFixed(2)}.`}
          className="block aspect-[2/1] w-full border border-rule bg-paper"
        />
        <figcaption className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[12.5px] text-mute">
          <span>Potential flow past a Joukowski airfoil (μ = −0.09 + 0.09i)</span>
          <span className="print-only hidden">Static snapshot · α = {deg.toFixed(1)}°</span>
        </figcaption>
      </figure>

      <div className="col-span-12 flex flex-col gap-6 lg:col-span-4">
        <Slider label="Angle of attack" symbol="α" value={deg} min={-6} max={14} step={0.5} onChange={setDeg} format={(v) => v.toFixed(1)} unit="°" />
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-rule pt-4 font-mono text-[12.5px] text-mute">
          <dt>Circulation</dt>
          <dd className="text-ink">Γ = 4πUR sin(α + β) = {(4 * Math.PI * R * Math.sin(alpha + BETA)).toFixed(3)}</dd>
          <dt>Lift coeff.</dt>
          <dd className="text-ink">C_L = 2Γ / Uc = {cl.toFixed(3)}</dd>
          <dt>Zero lift</dt>
          <dd className="text-ink">α_L0 = −β = {l0.toFixed(2)}°</dd>
          <dt>Chord</dt>
          <dd className="text-ink">c = {CHORD.toFixed(3)} (model units)</dd>
        </dl>
        <svg viewBox="-28 -8 240 122" className="w-full" role="img" aria-label={`Lift coefficient against angle of attack; current point alpha ${deg.toFixed(1)} degrees, C_L ${cl.toFixed(2)}.`}>
          <line x1="0" y1={90 - 0.4 * 36} x2="200" y2={90 - 0.4 * 36} className="stroke-rule" />
          <line x1={(6 / 20) * 200} y1="0" x2={(6 / 20) * 200} y2="100" className="stroke-rule" />
          <polyline points={plot} fill="none" className="stroke-ink" strokeWidth="1" />
          <circle cx={mx} cy={my} r="3" className="fill-cobalt" />
          <text x="-26" y="6" className="fill-mute font-mono" fontSize="8">C_L</text>
          <text x="186" y={90 - 0.4 * 36 + 12} className="fill-mute font-mono" fontSize="8">α (°)</text>
          <text x="0" y="110" className="fill-mute font-mono" fontSize="8">−6</text>
          <text x="194" y="110" className="fill-mute font-mono" fontSize="8">14</text>
        </svg>
        <p className="border-l-2 border-cobalt pl-3 text-sm leading-relaxed text-mute">
          <strong className="font-medium text-ink">Illustrative visualization.</strong> Inspired by my proposed AERIS aircraft research
          project. The flow is an exact inviscid, incompressible potential-flow solution for an idealized Joukowski section, not a
          validated model of any AERIS design. It has no viscosity, boundary layer, or stall: real airfoils lose lift at moderate
          angles that this model cannot predict.
        </p>
      </div>
    </div>
  );
}
