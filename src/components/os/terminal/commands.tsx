import { Fragment, type ReactNode } from "react";
import { openProject } from "@/lib/os/bus";
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/os/links";
import { PROJECT_IDS, type ProjectId } from "@/lib/os/projects";
import { FS, HOME_FILES, PROJECT_DIRS } from "./filesystem";
import { CURL_PATHS, LiveCurl, LivePing, tabUptime } from "./live";
import { Dim, Dir, Err, File, Host, JsonLine, Key, Ok, Val, linkify } from "./output";

export type CommandResult =
  | { kind: "output"; node: ReactNode }
  | { kind: "clear" }
  | { kind: "none" };

export interface CommandContext {
  cwd: string;
  setCwd: (cwd: string) => void;
  history: string[];
}

export type Command = (arg: string, ctx: CommandContext) => CommandResult;

const HOST = "chrisprem.xyz";
const USER = "visitor";

function joinLines(...rows: ReactNode[]): ReactNode {
  return rows.map((row, i) => (
    <Fragment key={i}>
      {row}
      {i < rows.length - 1 ? "\n" : null}
    </Fragment>
  ));
}

const out = (node: ReactNode): CommandResult => ({ kind: "output", node });
const none = (): CommandResult => ({ kind: "none" });

function listing(items: string[]): ReactNode {
  return items.map((item, i) => (
    <Fragment key={item}>
      {i > 0 ? "   " : null}
      {item.endsWith("/") ? <Dir>{item}</Dir> : <File>{item}</File>}
    </Fragment>
  ));
}

/** "~", "~/projects" or "~/projects/<dir>", or null when there's no such place. */
function resolveDir(cwd: string, arg: string): string | null {
  const start = arg.startsWith("~") || arg.startsWith("/") ? "~" : cwd;
  const parts = start.split("/");
  for (const step of arg.replace(/^[~/]+/, "").split("/")) {
    if (!step || step === ".") continue;
    if (step === "..") {
      if (parts.length > 1) parts.pop();
    } else {
      parts.push(step);
    }
  }
  const [, first, second, ...rest] = parts;
  if (!first) return "~";
  if (first !== "projects" || rest.length) return null;
  if (!second) return "~/projects";
  return PROJECT_DIRS.includes(second.toLowerCase()) ? `~/projects/${second.toLowerCase()}` : null;
}

const HELP: [name: string, what: string][] = [
  ["ls", "List what's here"],
  ["cd <dir>", "Change directory, like cd projects"],
  ["cat <file>", "Print a file, like cat about.md"],
  ["open <project>", "Jump to a project on this page"],
  ["ping", "Time this site from your browser"],
  ["curl <path>", "Call one of this site's real endpoints"],
  ["uptime", "How long you've been here"],
  ["contact", "Jump to the contact form"],
  ["history", "Commands you've run"],
  ["clear", "Clear the screen"],
  ["sudo hire-me", "Worth a try"],
];
const HELP_WIDTH = Math.max(...HELP.map(([name]) => name.length)) + 3;

