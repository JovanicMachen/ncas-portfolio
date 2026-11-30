import Image from "next/image";

/**
 * Portrait in a circle, framed by a generated dial: 120 ticks every 3°, longer every 30°,
 * like a protractor or an instrument bezel. A small cobalt marker orbits the ring.
 */
export default function Portrait({ size = 200, className = "", priority = false }: { size?: number; className?: string; priority?: boolean }) {
  const R = 50; // viewBox radius units
  const ticks = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    const long = i % 10 === 0;
    const r1 = R - (long ? 4.2 : 2.2);
    return {
      x1: 50 + Math.cos(a) * r1,
      y1: 50 + Math.sin(a) * r1,
      x2: 50 + Math.cos(a) * R,
      y2: 50 + Math.sin(a) * R,
      long,
    };
  });
  return (
    <div className={`portrait relative shrink-0 select-none ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="-1 -1 102 102" className="absolute inset-0 h-full w-full" aria-hidden>
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} className={t.long ? "stroke-ink" : "stroke-mute/50"} strokeWidth={t.long ? 0.45 : 0.3} />
        ))}
        <g className="portrait-orbit">
          <circle cx="50" cy={50 - R - 0.2} r="1.3" className="fill-cobalt" />
        </g>
      </svg>
      <div className="absolute inset-[9%] overflow-hidden rounded-full border border-ink/80">
        <Image
          src="/portrait.webp"
          alt="Portrait of Jovanic Machen"
          fill
          sizes={`${Math.round(size * 0.82)}px`}
          priority={priority}
          className="object-cover"
          style={{ filter: "grayscale(0.15) contrast(1.02)" }}
        />
      </div>
    </div>
  );
}
