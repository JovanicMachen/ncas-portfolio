"use client";

import { useEffect, useRef } from "react";
import { integrate } from "./Lorenz";
import { fitCanvas, onThemeChange, prefersReducedMotion, themeColors, watchVisibility } from "@/lib/canvas";

/** Small, slowly turning Lorenz attractor used as the Lab tile on the home page. */
export default function MiniLorenz() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const pts = integrate({ sigma: 10, rho: 28, beta: 8 / 3 }, 1);
    const reduced = prefersReducedMotion();
    let col = themeColors();
    let yaw = 0.3, raf = 0, visible = false, last = performance.now();
    const draw = () => {
      const { ctx, w, h } = fitCanvas(canvas);
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w, h) / 62;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      ctx.beginPath();
      for (let i = 400; i < pts.length; i += 2) {
        const x = pts[i * 3], y = pts[i * 3 + 1], z = pts[i * 3 + 2] - 25;
        const X = w * 0.64 + (x * cy - y * sy) * s;
        const Y = h / 2 - z * s;
        if (i === 400) ctx.moveTo(X, Y);
        else ctx.lineTo(X, Y);
      }
      ctx.strokeStyle = `rgba(${col.cobalt},0.55)`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!visible || document.hidden) return;
      yaw += dt * 0.00018;
      draw();
    };
    const stopVis = watchVisibility(canvas, (v) => {
      visible = v;
      if (v) draw();
    });
    const stopTheme = onThemeChange(() => {
      col = themeColors();
      draw();
    });
    if (!reduced) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
      stopTheme();
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="block h-full w-full" />;
}
