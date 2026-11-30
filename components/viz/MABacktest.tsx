"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import Slider from "../Slider";

/**
 * Demonstrates Quant Trader's decision rule on a SYNTHETIC price series
 * (geometric Brownian motion, seeded PRNG). It illustrates the algorithm only —
 * these are not historical prices or results from the project.
 *
 *   MA_t = (1/L) Σ_{k=1..L} P_{t−k}
 *   buy  if P_t > MA_t and no shares held;  sell if P_t < MA_t and shares held.
 */

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gbm(seed: number, n = 500, mu = 0.0003, sigma = 0.018) {
  const rnd = mulberry32(seed);
  const p = [100];
  for (let i = 1; i < n; i++) {
    const u1 = Math.max(1e-12, rnd()), u2 = rnd();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    p.push(p[i - 1] * Math.exp(mu - 0.5 * sigma * sigma + sigma * z));
  }
  return p;
}

function backtest(P: number[], L: number) {
  const ma: (number | null)[] = P.map(() => null);
  let sum = 0;
  for (let t = 0; t < P.length; t++) {
    if (t >= L) ma[t] = sum / L;
    sum += P[t];
    if (t >= L) sum -= P[t - L];
  }
  let cash = 100, shares = 0;
  const equity: number[] = [], hold: number[] = [];
  const trades: { t: number; side: "buy" | "sell" }[] = [];
  for (let t = L; t < P.length; t++) {
    const m = ma[t]!;
    if (P[t] > m && shares === 0) { shares = cash / P[t]; cash = 0; trades.push({ t, side: "buy" }); }
    else if (P[t] < m && shares > 0) { cash = shares * P[t]; shares = 0; trades.push({ t, side: "sell" }); }
    equity.push(cash + shares * P[t]);
    hold.push((100 * P[t]) / P[L]);
  }
  return { ma, equity, hold, trades };
}

const W = 720, TOP = 190, GAP = 26, BOT = 96;

export default function MABacktest() {
  const [L, setL] = useState(20);
  const [seed, setSeed] = useState(7);
  const P = useMemo(() => gbm(seed), [seed]);
  const r = useMemo(() => backtest(P, L), [P, L]);

  const n = P.length;
  const x = (t: number) => (t / (n - 1)) * W;
  const pMin = Math.min(...P), pMax = Math.max(...P);
  const yP = (v: number) => 8 + (1 - (v - pMin) / (pMax - pMin)) * (TOP - 16);
  const eAll = [...r.equity, ...r.hold];
  const eMin = Math.min(...eAll), eMax = Math.max(...eAll);
  const y0 = TOP + GAP;
  const yE = (v: number) => y0 + 4 + (1 - (v - eMin) / (eMax - eMin || 1)) * (BOT - 8);
  const line = (vals: (number | null)[], fy: (v: number) => number, offset = 0) =>
    vals.map((v, i) => (v === null ? "" : `${x(i + offset).toFixed(1)},${fy(v).toFixed(1)}`)).filter(Boolean).join(" ");

  const fin = r.equity[r.equity.length - 1];
  const finH = r.hold[r.hold.length - 1];

  return (
    <figure className="grid grid-cols-12 gap-x-6 gap-y-6">
      <div className="col-span-12 md:col-span-8">
        <svg viewBox={`0 0 ${W} ${y0 + BOT}`} className="w-full" role="img" aria-label={`Synthetic price series with a ${L}-step moving average, ${r.trades.length} trades; strategy ends at ${fin.toFixed(1)} versus buy-and-hold ${finH.toFixed(1)}, both indexed to 100.`}>
          <rect x="0" y="0" width={W} height={TOP} className="fill-none stroke-rule" />
          <rect x="0" y={y0} width={W} height={BOT} className="fill-none stroke-rule" />
          <polyline points={line(P, yP)} className="fill-none stroke-ink" strokeWidth="0.9" />
          <polyline points={line(r.ma, yP)} className="fill-none stroke-cobalt" strokeWidth="1.3" />
          {r.trades.map((tr, i) => (
            <path
              key={i}
              d={tr.side === "buy" ? `M${x(tr.t)},${yP(P[tr.t]) + 9} l-3.5,6 h7 z` : `M${x(tr.t)},${yP(P[tr.t]) - 9} l-3.5,-6 h7 z`}
              className={tr.side === "buy" ? "fill-cobalt" : "fill-ink"}
            />
          ))}
          <polyline points={line(r.hold, yE, L)} className="fill-none stroke-mute" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={line(r.equity, yE, L)} className="fill-none stroke-cobalt" strokeWidth="1.3" />
          <text x="6" y="16" fontSize="10" className="fill-mute font-mono">price P_t · MA_{L} (blue) · ▲ buy ▼ sell</text>
          <text x="6" y={y0 + 14} fontSize="10" className="fill-mute font-mono">equity, indexed = 100 · strategy (blue) vs buy-and-hold (dashed)</text>
        </svg>
        <figcaption className="mt-3 font-mono text-[12.5px] leading-relaxed text-mute">
          Decision rule from Quant Trader applied to a synthetic geometric-Brownian-motion series (seed {seed}). Illustrates
          the algorithm only; not historical data, project results, or investment performance.
        </figcaption>
      </div>
      <div className="col-span-12 flex flex-col gap-5 md:col-span-4">
        <Slider label="Moving-average length" symbol="L" value={L} min={5} max={120} step={1} onChange={setL} format={(v) => v.toFixed(0)} />
        <button type="button" onClick={() => setSeed((s) => (s * 48271) % 2147483647)} className="no-print inline-flex w-fit items-center gap-2 border border-ink px-3 py-1.5 font-mono text-[12.5px] uppercase tracking-[0.12em] hover:bg-ink hover:text-paper">
          <Shuffle size={12} strokeWidth={1.5} aria-hidden /> New synthetic series
        </button>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-rule pt-4 font-mono text-[12.5px] text-mute">
          <dt>Window</dt><dd className="text-ink">L = {L} steps</dd>
          <dt>Trades</dt><dd className="text-ink">{r.trades.length}</dd>
          <dt>Strategy</dt><dd className="text-ink">{fin.toFixed(1)}</dd>
          <dt>Buy & hold</dt><dd className="text-ink">{finH.toFixed(1)}</dd>
        </dl>
        <p className="text-sm leading-relaxed text-mute">
          Changing L shows the core trade-off of the rule: short windows react quickly but trade often on noise; long windows trade
          rarely and lag turning points.
        </p>
      </div>
    </figure>
  );
}
