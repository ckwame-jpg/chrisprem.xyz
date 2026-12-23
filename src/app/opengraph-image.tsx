import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { mulberry32 } from "@/lib/os/prng";

/**
 * Social share card, generated at build time. Satori constraints apply
 * here - flexbox only, no CSS vars, inline hex colors.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Chris Prempeh, software engineer. Software that holds up on match day.";

const FG = "#eceef4";
const DIM = "#b9c0d2";
const ACCENT = "#7dd3fc";

export default async function OgImage() {
  let fonts:
    | { name: string; data: ArrayBuffer; style: "normal"; weight: 400 }[]
    | undefined;
  try {
    // This route is prerendered at build time on the Node runtime, where
    // fetch(file://) is unavailable - read the committed TTF directly.
    const file = await readFile(join(process.cwd(), "src/app/_og/GeistMono-Regular.ttf"));
    const data = file.buffer.slice(
      file.byteOffset,
      file.byteOffset + file.byteLength,
    ) as ArrayBuffer;
    fonts = [{ name: "Geist Mono", data, style: "normal", weight: 400 }];
  } catch {
    // Ship the card with satori's default font rather than fail the build.
    fonts = undefined;
  }

  const rand = mulberry32(42);
  const stars = Array.from({ length: 70 }, () => ({
    left: Math.round(rand() * 1200),
    top: Math.round(rand() * 630),
    size: 1.5 + rand() * 2,
    opacity: 0.2 + rand() * 0.55,
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          backgroundColor: "#050d22",
          fontFamily: fonts ? "Geist Mono" : "monospace",
        }}
      >
        {stars.map((star, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              position: "absolute",
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              borderRadius: 9999,
              backgroundColor: "#e6e6ff",
              opacity: star.opacity,
            }}
          />
        ))}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 28,
            top: 28,
            right: 28,
            bottom: 28,
            border: "1px solid rgba(125,211,252,0.28)",
            borderRadius: 18,
          }}
        />
        <div style={{ display: "flex", margin: "84px 84px 0", fontSize: 30, color: DIM }}>
          Chris Prempeh, software engineer
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            margin: "44px 84px 0",
            fontSize: 82,
            lineHeight: 1.12,
            letterSpacing: -5,
            color: FG,
          }}
        >
          <div style={{ display: "flex" }}>Software that holds</div>
          <div style={{ display: "flex" }}>up on match day.</div>
        </div>
        <div style={{ display: "flex", position: "absolute", left: 84, bottom: 74, fontSize: 28, color: ACCENT }}>
          chrisprem.xyz
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
