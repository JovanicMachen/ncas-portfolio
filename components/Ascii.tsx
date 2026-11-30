/**
 * Generative ASCII texture (server-rendered, no JavaScript).
 * Each cell's density is an interference pattern of two sinusoids,
 *   d(r, c) = ½ + ½ · sin(0.11c + s + 1.7 sin(0.6r + 0.03c)) · cos(0.037c − 0.4r + s),
 * quantised to a ramp of characters.
 */
const RAMP = "  ..··:-=+*#";

export default function Ascii({ id, seed }: { id: string; seed: number }) {
  const rows = 96;
  const cols = 60;
  const lineHeight = 12;
  const tileWidth = cols * 6;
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
    <svg aria-hidden="true" className="ascii absolute inset-0 h-full w-full">
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={tileWidth} height={rows * lineHeight}>
          {lines.map((line, row) => (
            <text key={row} x={0} y={10 + row * lineHeight} textLength={tileWidth} lengthAdjust="spacing">
              {line}
            </text>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
