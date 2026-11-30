"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type MouseEvent } from "react";

/**
 * Homepage buttons with moving line art and a shared click ripple.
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

const CHEVRONS = [0, 80, 160, 240].map((x) => (
  <g key={x} transform={`translate(${x} 0)`}>
    <path d="M3 6 L23 30 L3 54" strokeWidth={0.7} opacity={0.4} />
    <path d="M18 6 L38 30 L18 54" strokeWidth={0.9} opacity={0.7} />
    <path d="M33 6 L53 30 L33 54" strokeWidth={1.1} opacity={1} />
  </g>
));

export default function PortfolioButton({ href, label, pattern = "waves" }: { href: string; label: string; pattern?: "waves" | "chevrons" }) {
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
    window.setTimeout(() => router.push(href), 380);
  };

  return (
    <Link ref={ref} href={href} onClick={onClick} className={pattern === "chevrons" ? "pb pb-sequence" : "pb"}>
      <svg className="pb-waves" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
        <g className="pb-flow">
          {pattern === "chevrons" ? CHEVRONS : STRANDS.map((s, i) => (
            <path key={i} d={s.d} strokeWidth={s.w} opacity={s.o} />
          ))}
        </g>
      </svg>
      <span className="pb-label">
        {label}
        <span aria-hidden className="pb-arrow">→</span>
      </span>
    </Link>
  );
}
