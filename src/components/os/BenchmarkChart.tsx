"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { BENCHMARK } from "@/lib/os/projects";

const HEIGHT = 280;
const MARGIN = { left: 58, right: 88, top: 14, bottom: 34 };
const GRID = [
  [1, "1 ms"],
  [10, "10 ms"],
  [100, "100 ms"],
  [1_000, "1 s"],
  [10_000, "10 s"],
  [100_000, "100 s"],
] as const;
/** Top of the axis and its span, in powers of ten of a millisecond. */
const LOG_TOP = 5.2;
const LOG_SPAN = 5.75;
/** Width used for the server render, before the real one is measured. */
const DEFAULT_WIDTH = 482;

const FIRST = BENCHMARK[0];
const LAST = BENCHMARK[BENCHMARK.length - 1];

function formatTime(ms: number): string {
  if (ms < 1_000) return `${ms} ms`;
  return `${(ms / 1_000).toFixed(ms < 10_000 ? 1 : 0)} s`;
}

export default function BenchmarkChart() {
  const plotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [active, setActive] = useState<number | null>(null);

  // Drawing at the real pixel width keeps the labels readable on phones.
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(plot);
    return () => observer.disconnect();
  }, []);

  const x = (players: number) =>
    MARGIN.left +
    ((players - FIRST.players) / (LAST.players - FIRST.players)) * (width - MARGIN.left - MARGIN.right);
  const y = (ms: number) =>
    MARGIN.top + ((LOG_TOP - Math.log10(ms)) / LOG_SPAN) * (HEIGHT - MARGIN.top - MARGIN.bottom);
  const line = (key: "first" | "rewrite") =>
    BENCHMARK.map((d, i) => `${i ? "L" : "M"}${x(d.players).toFixed(1)} ${y(d[key]).toFixed(1)}`).join("");

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
    let nearest = 0;
    BENCHMARK.forEach((d, i) => {
      if (Math.abs(x(d.players) - left) < Math.abs(x(BENCHMARK[nearest].players) - left)) nearest = i;
    });
    setActive(nearest);
  };

  const point = active === null ? null : BENCHMARK[active];
  const flip = point !== null && x(point.players) > width * 0.5;
  const labelX = x(LAST.players) + 12;

  return (
    <div className="panel chart">
      <h3>Time to find the best lineup</h3>
      <p className="sub">By number of players in the pool. Each gridline is 10 times slower.</p>
      <div className="plot" ref={plotRef}>
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="img"
          aria-label="At 300 players the first version takes 126 seconds and the rewrite takes 3.8 milliseconds."
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setActive(null)}
        >
          {GRID.map(([ms, label]) => (
            <g key={label}>
              <line className="grid" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(ms)} y2={y(ms)} />
              <text x={MARGIN.left - 10} y={y(ms) + 4} textAnchor="end">
                {label}
              </text>
            </g>
          ))}
          {BENCHMARK.filter((d) => width > 420 || d.players !== 60).map((d) => (
            <text key={d.players} x={x(d.players)} y={HEIGHT - 10} textAnchor="middle">
              {d.players}
            </text>
          ))}
          {point && (
            <line
              className="cursor"
              x1={x(point.players)}
              x2={x(point.players)}
              y1={MARGIN.top}
              y2={HEIGHT - MARGIN.bottom + 6}
            />
          )}
          <path d={line("first")} fill="none" stroke="var(--series-2)" strokeWidth={2} strokeLinejoin="round" />
          <path d={line("rewrite")} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinejoin="round" />
          <circle cx={x(LAST.players)} cy={y(LAST.first)} r={5} fill="var(--series-2)" stroke="var(--bg-elev)" strokeWidth={2} />
          <circle cx={x(LAST.players)} cy={y(LAST.rewrite)} r={5} fill="var(--series-1)" stroke="var(--bg-elev)" strokeWidth={2} />
          <text className="value" x={labelX} y={y(LAST.first)}>
            {formatTime(LAST.first)}
          </text>
          <text x={labelX} y={y(LAST.first) + 17}>
            First version
          </text>
          <text className="value" x={labelX} y={y(LAST.rewrite) - 4}>
            {formatTime(LAST.rewrite)}
          </text>
          <text x={labelX} y={y(LAST.rewrite) + 13}>
            Rewrite
          </text>
        </svg>
        {point && (
          <div
            className="tip"
            style={flip ? { right: width - x(point.players) + 12 } : { left: x(point.players) + 12 }}
            aria-hidden
          >
            <b>{point.players} players</b>
            <br />
            First version {formatTime(point.first)}
            <br />
            Rewrite {formatTime(point.rewrite)}
          </div>
        )}
      </div>
      <details>
        <summary>See the numbers</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Players</th>
              <th scope="col">First version</th>
              <th scope="col">Rewrite</th>
            </tr>
          </thead>
          <tbody>
            {BENCHMARK.map((d) => (
              <tr key={d.players}>
                <td>{d.players}</td>
                <td>{formatTime(d.first)}</td>
                <td>{formatTime(d.rewrite)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
