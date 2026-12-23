"use client";

import { useEffect, useState } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, summary, [role="button"]';

const RIPPLE_LIFE_MS = 600;

export function CursorEffects() {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    let raf = 0;
    let mx = -200;
    let my = -200;

    const flush = () => {
      raf = 0;
      root.style.setProperty("--cursor-x", `${mx}px`);
      root.style.setProperty("--cursor-y", `${my}px`);
    };

    const onMove = (e: MouseEvent) => {
      if (!reduced) root.classList.add("space-cursor");
      mx = e.clientX;
      my = e.clientY;
      const target = e.target;
      const hot = target instanceof Element && !!target.closest(INTERACTIVE_SELECTOR);
      document.body.classList.toggle("cursor-hot", hot);
      if (!raf) raf = requestAnimationFrame(flush);
    };

    // Leaving the window parks the glow off screen instead of at the edge.
    const onLeave = () => {
      mx = -200;
      my = -200;
      if (!raf) raf = requestAnimationFrame(flush);
    };

    const onClick = (e: MouseEvent) => {
      if (reduced) return;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, RIPPLE_LIFE_MS);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    root.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
      root.removeEventListener("mouseleave", onLeave);
      root.classList.remove("space-cursor");
      document.body.classList.remove("cursor-hot");
    };
  }, []);

  return (
    <>
      <div className="cursor-halo" aria-hidden />
      {ripples.map((r) => (
        <div
          key={r.id}
          className="cursor-ripple"
          style={{ left: r.x, top: r.y }}
          aria-hidden
        />
      ))}
    </>
  );
}
