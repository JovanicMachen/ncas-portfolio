"use client";

import katex from "katex";
import { useEffect, useMemo, useRef, useState } from "react";
import { FIELD, fieldGeometry } from "./viz/WaveField";

/**
 * Press and hold anywhere on the hero's wave field: a ring fills around the pointer while the
 * strands gather toward it, then a short panel explains the model that is drawing them, using the
 * same constants the renderer uses. Release early to cancel; Esc, × or a click elsewhere closes it.
 */
const HOLD_MS = 850;
const R = 22;
const CIRC = 2 * Math.PI * R;

const tex = (s: string) => katex.renderToString(s, { throwOnError: false, output: "html" });

export default function HeroExplain() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const [open, setOpen] = useState(false);
  const [geo, setGeo] = useState({ n: 0, samples: 0 });

  useEffect(() => {
    const hero = rootRef.current?.parentElement;
    if (!hero) return;
    const ring = ringRef.current!, arc = arcRef.current!;
    let raf = 0, t0 = 0, sx = 0, sy = 0, x = 0, y = 0, active = false;

    const send = (p: number, done = false) => window.dispatchEvent(new CustomEvent("fieldhold", { detail: { p, x, y, done } }));
    const placeRing = () => {
      const r = hero.getBoundingClientRect();
      ring.style.transform = `translate(${x - r.left - 32}px, ${y - r.top - 32}px)`;
    };
    const stop = (completed: boolean) => {
      active = false;
      cancelAnimationFrame(raf);
      ring.classList.remove("hx-on");
      if (completed) ring.classList.add("hx-flash");
      arc.style.strokeDashoffset = String(CIRC);
      send(0);
    };
    const tick = (now: number) => {
      if (!active) return;
      const p = Math.min(1, (now - t0) / HOLD_MS);
      const eased = 1 - Math.pow(1 - p, 3);
      arc.style.strokeDashoffset = String(CIRC * (1 - eased));
      send(eased);
      if (p >= 1) {
        send(1, true);
        stop(true);
        const r = hero.getBoundingClientRect();
        setGeo(fieldGeometry(r.width, r.height));
        setOpen(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("a, button, .hx-panel")) return;
      active = true;
      t0 = performance.now();
      sx = x = e.clientX;
      sy = y = e.clientY;
      placeRing();
      ring.classList.remove("hx-flash");
      ring.classList.add("hx-on");
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (!active) return;
      x = e.clientX;
      y = e.clientY;
      if (Math.hypot(x - sx, y - sy) > 14) stop(false);
      else placeRing();
    };
    const onUp = () => active && stop(false);
    const onMenu = (e: Event) => active && e.preventDefault(); // long-press on touch screens

    hero.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    hero.addEventListener("contextmenu", onMenu);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      hero.removeEventListener("contextmenu", onMenu);
    };
  }, []);

  // close on Esc or a click outside the panel
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !(e.target as Element).closest(".hx-panel") && setOpen(false);
    window.addEventListener("keydown", onKey);
    const id = window.setTimeout(() => window.addEventListener("pointerdown", onDown), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      window.clearTimeout(id);
    };
  }, [open]);

  const eq = useMemo(
    () => ({
      curve: tex(String.raw`y_i(x,t)=c+v_i\,H\cos\!\big(2\pi\,0.62\,u-0.18\,t+0.85\,v_i\big)+\dots`),
      pulse: tex(String.raw`\Delta y=a\,\tfrac{d}{\sigma}\,e^{\frac12-\frac{d^2}{2\sigma^2}},\quad d=r-ct`),
      lens: tex(String.raw`e^{-r^2/2\rho^2}`),
    }),
    [],
  );

  const points = geo.n * geo.samples;

  return (
    <div ref={rootRef} className="no-print">
      <svg ref={ringRef} className="hx-ring" width="64" height="64" viewBox="0 0 64 64" aria-hidden>
        <circle cx="32" cy="32" r={R} className="hx-track" />
        <circle ref={arcRef} cx="32" cy="32" r={R} className="hx-arc" strokeDasharray={CIRC} strokeDashoffset={CIRC} transform="rotate(-90 32 32)" />
      </svg>

      <p className="pointer-events-none absolute right-6 top-5 z-10 hidden font-mono text-[12px] text-mute sm:right-10 sm:block">hold here for a fun fact</p>

      {open && (
        <div role="dialog" aria-label="How this wave field is computed" className="hx-panel">
          <div className="flex items-start justify-between gap-4">
            <p className="hx-line font-display text-[1.45rem] font-medium leading-tight tracking-tight" style={{ animationDelay: "0ms" }}>
              Every line here is an equation, solved about 60 times a second.
            </p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-1 -mt-1 px-1 font-mono text-[15px] text-mute hover:text-ink">
              ×
            </button>
          </div>

          <dl className="mt-5 space-y-4 text-[13.5px] leading-relaxed">
            <div className="hx-line" style={{ animationDelay: "140ms" }}>
              <dt className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-mute">The curves</dt>
              <dd className="hx-eq" dangerouslySetInnerHTML={{ __html: eq.curve }} />
              <dd>
                {geo.n} curves × {geo.samples} sample points ≈ {points.toLocaleString("en-US")} evaluations per frame. The cosine term
                crosses zero, so the curves pinch together and flip over: that is the twist.
              </dd>
            </div>
            <div className="hx-line" style={{ animationDelay: "220ms" }}>
              <dt className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-mute">A click</dt>
              <dd className="hx-eq" dangerouslySetInnerHTML={{ __html: eq.pulse }} />
              <dd>
                One smooth pulse (σ = {FIELD.SIGMA} px) travels outward at c = {FIELD.C} px/s and fades as e<sup>−{FIELD.DECAY}t</sup>.
              </dd>
            </div>
            <div className="hx-line" style={{ animationDelay: "300ms" }}>
              <dt className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-mute">The cursor</dt>
              <dd>
                A Gaussian weight <span dangerouslySetInnerHTML={{ __html: eq.lens }} /> with ρ = {FIELD.LENS_R} px parts the curves near the
                pointer, strongest at its center.
              </dd>
            </div>
          </dl>

          <p className="hx-line mt-5 border-t border-rule pt-4 font-display text-[1.05rem] font-medium leading-snug text-cobalt" style={{ animationDelay: "380ms" }}>
            I built this with the same kind of wave math NASA uses to turn raw satellite signals into clear pictures of Earth’s air and
            oceans.
          </p>
        </div>
      )}
    </div>
  );
}
