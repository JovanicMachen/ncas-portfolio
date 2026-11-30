/**
 * Generative ASCII texture (server-rendered, no JavaScript).
 * Each cell's density is an interference pattern of two sinusoids,
 *   d(r, c) = ½ + ½ · sin(0.11c + s + 1.7 sin(0.6r + 0.03c)) · cos(0.037c − 0.4r + s),
 * quantised to a ramp of characters.
 */
const RAMP = "  ..··:-=+*#";

export default function Ascii({ rows = 4, cols = 200, seed = 0, className = "" }: { rows?: number; cols?: number; seed?: number; className?: string }) {
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let s = "";
    for (let c = 0; c < cols; c++) {
      const d = 0.5 + 0.5 * Math.sin(0.11 * c + seed + 1.7 * Math.sin(0.6 * r + 0.03 * c)) * Math.cos(0.037 * c - 0.4 * r + seed);
      const k = Math.min(RAMP.length - 1, Math.floor(d * d * d * RAMP.length));
      s += RAMP[k];
    }
    lines.push(s);
  }
  return (
    <div aria-hidden="true" className={`ascii no-print ${className}`}>
      {lines.join("\n")}
    </div>
  );
}
