"use client";

import { useEffect, useRef } from "react";
import { mulberry32 } from "@/lib/os/prng";

const TINTS = ["#e6e6ff", "#e6e6ff", "#e6e6ff", "#8cdcff", "#b48cff"];
const AREA_PER_STAR = 5200;

/**
 * The night sky behind the hero. It is painted once (and again on resize),
 * with no animation loop, so it costs nothing while the page sits open.
 * Stars are skipped wherever an element marked data-clear sits, which keeps
 * them from showing through text.
 */
export default function HeroSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    let frame = 0;

    const paint = () => {
      frame = 0;
      const area = host.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(area.width * scale);
      canvas.height = Math.round(area.height * scale);
      const clear = Array.from(host.querySelectorAll("[data-clear]"), (el) => {
        const box = el.getBoundingClientRect();
        return {
          left: box.left - area.left - 10,
          right: box.right - area.left + 10,
          top: box.top - area.top - 6,
          bottom: box.bottom - area.top + 6,
        };
      });
      const rand = mulberry32(7);
      const count = Math.floor((area.width * area.height) / AREA_PER_STAR);
      for (let i = 0; i < count; i += 1) {
        const x = rand() * area.width;
        const y = rand() * area.height;
        const radius = 0.4 + rand() * 0.9;
        const alpha = 0.12 + rand() * 0.5;
        const tint = TINTS[Math.floor(rand() * TINTS.length)];
        if (clear.some((b) => x > b.left && x < b.right && y > b.top && y < b.bottom)) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.arc(x * scale, y * scale, radius * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Fires once on observe, then on every size change (including the one
    // the web fonts cause when they swap in).
    const observer = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(paint);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} className="hero-sky" aria-hidden />;
}
