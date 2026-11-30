/**
 * Unit chart of the reported study figures (server component — static SVG, prints crisply).
 * Each square represents 500 children; values are rounded to the nearest square.
 */
import { Cite } from "@/components/Rich";

const TOTAL = 119_507;
const FLAGGED = 14_629;
const UNIT = 500;
const MAE = 1.59;
const R2 = 0.72;

export default function StuntingUnits() {
  const cells = Math.round(TOTAL / UNIT);
  const hot = Math.round(FLAGGED / UNIT);
  const cols = 24;
  const rows = Math.ceil(cells / cols);
  const s = 10, g = 3;
  const W = cols * (s + g) - g;
  const H = rows * (s + g) - g;
  const pct = ((FLAGGED / TOTAL) * 100).toFixed(1);

  return (
    <figure className="grid grid-cols-12 gap-x-6 gap-y-6">
      <div className="col-span-12 md:col-span-7">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${TOTAL.toLocaleString("en-US")} children in the dataset, of whom ${FLAGGED.toLocaleString("en-US")} (${pct}%) were currently non-stunted but identified as having elevated modeled future risk.`}>
          {Array.from({ length: cells }, (_, i) => {
            const x = (i % cols) * (s + g);
            const y = Math.floor(i / cols) * (s + g);
            const on = i < hot;
            return <rect key={i} x={x} y={y} width={s} height={s} className={on ? "fill-cobalt stroke-cobalt" : "fill-none stroke-mute/50"} strokeWidth="0.8" />;
          })}
        </svg>
        <figcaption className="mt-3 font-mono text-[12.5px] leading-relaxed text-mute">
          □ = {UNIT} children (rounded). <span className="text-cobalt">■</span> {FLAGGED.toLocaleString("en-US")} currently
          non-stunted children flagged with elevated modeled future risk = {pct}% of the {TOTAL.toLocaleString("en-US")}-child dataset.
          Source: reported study figures.<Cite n={[3]} />
        </figcaption>
      </div>
      <dl className="col-span-12 grid grid-cols-2 content-start gap-x-6 gap-y-6 md:col-span-5">
        <div className="border-t border-ink pt-2">
          <dt className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute">Children</dt>
          <dd className="font-display text-3xl tabular-nums tracking-tight">{TOTAL.toLocaleString("en-US")}</dd>
          <dd className="font-mono text-[12.5px] text-mute">aged 0–60 months</dd>
        </div>
        <div className="border-t border-ink pt-2">
          <dt className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute">Flagged</dt>
          <dd className="font-display text-3xl tabular-nums tracking-tight text-cobalt">{FLAGGED.toLocaleString("en-US")}</dd>
          <dd className="font-mono text-[12.5px] text-mute">elevated modeled risk</dd>
        </div>
        <div className="border-t border-ink pt-2">
          <dt className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute">Growth MAE</dt>
          <dd className="font-display text-3xl tabular-nums tracking-tight">{MAE} cm</dd>
          <dd className="font-mono text-[12.5px] text-mute">mean |ŷ − y|</dd>
        </div>
        <div className="border-t border-ink pt-2">
          <dt className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute">R²</dt>
          <dd className="font-display text-3xl tabular-nums tracking-tight">{R2}</dd>
          <dd className="mt-1">
            <svg viewBox="0 0 100 6" className="h-1.5 w-full" aria-hidden>
              <rect width="100" height="6" className="fill-rule" />
              <rect width={R2 * 100} height="6" className="fill-ink" />
            </svg>
          </dd>
          <dd className="mt-1 font-mono text-[12.5px] text-mute">1 − SS_res / SS_tot</dd>
        </div>
      </dl>
    </figure>
  );
}
