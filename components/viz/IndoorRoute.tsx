"use client";

import { useMemo, useState } from "react";

/**
 * Illustrative indoor routing: a floor plan as an occupancy grid (1 cell = 1 m), A* search with a
 * Manhattan heuristic from the entrance to a chosen destination, and the resulting path compressed
 * into turn-by-turn directions of the kind a screen reader can speak. Not the app's own routing code.
 */

const W = 28, H = 16, S = 20;

function buildGrid() {
  const g: number[][] = Array.from({ length: H }, () => Array(W).fill(0));
  const wall = (x: number, y: number) => (g[y][x] = 1);
  for (let x = 0; x < W; x++) { wall(x, 0); wall(x, H - 1); wall(x, 6); wall(x, 9); }
  for (let y = 0; y < H; y++) { wall(0, y); wall(W - 1, y); }
  for (const x of [7, 14, 21]) for (let y = 0; y < H; y++) if (y < 7 || y > 8) wall(x, y);
  // doors
  for (const x of [3, 10, 18, 24]) g[6][x] = 0;
  for (const x of [4, 11, 16, 25]) g[9][x] = 0;
  g[0][0] = 1;
  g[7][0] = 0; // entrance (west)
  g[8][W - 1] = 0; // exit (east)
  // corridor obstacles: benches and a pillar
  g[7][12] = 1; g[8][19] = 1; g[7][20] = 1;
  return g;
}
const GRID = buildGrid();
const START = { x: 0, y: 7 };

const PLACES = [
  { id: "room104", label: "Room 104", x: 10, y: 3 },
  { id: "elevator", label: "Elevator", x: 24, y: 2 },
  { id: "restroom", label: "Restroom", x: 3, y: 12 },
  { id: "lab", label: "Lab 110", x: 17, y: 12 },
  { id: "exit", label: "East exit", x: 27, y: 8 },
];

type P = { x: number; y: number };

function astar(goal: P) {
  const key = (p: P) => p.y * W + p.x;
  const h = (p: P) => Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y);
  const open: P[] = [START];
  const g = new Map<number, number>([[key(START), 0]]);
  const came = new Map<number, number>();
  const closed = new Set<number>();
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) {
      const fi = g.get(key(open[i]))! + h(open[i]), fb = g.get(key(open[bi]))! + h(open[bi]);
      if (fi < fb || (fi === fb && h(open[i]) < h(open[bi]))) bi = i;
    }
    const cur = open.splice(bi, 1)[0];
    const ck = key(cur);
    if (closed.has(ck)) continue;
    closed.add(ck);
    if (cur.x === goal.x && cur.y === goal.y) {
      const path: P[] = [cur];
      let k = ck;
      while (came.has(k)) { k = came.get(k)!; path.unshift({ x: k % W, y: Math.floor(k / W) }); }
      return { path, explored: closed };
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: cur.x + dx, y: cur.y + dy };
      if (n.x < 0 || n.y < 0 || n.x >= W || n.y >= H || GRID[n.y][n.x]) continue;
      const nk = key(n), ng = g.get(ck)! + 1;
      if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); came.set(nk, ck); open.push(n); }
    }
  }
  return { path: [] as P[], explored: closed };
}

function directions(path: P[], dest: string) {
  if (path.length < 2) return [];
  const out: string[] = [];
  let heading = { x: path[1].x - path[0].x, y: path[1].y - path[0].y };
  let run = 0;
  for (let i = 1; i < path.length; i++) {
    const d = { x: path[i].x - path[i - 1].x, y: path[i].y - path[i - 1].y };
    if (d.x !== heading.x || d.y !== heading.y) {
      out.push(`Walk ${run} m`);
      const cross = heading.x * d.y - heading.y * d.x; // screen coords: +1 = right turn
      out.push(cross > 0 ? "Turn right" : "Turn left");
      heading = d;
      run = 0;
    }
    run++;
  }
  out.push(`Walk ${run} m`);
  out.push(`Arrive at ${dest}`);
  return out;
}

export default function IndoorRoute() {
  const [dest, setDest] = useState(PLACES[0]);
  const { path, explored } = useMemo(() => astar(dest), [dest]);
  const steps = useMemo(() => directions(path, dest.label), [path, dest]);
  const pts = path.map((p) => `${p.x * S + S / 2},${p.y * S + S / 2}`).join(" ");

  return (
    <figure className="grid grid-cols-12 gap-x-6 gap-y-6">
      <div className="col-span-12 md:col-span-8">
        <svg viewBox={`0 0 ${W * S} ${H * S}`} className="w-full" role="img" aria-label={`Floor plan with a ${path.length - 1} metre route from the entrance to ${dest.label}.`}>
          {GRID.map((row, y) =>
            row.map((v, x) => {
              const k = y * W + x;
              return v ? (
                <rect key={k} x={x * S} y={y * S} width={S} height={S} className="fill-ink" />
              ) : explored.has(k) ? (
                <rect key={k} x={x * S + 1} y={y * S + 1} width={S - 2} height={S - 2} className="fill-cobalt/10" />
              ) : null;
            }),
          )}
          {PLACES.map((p) => (
            <g key={p.id} onClick={() => setDest(p)} className="cursor-pointer">
              <circle cx={p.x * S + S / 2} cy={p.y * S + S / 2} r={p.id === dest.id ? 7 : 4} className={p.id === dest.id ? "fill-none stroke-cobalt" : "fill-mute"} strokeWidth="2" />
              <text x={p.x * S + (p.x > W - 3 ? S : S / 2)} y={p.y * S - 4} textAnchor={p.x > W - 3 ? "end" : "middle"} fontSize="10" className="fill-mute font-mono">
                {p.label}
              </text>
            </g>
          ))}
          <polyline points={pts} className="fill-none stroke-cobalt" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={START.x * S + S / 2} cy={START.y * S + S / 2} r="6" className="fill-cobalt" />
          <text x={START.x * S + 4} y={START.y * S + S * 2 + 2} fontSize="10" className="fill-cobalt font-mono">You</text>
        </svg>
        <figcaption className="mt-3 font-mono text-[12.5px] leading-relaxed text-mute">
          Illustrative: a floor plan as a 1 m grid, A* search from the entrance (shaded cells were explored), and the route turned into
          spoken-style directions. Not the app’s own routing code.
        </figcaption>
      </div>
      <div className="col-span-12 flex flex-col gap-5 md:col-span-4">
        <div className="no-print flex flex-wrap gap-2" role="group" aria-label="Choose a destination">
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === dest.id}
              onClick={() => setDest(p)}
              className={`border px-2.5 py-1 font-mono text-[12.5px] transition-colors ${p.id === dest.id ? "border-cobalt text-cobalt" : "border-rule hover:border-ink"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-rule pt-4 font-mono text-[12.5px] text-mute">
          <dt>Route</dt>
          <dd className="text-ink">{path.length - 1} m</dd>
          <dt>Explored</dt>
          <dd className="text-ink">{explored.size} cells</dd>
        </dl>
        <ol className="list-[square] space-y-1 pl-4 text-sm leading-relaxed marker:text-cobalt" aria-live="polite">
          {steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
