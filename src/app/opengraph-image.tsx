import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Chris Prempeh. Software engineering, sports technology and IT.";

export default async function OgImage() {
  const photo = await readFile(join(process.cwd(), "src/app/_og/stadium.jpg")).catch(() => null);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          color: "#f6f9ff",
          backgroundColor: "#060d19",
          padding: "60px",
        }}
      >
        {photo && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 1200,
              height: 630,
              backgroundImage: "url(data:image/jpeg;base64," + photo.toString("base64") + ")",
              backgroundSize: "cover",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            backgroundImage: "linear-gradient(90deg,#060d19 0%,rgba(6,13,25,0.75) 38%,rgba(6,13,25,0) 70%)",
          }}
        />
        <div style={{ display: "flex", fontSize: 34 }}>Chris Prempeh</div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 82,
            letterSpacing: -4,
            lineHeight: 1.02,
            marginTop: 76,
            fontWeight: 700,
          }}
        >
          <span>Software that</span>
          <span>holds up on</span>
          <span style={{ color: "#8cd8ff" }}>match day.</span>
        </div>
        <div style={{ display: "flex", fontSize: 25, marginTop: "auto" }}>
          Software engineering · Sports technology · IT
        </div>
      </div>
    ),
    size,
  );
}
