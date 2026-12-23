import { COMMANDS } from "./commands";
import { HOME_FILES, PROJECT_DIRS } from "./filesystem";
import { CURL_PATHS } from "./live";

const ARGUMENTS = [...HOME_FILES, "README.md", "projects/", ...PROJECT_DIRS, ...CURL_PATHS, "hire-me"];

export interface Completion {
  next: string;
  hint?: string[];
}

function sharedPrefix(words: string[]): string {
  let prefix = words[0] ?? "";
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/** Completes the last word: a command if it's the first word, else an argument. */
export function complete(line: string): Completion {
  const parts = line.split(" ");
  const last = parts[parts.length - 1] ?? "";
  if (!last) return { next: line };
  const pool = parts.length === 1 ? Object.keys(COMMANDS) : ARGUMENTS;
  const matches = pool.filter((word) => word.startsWith(last));
  if (!matches.length) return { next: line };
  const prefix = sharedPrefix(matches);
  const next = [...parts.slice(0, -1), prefix].join(" ");
  return matches.length > 1 && prefix === last ? { next, hint: matches } : { next };
}
