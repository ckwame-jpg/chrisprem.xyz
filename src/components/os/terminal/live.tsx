"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dim, Err, Ok, Val } from "./output";

/**
 * Terminal output that does the real thing: these make actual requests from
 * the visitor's browser and print what came back.
 */

const PING_COUNT = 4;
const PING_GAP_MS = 250;
const MAX_BODY_LINES = 14;

/** The endpoints `curl` can reach. Both exist and answer GET. */
export const CURL_PATHS = ["/api/ping", "/api/github/contributions"] as const;

/** Runs `job` once, and hands it a check for whether we've been unmounted. */
function useOnce(job: (alive: () => boolean) => Promise<void>) {
  const jobRef = useRef(job);
  useEffect(() => {
    let mounted = true;
    void jobRef.current(() => mounted);
    return () => {
      mounted = false;
    };
  }, []);
}

async function timed(path: string): Promise<{ res: Response; ms: number }> {
  const start = performance.now();
  const res = await fetch(path, { cache: "no-store" });
  return { res, ms: performance.now() - start };
}

export function LivePing() {
  const [times, setTimes] = useState<(number | null)[]>([]);

  useOnce(async (alive) => {
    for (let i = 0; i < PING_COUNT && alive(); i += 1) {
      const ms = await timed("/api/ping")
        .then((r) => (r.res.ok ? r.ms : null))
        .catch(() => null);
      if (!alive()) return;
      setTimes((prev) => [...prev, ms]);
      if (i < PING_COUNT - 1) await new Promise((resolve) => setTimeout(resolve, PING_GAP_MS));
    }
  });

  const received = times.filter((t): t is number => t !== null);
  const average = received.reduce((sum, t) => sum + t, 0) / (received.length || 1);

  return (
    <>
      <Dim>HTTP ping to chrisprem.xyz/api/ping, timed in your browser</Dim>
      {"\n"}
      {times.map((ms, i) => (
        <span key={i}>
          seq={i} {ms === null ? <Err>no reply</Err> : <>time=<Val>{ms.toFixed(1)}</Val> ms</>}
          {"\n"}
        </span>
      ))}
      {times.length === PING_COUNT && (
        <>
          {received.length} of {PING_COUNT} answered
          {received.length > 0 && (
            <>
              , average <Ok>{average.toFixed(1)} ms</Ok>
            </>
          )}
        </>
      )}
    </>
  );
}

export function LiveCurl({ path }: { path: string }) {
  const [out, setOut] = useState<ReactNode>(<Dim>requesting {path}…</Dim>);

  useOnce(async (alive) => {
    try {
      const { res, ms } = await timed(path);
      const text = await res.text();
      if (!alive()) return;
      let lines: string[] = [];
      if (text) {
        try {
          lines = JSON.stringify(JSON.parse(text), null, 2).split("\n");
        } catch {
          lines = text.split("\n");
        }
      }
      const hidden = lines.length - MAX_BODY_LINES;
      setOut(
        <>
          {res.ok ? <Ok>HTTP {res.status}</Ok> : <Err>HTTP {res.status}</Err>} <Dim>in {ms.toFixed(0)} ms</Dim>
          {lines.length > 0 && `\n\n${lines.slice(0, MAX_BODY_LINES).join("\n")}`}
          {hidden > 0 && (
            <>
              {"\n"}
              <Dim>… {hidden.toLocaleString("en-US")} more lines</Dim>
            </>
          )}
        </>,
      );
    } catch {
      if (alive()) setOut(<Err>curl: couldn&apos;t reach {path}</Err>);
    }
  });

  return <>{out}</>;
}

/** How long this tab has been open, which is the only uptime we can vouch for. */
export function tabUptime(): string {
  const minutes = Math.floor(performance.now() / 60_000);
  const label = minutes < 1 ? "less than a minute" : minutes === 1 ? "1 minute" : `${minutes} minutes`;
  return `up ${label}, 1 user (you)`;
}
