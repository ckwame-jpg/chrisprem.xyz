"use client";
import { useState, useEffect } from "react";

// Adapted from the three saved positions in Touchline's "Build out vs. a high press".
const home = [
  [0.5, 0.91],
  [0.14, 0.73],
  [0.36, 0.79],
  [0.64, 0.79],
  [0.86, 0.73],
  [0.33, 0.61],
  [0.54, 0.68],
  [0.76, 0.6],
  [0.16, 0.44],
  [0.49, 0.46],
  [0.84, 0.43],
];
const away = [
  [0.5, 0.09],
  [0.16, 0.21],
  [0.37, 0.2],
  [0.62, 0.2],
  [0.86, 0.21],
  [0.31, 0.35],
  [0.56, 0.32],
  [0.73, 0.36],
  [0.21, 0.57],
  [0.48, 0.56],
  [0.67, 0.55],
];
const frames: {
  title: string;
  note: string;
  changes: Record<number, number[]>;
  ball: number[];
  pass: string;
}[] = [
  {
    title: "Invite the press",
    note: "Play short to the center back and draw the first defender forward.",
    changes: {},
    ball: [0.47, 0.87],
    pass: "M105 210L147 171 252 239",
  },
  {
    title: "Find the pivot",
    note: "As the press closes in, find the midfielder behind it.",
    changes: { 3: [0.29, 0.78], 7: [0.54, 0.66], 20: [0.31, 0.68], 21: [0.48, 0.62] },
    ball: [0.51, 0.67],
    pass: "M262 238Q375 310 500 390",
  },
  {
    title: "Release the winger",
    note: "Switch the ball wide while the back line is still shifting.",
    changes: {
      3: [0.3, 0.76],
      7: [0.59, 0.61],
      11: [0.9, 0.28],
      16: [0.86, 0.25],
      20: [0.32, 0.64],
      21: [0.52, 0.57],
    },
    ball: [0.89, 0.31],
    pass: "M541 398Q594 398 643 347",
  },
];
function position([x, y]: number[]) {
  return { transform: "translate(" + (20 + (1 - y) * 680) + "px," + (20 + x * 408) + "px)" };
}

export default function Board() {
  const [idx, select] = useState(0);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (idx === frames.length - 1) play(false);
      else select(idx + 1);
    }, 2400);
    return () => clearTimeout(t);
  }, [idx, playing]);
  const frame = frames[idx];
  return (
    <figure className="tactics" id="play-demo">
      <figcaption>
        Build out vs. a high press <span>11 v 11</span>
      </figcaption>
      <svg viewBox="0 0 720 448" role="img" aria-label={frame.note}>
        <defs>
          <pattern id="turf" width="136" height="448" patternUnits="userSpaceOnUse">
            <rect width="68" height="448" fill="#fff" opacity=".035" />
          </pattern>
          <marker id="point" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path fill="#ffe1a6" d="M0 0 6 3 0 6Z" />
          </marker>
        </defs>
        <rect width="720" height="448" fill="#205344" />
        <rect x="20" y="20" width="680" height="408" fill="url(#turf)" />
        <g stroke="#c0e4d5" opacity=".68" fill="none" strokeWidth="1.6">
          <path d="M20 20H700V428H20ZM360 20V428M20 100H126V348H20M20 170H56V278H20M700 100H594V348H700M700 170H664V278H700M126 178Q170 224 126 270M594 178Q550 224 594 270M20 198H9V250H20M700 198H711V250H700" />
          <circle cx="360" cy="224" r="57" />
          <circle cx="360" cy="224" r="2" />
        </g>
        <path
          stroke="#ffe1a6"
          strokeWidth="3"
          strokeDasharray="8 6"
          markerEnd="url(#point)"
          fill="none"
          d={frame.pass}
        />
        {[...home, ...away].map((p, i) => (
          <g key={i} className="player" style={position(frame.changes[i + 1] || p)}>
            {i < 11 ? (
              <circle r="16" fill="#fff9e9" />
            ) : (
              <rect x="-14" y="-14" width="28" height="28" rx="5" fill="#ffb67f" />
            )}
            <text textAnchor="middle" y="5.5" fontSize="16" fontWeight="700" fill="#14251f">
              {1 + (i % 11)}
            </text>
          </g>
        ))}
        <g className="player" style={position(frame.ball)}>
          <circle r="9" fill="#fff" stroke="#0f1918" strokeWidth="3" />
          <circle r="3.5" />
        </g>
      </svg>
      <div className="controls">
        <button
          type="button"
          onClick={() => {
            if (!playing && idx === 2) select(0);
            play(!playing);
          }}
        >
          {playing ? "Pause" : idx === 2 ? "Replay" : "Play"}
        </button>
        {frames.map((f, i) => (
          <button
            type="button"
            key={f.title}
            aria-label={f.title}
            aria-pressed={idx === i}
            onClick={() => {
              play(false);
              select(i);
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="play-note">
        <strong>{frame.title}</strong>
        <p>{frame.note}</p>
      </div>
    </figure>
  );
}
