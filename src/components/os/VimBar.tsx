"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { openProject } from "@/lib/os/bus";
import { RESUME_PATH, SITE_REPO_URL } from "@/lib/os/links";
import { PROJECT_IDS } from "@/lib/os/projects";

interface VimCommand {
  cmd: string;
  desc: string;
  run: () => void;
}

const jump = (id: string) => () => document.getElementById(id)?.scrollIntoView({ block: "start" });

const COMMANDS: VimCommand[] = [
  { cmd: "work", desc: "Projects", run: jump("work") },
  { cmd: "experience", desc: "Where I've worked", run: jump("experience") },
  { cmd: "shell", desc: "The terminal", run: jump("shell") },
  { cmd: "contact", desc: "Send me a message", run: jump("contact") },
  { cmd: "resume", desc: "Open my resume", run: () => window.open(RESUME_PATH, "_blank", "noopener,noreferrer") },
  { cmd: "source", desc: "This site's code on GitHub", run: () => window.open(SITE_REPO_URL, "_blank", "noopener,noreferrer") },
  ...PROJECT_IDS.map((id) => ({ cmd: `open ${id}`, desc: "Jump to this project", run: () => openProject(id) })),
  { cmd: "globe", desc: "The latency globe", run: () => window.location.assign("/playground/latency") },
];

function fuzzyMatch(query: string, cmd: VimCommand): boolean {
  const q = query.toLowerCase().replace(/^:/, "").trim();
  if (!q) return true;
  const target = cmd.cmd.toLowerCase();
  let i = 0;
  for (const ch of target) {
    if (ch === q[i]) i += 1;
    if (i === q.length) return true;
  }
  return target.includes(q);
}

export default function VimBar() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [selIdx, setSelIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => COMMANDS.filter((c) => fuzzyMatch(value, c)).slice(0, 8), [value]);

  useEffect(() => {
    if (selIdx >= matches.length) setSelIdx(0);
  }, [matches, selIdx]);

  const closeBar = useCallback(() => {
    setOpen(false);
    setValue("");
    setSelIdx(0);
    inputRef.current?.blur();
  }, []);

  const openBar = useCallback(() => {
    setOpen(true);
    setValue("");
    setSelIdx(0);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const runMatch = useCallback(
    (idx: number) => {
      const m = matches[idx];
      if (!m) return;
      closeBar();
      window.setTimeout(() => m.run(), 80);
    },
    [matches, closeBar],
  );

  // ":" opens the bar, Esc closes it. Cmd/Ctrl-P is left alone so people can print.
  useEffect(() => {
    const onGlobalKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const inField =
        tag === "INPUT" || tag === "TEXTAREA"
          ? target !== inputRef.current
          : false;
      if (!open && !inField && event.key === ":") {
        event.preventDefault();
        openBar();
      } else if (open && event.key === "Escape") {
        event.preventDefault();
        closeBar();
      }
    };
    document.addEventListener("keydown", onGlobalKey);
    return () => document.removeEventListener("keydown", onGlobalKey);
  }, [open, openBar, closeBar]);

  const onInputKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runMatch(selIdx);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelIdx((i) => Math.min(matches.length - 1, i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelIdx((i) => Math.max(0, i - 1));
    } else if (event.key === "Tab") {
      event.preventDefault();
      const m = matches[selIdx];
      if (m) setValue(m.cmd);
    }
  };

  return (
    <div
      className={`vim${open ? " open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      role="dialog"
      aria-label="Quick jumps"
    >
      <div className="vim-wrap">
        <span className="vim-prompt">:</span>
        <input
          ref={inputRef}
          className="vim-input"
          autoComplete="off"
          spellCheck={false}
          placeholder="work, contact, open season-sim"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onInputKey}
          aria-label="Type a place to jump to"
        />
        <span className="vim-hint">Enter to go, Esc to close</span>
      </div>
      <div className="vim-suggest">
        {matches.map((m, i) => (
          <button
            key={m.cmd}
            type="button"
            className={`row${i === selIdx ? " sel" : ""}`}
            onClick={() => runMatch(i)}
            onMouseEnter={() => setSelIdx(i)}
          >
            <span className="cmd">:{m.cmd}</span>
            <span>{m.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
