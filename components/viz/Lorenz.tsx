"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import Slider from "../Slider";
import { clamp, fitCanvas, monoFont, onPrint, prefersReducedMotion, watchVisibility } from "@/lib/canvas";

/**
 * Lorenz system  dx/dt = σ(y − x),  dy/dt = x(ρ − z) − y,  dz/dt = xy − βz
 * integrated with classical 4th-order Runge–Kutta, then rotated and orthographically
 * projected onto a 2-D canvas (no 3-D library required).
 */

type Params = { sigma: number; rho: number; beta: number };
const DEFAULTS: Params = { sigma: 10, rho: 28, beta: 8 / 3 };
const N = 14000;
const DT = 0.005;
const EPS = 1e-5;
const VIEW = { yaw: 0.2, pitch: 0.12 };

export function integrate(p: Params, x0: number): Float32Array {
  const out = new Float32Array(N * 3);
  let x = x0,
    y = 1,
    z = 1;
  const { sigma: s, rho: r, beta: b } = p;
  for (let i = 0; i < N; i++) {
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
    const k1x = s * (y - x), k1y = x * (r - z) - y, k1z = x * y - b * z;
    let ax = x + 0.5 * DT * k1x, ay = y + 0.5 * DT * k1y, az = z + 0.5 * DT * k1z;
    const k2x = s * (ay - ax), k2y = ax * (r - az) - ay, k2z = ax * ay - b * az;
    ax = x + 0.5 * DT * k2x; ay = y + 0.5 * DT * k2y; az = z + 0.5 * DT * k2z;
    const k3x = s * (ay - ax), k3y = ax * (r - az) - ay, k3z = ax * ay - b * az;
    ax = x + DT * k3x; ay = y + DT * k3y; az = z + DT * k3z;
    const k4x = s * (ay - ax), k4y = ax * (r - az) - ay, k4z = ax * ay - b * az;
    x += (DT / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    y += (DT / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    z += (DT / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
    if (!Number.isFinite(x) || Math.abs(x) > 1e5) {
      for (let j = i + 1; j < N; j++) out.copyWithin(j * 3, i * 3, i * 3 + 3);
      break;
    }
  }
  return out;
}

function bounds(a: Float32Array) {
  let mnx = Infinity, mny = Infinity, mnz = Infinity, mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
  for (let i = 0; i < a.length; i += 3) {
    mnx = Math.min(mnx, a[i]); mxx = Math.max(mxx, a[i]);
    mny = Math.min(mny, a[i + 1]); mxy = Math.max(mxy, a[i + 1]);
    mnz = Math.min(mnz, a[i + 2]); mxz = Math.max(mxz, a[i + 2]);
  }
  const c = [(mnx + mxx) / 2, (mny + mxy) / 2, (mnz + mxz) / 2];
  const ext = Math.max(1e-3, Math.hypot(mxx - mnx, mxy - mny, mxz - mnz) / 2);
  return { c, ext };
}

type Palette = { bg: string; line: (a: number) => string; twin: (a: number) => string; label: string; head: string };
const SCREEN: Palette = {
  bg: "#0B1530",
  line: (a) => `rgba(150,178,255,${a.toFixed(3)})`,
  twin: (a) => `rgba(255,222,186,${a.toFixed(3)})`,
  label: "rgba(201,212,242,0.75)",
  head: "#FFFFFF",
};
const PRINT: Palette = {
  bg: "#FFFFFF",
  line: (a) => `rgba(52,89,199,${Math.min(1, a + 0.15).toFixed(3)})`,
  twin: (a) => `rgba(22,22,22,${a.toFixed(3)})`,
  label: "rgba(22,22,22,0.8)",
  head: "#161616",
};

export default function Lorenz({ equations }: { equations: ReactNode }) {
  const [p, setP] = useState<Params>(DEFAULTS);
  const [twin, setTwin] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const data = useMemo(() => {
    const a = integrate(p, 1);
    const b = twin ? integrate(p, 1 + EPS) : null;
    let tSep: number | null = null;
    if (b) {
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(a[i * 3] - b[i * 3], a[i * 3 + 1] - b[i * 3 + 1], a[i * 3 + 2] - b[i * 3 + 2]);
        if (d > 1) {
          tSep = i * DT;
          break;
        }
      }
    }
    return { a, b, tSep, ...bounds(a) };
  }, [p, twin]);

  const paramsRef = useRef(p);
  paramsRef.current = p;

  // Mutable animation state shared with the render loop.
  const st = useRef({ yaw: VIEW.yaw, pitch: VIEW.pitch, progress: 0, head: 0, dirty: true, lastInteract: 0, dragging: false, data });
  st.current.data = data;
  st.current.dirty = true;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = prefersReducedMotion();
    const s = st.current;
    if (reduced) s.progress = 1;
    let visible = false;
    let printing = false;
    let raf = 0;
    let last = performance.now();

    const draw = (pal: Palette, opts?: { width?: number; height?: number; dpr?: number }) => {
      const { ctx, w, h } = fitCanvas(canvas, opts);
      const { a, b, c, ext } = s.data;
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      const scale = (0.6 * Math.min(w, h)) / ext;
      const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
      const project = (X: number, Y: number, Z: number) => {
        const x = X - c[0], y = Y - c[1], z = Z - c[2];
        const x1 = x * cy - y * sy;
        const y1 = x * sy + y * cy;
        const y2 = y1 * cp - z * sp;
        const z2 = y1 * sp + z * cp;
        return [w / 2 + x1 * scale, h / 2 - z2 * scale, y2 / ext] as const;
      };

      const trace = (arr: Float32Array, color: (a: number) => string, upto: number, width: number) => {
        const B = 7;
        const paths = Array.from({ length: B }, () => new Path2D());
        let prev = project(arr[0], arr[1], arr[2]);
        for (let i = 1; i < upto; i++) {
          const q = project(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]);
          const k = clamp(Math.floor(((1 - (prev[2] + q[2]) / 2) / 2) * B), 0, B - 1);
          paths[k].moveTo(prev[0], prev[1]);
          paths[k].lineTo(q[0], q[1]);
          prev = q;
        }
        ctx.lineWidth = width;
        paths.forEach((path, k) => {
          ctx.strokeStyle = color(0.95 - (k / (B - 1)) * 0.7);
          ctx.stroke(path);
        });
      };

      const upto = Math.max(2, Math.floor(N * s.progress));
      trace(a, pal.line, upto, 0.65);
      if (b) trace(b, pal.twin, upto, 0.55);

      // Non-trivial equilibria C± = (±√(β(ρ−1)), ±√(β(ρ−1)), ρ−1), when ρ > 1.
      const { beta, rho } = paramsRef.current;
      ctx.font = monoFont(10);
      ctx.fillStyle = pal.label;
      ctx.strokeStyle = pal.label;
      ctx.lineWidth = 1;
      if (rho > 1) {
        const r = Math.sqrt(beta * (rho - 1));
        for (const sgn of [1, -1]) {
          const [px, py] = project(sgn * r, sgn * r, rho - 1);
          ctx.beginPath();
          ctx.moveTo(px - 4, py); ctx.lineTo(px + 4, py);
          ctx.moveTo(px, py - 4); ctx.lineTo(px, py + 4);
          ctx.stroke();
          ctx.fillText(sgn > 0 ? "C⁺" : "C⁻", px + 6, py - 6);
        }
      }

      if (s.progress >= 1 && !reduced && !printing) {
        const i = s.head % N;
        const [hx, hy] = project(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
        ctx.fillStyle = pal.head;
        ctx.beginPath();
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = pal.label;
      ctx.fillText(`RK4 · Δt = ${DT} · n = ${N.toLocaleString("en-US")}`, 12, h - 14);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!visible || printing || document.hidden) return;
      if (!reduced) {
        if (s.progress < 1) {
          s.progress = Math.min(1, s.progress + dt / 2200);
          s.dirty = true;
        } else {
          s.head += 4;
          s.dirty = true;
        }
        if (!s.dragging && now - s.lastInteract > 2500) {
          s.yaw += dt * 0.00009;
          s.dirty = true;
        }
      }
      if (s.dirty) {
        s.dirty = false;
        draw(SCREEN);
      }
    };

    const stopVis = watchVisibility(canvas, (v) => {
      visible = v;
      s.dirty = true;
    });
    const stopPrint = onPrint(
      () => {
        printing = true;
        const prog = s.progress;
        s.progress = 1;
        draw(PRINT);
        s.progress = prog;
      },
      () => {
        printing = false;
        s.dirty = true;
      },
    );

    // Pointer rotation
    let lx = 0, ly = 0;
    const down = (e: PointerEvent) => {
      s.dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      s.yaw += (e.clientX - lx) * 0.008;
      s.pitch = clamp(s.pitch + (e.clientY - ly) * 0.008, -1.5, 1.5);
      lx = e.clientX;
      ly = e.clientY;
      s.lastInteract = performance.now();
      s.dirty = true;
    };
    const up = (e: PointerEvent) => {
      s.dragging = false;
      s.lastInteract = performance.now();
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    const onResize = () => (s.dirty = true);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stopVis();
      stopPrint();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const s = st.current;
    const k = e.key;
    if (k === "ArrowLeft") s.yaw -= 0.08;
    else if (k === "ArrowRight") s.yaw += 0.08;
    else if (k === "ArrowUp") s.pitch = clamp(s.pitch - 0.08, -1.5, 1.5);
    else if (k === "ArrowDown") s.pitch = clamp(s.pitch + 0.08, -1.5, 1.5);
    else if (k === "0") Object.assign(s, VIEW);
    else return;
    e.preventDefault();
    s.lastInteract = performance.now();
    s.dirty = true;
  };

  const reset = () => {
    setP(DEFAULTS);
    setTwin(false);
    Object.assign(st.current, VIEW, { progress: prefersReducedMotion() ? 1 : 0, dirty: true });
  };

  // Analytical annotations
  const { sigma, rho, beta } = p;
  const rhoH = sigma > beta + 1 ? (sigma * (sigma + beta + 3)) / (sigma - beta - 1) : null;
  const regime =
    rho < 1
      ? "ρ < 1: the origin is globally attracting; every trajectory decays to (0, 0, 0)."
      : rhoH === null || rho < rhoH
        ? `1 < ρ < ρ_H: the equilibria C± are stable, so the trajectory eventually settles onto one of them (transient chaos is possible).`
        : `ρ > ρ_H: C± lose stability through a subcritical Hopf bifurcation; the motion is typically chaotic on a strange attractor.`;
  const fixed = rho > 1 ? Math.sqrt(beta * (rho - 1)) : null;

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-10">
      <div className="col-span-12 flex flex-col gap-8 lg:col-span-5">
        <div className="band-fg text-[1.05rem] [&_.katex-display]:my-0 [&_.katex]:text-[1.15em]">{equations}</div>

        <div className="flex flex-col gap-5">
          <Slider dark label="Sigma" symbol="σ" value={sigma} min={0.1} max={20} step={0.1} onChange={(v) => setP({ ...p, sigma: v })} format={(v) => v.toFixed(1)} />
          <Slider dark label="Rho" symbol="ρ" value={rho} min={0.1} max={50} step={0.1} onChange={(v) => setP({ ...p, rho: v })} format={(v) => v.toFixed(1)} />
          <Slider dark label="Beta" symbol="β" value={beta} min={0.1} max={5} step={0.01} onChange={(v) => setP({ ...p, beta: v })} format={(v) => v.toFixed(2)} />
          <div className="no-print flex flex-wrap items-center gap-3 pt-1">
            <button type="button" onClick={reset} className="band-btn inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[12.5px] uppercase tracking-[0.12em]">
              <RotateCcw size={12} strokeWidth={1.5} aria-hidden /> Reset
            </button>
            <button type="button" aria-pressed={twin} onClick={() => setTwin((t) => !t)} className="band-btn inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[12.5px] tracking-[0.06em]" data-on={twin}>
              Sensitivity: x₀ + 10⁻⁵
            </button>
          </div>
        </div>

        <dl className="band-mute grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-[var(--band-rule)] pt-4 font-mono text-[12.5px] leading-relaxed">
          <dt>Parameters</dt>
          <dd className="band-fg">σ = {sigma.toFixed(1)}, ρ = {rho.toFixed(1)}, β = {beta.toFixed(2)}</dd>
          <dt>Hopf point</dt>
          <dd className="band-fg">{rhoH !== null ? <>ρ_H = σ(σ+β+3)/(σ−β−1) = {rhoH.toFixed(2)}</> : "undefined for σ ≤ β + 1"}</dd>
          <dt>Equilibria</dt>
          <dd className="band-fg">{fixed !== null ? <>C± = (±{fixed.toFixed(2)}, ±{fixed.toFixed(2)}, {(rho - 1).toFixed(2)})</> : "origin only"}</dd>
          {twin && (
            <>
              <dt>Divergence</dt>
              <dd className="band-fg">
                {data.tSep !== null ? <>|Δ| exceeds 1 at t ≈ {data.tSep.toFixed(2)} from an initial gap of 10⁻⁵</> : <>|Δ| stays below 1 for t ≤ {(N * DT).toFixed(0)}</>}
              </dd>
            </>
          )}
          <dt>Regime</dt>
          <dd className="band-fg">{regime}</dd>
        </dl>
      </div>

      <figure className="col-span-12 lg:col-span-7">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label={`Lorenz attractor for sigma ${sigma.toFixed(1)}, rho ${rho.toFixed(1)}, beta ${beta.toFixed(2)}. Drag or use arrow keys to rotate; press 0 to reset the view.`}
          onKeyDown={onKey}
          className="lorenz-canvas block aspect-square w-full cursor-grab touch-none outline-none active:cursor-grabbing focus-visible:ring-1 focus-visible:ring-[var(--band-accent)]"
        />
        <figcaption className="band-mute mt-3 flex flex-wrap justify-between gap-2 font-mono text-[12.5px]">
          <span className="no-print">Drag, or focus and use ← → ↑ ↓ to rotate · 0 resets view</span>
          <span className="print-only hidden">
            Static snapshot · σ = {sigma.toFixed(1)}, ρ = {rho.toFixed(1)}, β = {beta.toFixed(2)}
          </span>
          <span>Numerical integration of the Lorenz equations</span>
        </figcaption>
      </figure>
    </div>
  );
}
