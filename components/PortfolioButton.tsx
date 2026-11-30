"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type MouseEvent } from "react";

/**
 * "View portfolio" button with a small piece of the hero's wave field living inside it.
 * Rest: faint strands drift slowly. Hover: ink sweeps in, strands brighten and speed up.
 * Click: concentric rings bloom from the exact click point, the strands surge, then it navigates.
 */

// one period every 80 units, path twice as wide as the viewBox so a -80 translate loops seamlessly
function wave(amp: number, phase: number, y: number) {
  let d = "";
  for (let x = 0; x <= 400; x += 4) {
    const yy = y + amp * Math.sin((x / 80) * Math.PI * 2 + phase);
    d += `${x ? "L" : "M"}${x},${yy.toFixed(2)}`;
  }
  return d;
}
const STRANDS = [
  { d: wave(7, 0, 30), w: 0.9, o: 1 },
  { d: wave(10, 0.9, 30), w: 0.6, o: 0.7 },
  { d: wave(5, 1.8, 30), w: 0.6, o: 0.55 },
  { d: wave(12, 2.7, 30), w: 0.45, o: 0.4 },
  { d: wave(8, 3.6, 30), w: 0.45, o: 0.35 },
];

export default function PortfolioButton() {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 3; i++) {
      const ring = document.createElement("span");
      ring.className = "pb-ring";
      ring.style.left = `${e.clientX - r.left}px`;
      ring.style.top = `${e.clientY - r.top}px`;
      ring.style.animationDelay = `${i * 90}ms`;
      el.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove());
    }
    el.classList.add("pb-surge");
    window.setTimeout(() => router.push("/portfolio"), 380);
  };

  return (
    <Link ref={ref} href="/portfolio" onClick={onClick} className="pb group">
      <svg className="pb-waves" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
        <g className="pb-flow">
          {STRANDS.map((s, i) => (
            <path key={i} d={s.d} strokeWidth={s.w} opacity={s.o} />
          ))}
        </g>
      </svg>
      <span className="pb-label">
        View portfolio
        <span aria-hidden className="pb-arrow">→</span>
      </span>
    </Link>
  );
}
