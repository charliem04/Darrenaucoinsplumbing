"use client";

/**
 * Alternative ambient layers for the navy bands, /demo/ only (see
 * lib/demo.tsx). Each fills its band behind the content, like
 * FlowLines, and stops under reduced motion (app/globals.css).
 *
 *   b  Pipe network  faint runs of pipe with elbows and valves, water
 *                    pulsing through them
 *   c  Ripples       rings spreading from a few drops
 *   d  Bubbles       air bubbles rising through the band
 *   e  Still         nothing
 */
import type { CSSProperties } from "react";

/* ── b: Pipe network ─────────────────────────────────────────────── */

// Runs of pipe on a 1440×600 board: straight lengths joined by rounded
// elbows (the r=24 arcs), so they read as plumbing, not a circuit board.
const RUNS = [
  "M-20 120 H520 Q544 120 544 144 V300 Q544 324 568 324 H980 Q1004 324 1004 300 V90 Q1004 66 1028 66 H1460",
  "M-20 470 H260 Q284 470 284 446 V380 Q284 356 308 356 H720 Q744 356 744 380 V520 Q744 544 768 544 H1460",
  "M1180 -20 V200 Q1180 224 1204 224 H1460",
  "M380 620 V500 Q380 476 404 476 H560",
];
const VALVES = [
  [544, 220],
  [860, 324],
  [1004, 180],
  [284, 410],
  [744, 460],
  [1180, 120],
];

function PipeNetwork() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice">
      {RUNS.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="white" strokeOpacity={0.07} strokeWidth={6} strokeLinecap="round" />
          <path
            d={d}
            fill="none"
            className="pipe-pulse"
            stroke="rgb(var(--teal-light))"
            strokeOpacity={0.55}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="70 520"
            style={{ animationDelay: `${i * -2.3}s`, animationDuration: `${9 + i * 2}s` } as CSSProperties}
          />
        </g>
      ))}
      {VALVES.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} stroke="white" strokeOpacity={0.12} fill="none" strokeWidth={2}>
          <rect x={-9} y={-9} width={18} height={18} rx={3} />
          <path d="M-5 0 H5" />
        </g>
      ))}
    </svg>
  );
}

/* ── c: Ripples ──────────────────────────────────────────────────── */

const DROPS = [
  { x: "82%", y: "28%", s: 360, d: 0 },
  { x: "12%", y: "78%", s: 280, d: -2.6 },
  { x: "58%", y: "92%", s: 220, d: -4.4 },
];

function Ripples() {
  return (
    <>
      {DROPS.map((p, i) => (
        <div
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: p.x, top: p.y, width: p.s, height: p.s }}
        >
          {[0, 1, 2].map((r) => (
            <span
              key={r}
              className="ripple-ring absolute inset-0 rounded-full border border-white/40"
              style={{ animationDelay: `${p.d - r * 2}s` }}
            />
          ))}
        </div>
      ))}
    </>
  );
}

/* ── d: Bubbles ──────────────────────────────────────────────────── */

// Deterministic, so server and client agree and the band never reshuffles.
const BUBBLES = Array.from({ length: 16 }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 9.17 + k * 3.1) + 1) / 2);
  return {
    left: `${4 + r(1) * 92}%`,
    size: 4 + Math.round(r(2) * 10),
    dur: 14 + r(3) * 16,
    delay: -r(4) * 30,
    sway: 8 + r(5) * 16,
  };
});

function Bubbles() {
  return (
    <>
      {BUBBLES.map((b, i) => (
        // The column is the band's full height; translating it by its own
        // height carries the bubble from bottom to top on the compositor.
        <div
          key={i}
          className="bubble-rise absolute top-0 h-full"
          style={{ left: b.left, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}
        >
          <span
            className="bubble-sway block rounded-full border border-white/30 bg-white/[0.06]"
            style={{ width: b.size, height: b.size, ["--sway" as string]: `${b.sway}px`, animationDelay: `${b.delay / 3}s` }}
          />
        </div>
      ))}
    </>
  );
}

export default function Ambient({ kind }: { kind: string }) {
  if (kind === "e") return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {kind === "b" && <PipeNetwork />}
      {kind === "c" && <Ripples />}
      {kind === "d" && <Bubbles />}
    </div>
  );
}
