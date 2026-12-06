/**
 * The ambient layer of the navy bands: a faint pipe network.
 *
 * Runs of pipe on a 1440×600 board — straight lengths joined by rounded
 * elbows (the r=24 arcs), so they read as plumbing, not a circuit board
 * — with a few valves, and a short pulse of water travelling each run.
 * The pulse is a stroke-dashoffset loop in CSS: no JavaScript. Stops
 * under reduced motion (app/globals.css).
 *
 * Decorative only, and only on the navy bands: on light grounds it
 * would read as texture rather than water.
 */
import type { CSSProperties } from "react";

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

export function FlowLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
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
    </div>
  );
}
