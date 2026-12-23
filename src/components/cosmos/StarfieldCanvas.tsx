"use client";

import { useEffect, useRef } from "react";
import { clearance, TEXT_REACH_PX, textBoxes, type Box } from "./textBoxes";

interface Star {
  x0: number;
  y0: number;
  r: number;
  a: number;
  ph: number;
  sp: number;
  drift: number;
  depth: number;
  bloom: boolean;
  tint: string;
}

const AREA_PER_STAR = 700;

/**
 * Twinkling stars that drift and lean with the mouse, behind every page.
 * They fade out behind text: a star next to a number reads as a full stop.
 * With reduced motion on, they stay still.
 */
export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Touch screens have no mouse to follow, so 30 frames a second look the
    // same as 60 and are easier on the battery.
    const frameGap = window.matchMedia("(hover: none)").matches ? 1000 / 30 : 1000 / 60;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let leanX = 0;
    let leanY = 0;
    let stars: Star[] = [];
    let text: Box[] = [];

    // Pre-rendered bloom sprites (one per tint). The previous version
    // allocated a radial gradient per bloom star per frame (~330/frame);
    // a 1→0 alpha sprite scaled by globalAlpha draws the identical ramp
    // for the cost of a drawImage.
    const TINTS = ["180,140,255", "140,220,255", "230,230,255"] as const;
    const SPRITE_SIZE = 64;
    const bloomSprites = new Map<string, HTMLCanvasElement>();
    for (const tint of TINTS) {
      const sprite = document.createElement("canvas");
      sprite.width = SPRITE_SIZE;
      sprite.height = SPRITE_SIZE;
      const spriteCtx = sprite.getContext("2d");
      if (!spriteCtx) continue;
      const half = SPRITE_SIZE / 2;
      const grad = spriteCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${tint},1)`);
      grad.addColorStop(1, `rgba(${tint},0)`);
      spriteCtx.fillStyle = grad;
      spriteCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      bloomSprites.set(tint, sprite);
    }

    function resize() {
      const nextW = Math.round(canvas!.clientWidth * dpr);
      const nextH = Math.round(canvas!.clientHeight * dpr);
      if (nextW === w && nextH === h) return;
      w = canvas!.width = nextW;
      h = canvas!.height = nextH;

      const count = Math.floor((w * h) / (dpr * dpr * AREA_PER_STAR));
      stars = Array.from({ length: count }, () => ({
        x0: Math.random() * w,
        y0: Math.random() * h,
        r: Math.random() * 1.3 * dpr + 0.2 * dpr,
        a: Math.min(1, Math.random() * 0.975 + 0.286),
        ph: Math.random() * Math.PI * 2,
        sp: 0.0006 + Math.random() * 0.0018,
        drift: 0.3 + Math.random() * 1.4,
        depth: 0.2 + Math.random() * 1.0,
        bloom: Math.random() < 0.18,
        tint:
          Math.random() < 0.16
            ? "180,140,255"
            : Math.random() < 0.28
              ? "140,220,255"
              : "230,230,255",
      }));
    }

    function draw(dt: number) {
      const px = leanX * dpr;
      const py = leanY * dpr;

      ctx!.clearRect(0, 0, w, h);

      const top = window.scrollY;
      const bottom = top + h / dpr;
      const nearby = text.filter((box) => box.bottom > top - TEXT_REACH_PX && box.top < bottom + TEXT_REACH_PX);

      for (const s of stars) {
        const warpX = Math.sin(dt * 0.00015 + s.y0 * 0.0013) * s.drift * dpr;
        const warpY = Math.cos(dt * 0.00012 + s.x0 * 0.0011) * s.drift * dpr * 0.6;
        const x = s.x0 + warpX + px * s.depth;
        const y = s.y0 + warpY + py * s.depth;
        const tw = 0.55 + 0.45 * Math.sin(s.ph + dt * s.sp);
        const a = s.a * tw * clearance(nearby, x / dpr, y / dpr + top);
        if (a <= 0) continue;
        if (s.bloom) {
          const sprite = bloomSprites.get(s.tint);
          if (sprite) {
            const radius = s.r * 7;
            ctx!.globalAlpha = a * 0.4;
            ctx!.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
          }
        }
        ctx!.globalAlpha = a;
        ctx!.fillStyle = `rgba(${s.tint},1)`;
        ctx!.beginPath();
        ctx!.arc(x, y, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    function frame(t: number) {
      raf = requestAnimationFrame(frame);
      if (t - last < frameGap - 2) return;
      last = t;
      draw(t - t0);
    }

    const onMove = (e: MouseEvent) => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      leanX = cx * 20;
      leanY = cy * 14;
    };

    let refresh = 0;
    const repaint = () => {
      if (!still || refresh) return;
      refresh = requestAnimationFrame(() => {
        refresh = 0;
        draw(0);
      });
    };
    const measure = () => {
      resize();
      text = textBoxes();
      repaint();
    };

    // Runs once now, then whenever the page changes size: a window resize, an
    // opened diagram, or a move to another page.
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    void document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    if (still) {
      window.addEventListener("scroll", repaint, { passive: true });
    } else {
      window.addEventListener("mousemove", onMove, { passive: true });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(refresh);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", repaint);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="page-canvas sky" aria-hidden />;
}