export const COMMANDS: Record<string, Command> = {
  help() {
    return out(
      joinLines(
        ...HELP.map(([name, what]) => (
          <span key={name}>
            <Key>{name}</Key>
            {" ".repeat(HELP_WIDTH - name.length)}
            {what}
          </span>
        )),
        "",
        <Dim key="tip">Up and down for history, Tab to complete. Outside the terminal, press : for quick jumps.</Dim>,
      ),
    );
  },

  ls(arg, ctx) {
    const dir = resolveDir(ctx.cwd, arg);
    if (!dir) return out(<Err>ls: {arg}: no such directory</Err>);
    if (dir === "~") return out(listing([...HOME_FILES, "projects/"]));
    if (dir === "~/projects") return out(listing(PROJECT_DIRS.map((name) => `${name}/`)));
    return out(listing(["README.md"]));
  },

  cd(arg, ctx) {
    const dir = resolveDir(ctx.cwd, arg || "~");
    if (!dir) return out(<Err>cd: {arg}: no such directory</Err>);
    ctx.setCwd(dir);
    return none();
  },

  cat(arg, ctx) {
    if (!arg) return out(<Err>cat: which file? Try cat about.md</Err>);
    const here = ctx.cwd === "~" ? "" : `${ctx.cwd.slice(2)}/`;
    const wanted = arg.replace(/^~\//, "").replace(/\/$/, "");
    // `cat season-sim` should find its README, wherever you are.
    const candidates = [here + wanted, wanted, `${here}${wanted}/README.md`, `projects/${wanted.toLowerCase()}/README.md`];
    const path = candidates.find((candidate) => Object.hasOwn(FS, candidate));
    if (!path) return out(<Err>cat: {arg}: no such file</Err>);
    const text = FS[path];
    if (path.endsWith(".json")) {
      return out(joinLines(...text.split("\n").map((line, i) => <JsonLine key={i} line={line} />)));
    }
    return out(linkify(text));
  },

  about(_arg, ctx) {
    return COMMANDS.cat("about.md", { ...ctx, cwd: "~" });
  },

  projects(_arg, ctx) {
    ctx.setCwd("~/projects");
    return COMMANDS.ls("", { ...ctx, cwd: "~/projects" });
  },

  whoami() {
    return out("visitor (nice to meet you)");
  },

  uptime() {
    return out(tabUptime());
  },

  ping(arg) {
    if (arg && arg !== HOST) return out(<Err>ping: {arg}: only {HOST} answers from here</Err>);
    return out(<LivePing />);
  },

  curl(arg) {
    const path = arg.replace(/^(https?:\/\/)?(www\.)?chrisprem\.xyz/, "");
    if (!(CURL_PATHS as readonly string[]).includes(path)) {
      return out(<Err>curl: try {CURL_PATHS.map((p) => `curl ${p}`).join(" or ")}</Err>);
    }
    return out(<LiveCurl path={path} />);
  },

  open(arg) {
    const name = arg.replace(/\/$/, "").toLowerCase();
    if (!(PROJECT_IDS as readonly string[]).includes(name)) {
      return out(
        joinLines(
          <Err key="e">open: {name ? `${name}: not on this page` : "which project?"}</Err>,
          <Dim key="d">Try {PROJECT_IDS.join(", ")}</Dim>,
        ),
      );
    }
    openProject(name as ProjectId);
    return out(
      <>
        <Ok>opened</Ok> <Val>{name}</Val>, further up the page
      </>,
    );
  },

  history(_arg, ctx) {
    return out(ctx.history.slice(-15).map((line, i) => `${String(i + 1).padStart(3)}  ${line}`).join("\n"));
  },

  clear() {
    return { kind: "clear" };
  },

  contact() {
    document.getElementById("contact")?.scrollIntoView({ block: "start" });
    return out(
      <>
        <Ok>opened</Ok> the contact form, just below
      </>,
    );
  },

  sudo(arg) {
    if (arg.trim() !== "hire-me") return out(<Err>visitor is not in the sudoers file. Try sudo hire-me.</Err>);
    const row = (label: string, value: ReactNode) => (
      <span key={label}>
        <Val>{label.padEnd(10)}</Val>
        {value}
      </span>
    );
    return out(
      joinLines(
        <Ok key="ok">authenticated.</Ok>,
        "",
        row("email", linkify(EMAIL)),
        row("github", linkify(GITHUB_URL.replace("https://", ""))),
        row("linkedin", linkify(LINKEDIN_URL.replace("https://www.", "").replace(/\/$/, ""))),
        row("status", "Open to software engineering, sports technology and IT roles"),
      ),
    );
  },

  echo(arg) {
    return out(arg);
  },

  pwd(_arg, ctx) {
    return out(ctx.cwd.replace("~", "/home/visitor"));
  },

  date() {
    return out(new Date().toString());
  },

  exit() {
    return out(<Dim>There&apos;s no escape. Try scrolling.</Dim>);
  },
};

export function renderPrompt(cwd: string): ReactNode {
  return (
    <span>
      <span className="user">{USER}</span>
      <span className="at">@</span>
      <Host>{HOST}</Host>
      <Dim>:</Dim>
      <span className="path">{cwd}</span>
      <span className="prompt">$</span>
    </span>
  );
}
