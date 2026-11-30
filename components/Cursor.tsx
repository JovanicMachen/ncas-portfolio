"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor with a bit of personality:
 *  - an exact dot (the real click point, zero lag)
 *  - a ∇ (nabla) that follows on a stiff spring and changes with context:
 *      links/buttons → filled ∇ that grows      draggable figures → ↻ rotate
 *      sliders       → ⇆ drag                   body text         → shrinks out of the way
 *  - a short streamline trail when moving fast, like a particle traced through a vector field
 *  - when left alone it slowly sways, like a compass needle settling
 *  - every click sends out a ring pulse
 * mix-blend-mode: difference keeps it visible on any background. Mouse/trackpad only.
 */
type Mode = "default" | "hover" | "rotate" | "slide" | "text";
const TRAIL = 7;

function modeFor(el: Element | null): Mode {
  if (!el?.closest) return "default";
  if (el.closest('input[type="range"]')) return "slide";
  if (el.closest("canvas[tabindex]")) return "rotate";
  if (el.closest('a, button, label, select, summary, [role="button"], .cursor-pointer')) return "hover";
  if (el.closest("p, li, dd, td, h1, h2, h3, blockquote")) return "text";
  return "default";
}

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = dotRef.current!, glyph = glyphRef.current!, ring = ringRef.current!;
    const trail = Array.from(trailRef.current!.children) as HTMLElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("custom-cursor");

    const s = { x: -100, y: -100, tx: -100, ty: -100, vx: 0, vy: 0, ang: 0, scale: 1, shown: false };
    const hist: { x: number; y: number }[] = [];
    let raf = 0, last = performance.now(), lastMove = performance.now(), pressed = false, mode: Mode = "default";
    const K = 2600, C = 2 * Math.sqrt(K);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (reduced) {
        s.x = s.tx;
        s.y = s.ty;
      } else {
        while (dt > 0) {
          const h = Math.min(dt, 0.004);
          s.vx += (K * (s.tx - s.x) - C * s.vx) * h;
          s.vy += (K * (s.ty - s.y) - C * s.vy) * h;
          s.x += s.vx * h;
          s.y += s.vy * h;
          dt -= h;
        }
        const idle = now - lastMove > 1400;
        const lean = Math.max(-0.5, Math.min(0.5, s.vx / 2400));
        // idle: a slow damped sway, like a compass needle settling
        const sway = idle && mode === "default" ? 0.22 * Math.sin((now - lastMove) / 520) * Math.exp(-(now - lastMove - 1400) / 6000) : 0;
        const spin = mode === "rotate" ? s.ang + 0.04 : null;
        s.ang = spin ?? s.ang + (lean + sway - s.ang) * 0.25;
      }
      const target = pressed ? 0.72 : mode === "hover" ? 1.6 : mode === "text" ? 0.55 : mode === "rotate" || mode === "slide" ? 1.25 : 1;
      s.scale += (target - s.scale) * 0.35;
      glyph.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${mode === "slide" ? 0 : s.ang}rad) scale(${s.scale})`;

      // streamline trail: recent positions, shown only while moving quickly
      hist.unshift({ x: s.x, y: s.y });
      if (hist.length > TRAIL * 2) hist.pop();
      const speed = Math.hypot(s.vx, s.vy);
      const a = reduced ? 0 : Math.max(0, Math.min(1, (speed - 500) / 1500));
      trail.forEach((el, i) => {
        const p = hist[(i + 1) * 2] ?? hist[hist.length - 1];
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${1 - i / TRAIL})`;
        el.style.opacity = String(a * (1 - i / TRAIL) * 0.7);
      });
    };

    const show = (v: boolean) => {
      s.shown = v;
      dot.style.opacity = glyph.style.opacity = v ? "1" : "0";
    };
    const placeDot = () => {
      dot.style.transform = `translate3d(${s.tx}px, ${s.ty}px, 0) scale(${pressed ? 0.6 : mode === "hover" ? 0 : 1})`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      s.tx = e.clientX;
      s.ty = e.clientY;
      lastMove = performance.now();
      if (!s.shown) {
        s.x = s.tx;
        s.y = s.ty;
        show(true);
      }
      const m = modeFor(e.target as Element);
      if (m !== mode) {
        mode = m;
        glyph.dataset.mode = m;
        if (m !== "rotate") s.ang = 0;
      }
      placeDot();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pressed = true;
      placeDot();
      if (!reduced) {
        ring.style.left = `${e.clientX}px`;
        ring.style.top = `${e.clientY}px`;
        ring.classList.remove("pulse");
        void ring.offsetWidth;
        ring.classList.add("pulse");
      }
    };
    const onUp = () => {
      pressed = false;
      placeDot();
    };
    const onLeave = () => show(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="cursor-layer no-print">
      <div ref={trailRef}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <div key={i} className="cursor-trail" />
        ))}
      </div>
      <div ref={ringRef} className="cursor-ring" />
      <div ref={glyphRef} className="cursor-tri" data-mode="default">
        <svg viewBox="-14 -14 28 28" width="28" height="28">
          {/* ∇ */}
          <path className="g-nabla" d="M-9,-6 H9 L0,9 Z" />
          {/* ↻ rotate */}
          <g className="g-rotate">
            <path d="M7.5,-3 A8,8 0 1 0 6,5" />
            <path d="M3.5,-4.5 L7.5,-3 L8.5,-7.5" />
          </g>
          {/* ⇆ slide */}
          <g className="g-slide">
            <path d="M-10,0 H10" />
            <path d="M-6,-4 L-10,0 L-6,4" />
            <path d="M6,-4 L10,0 L6,4" />
          </g>
        </svg>
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
