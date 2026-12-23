import { GITHUB_URL } from "./links";
import { TESTED_REPOS } from "./projects";

/**
 * Server-side GitHub reads for the homepage. The page is regenerated in
 * the background (see `revalidate` in app/page.tsx), so visitors get this
 * data in the first response instead of watching it load.
 *
 * GITHUB_TOKEN is optional. Without it the test board still works through
 * GitHub's public API, and the contributions grid is left out.
 */

const API = "https://api.github.com";
const OWNER = GITHUB_URL.split("/").pop() as string;
const TIMEOUT_MS = 6000;

/** Shared with app/page.tsx, which needs its own literal copy. */
const REVALIDATE_SECONDS = 900;

export type RunState = "passing" | "failing" | "unknown";

export interface TestRun {
  repo: string;
  language: string;
  tests: number;
  state: RunState;
  url: string;
}

export interface Contributions {
  total: number;
  days: { date: string; count: number }[];
}

async function get(url: string, token?: string): Promise<Response> {
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "portfolio-site",
  };
  if (token) headers.authorization = `Bearer ${token}`;
  return fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
}

async function latestRun(repo: string): Promise<{ state: RunState; url: string }> {
  const fallback = { state: "unknown" as const, url: `${GITHUB_URL}/${repo}/actions` };
  const url = `${API}/repos/${OWNER}/${repo}/actions/workflows/ci.yml/runs?branch=main&status=completed&per_page=1`;
  try {
    const token = process.env.GITHUB_TOKEN;
    let res = await get(url, token);
    // An expired token shouldn't take the board down: these repos are public.
    if (res.status === 401 && token) res = await get(url);
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      workflow_runs?: { conclusion: string | null; html_url: string }[];
    };
    const run = data.workflow_runs?.[0];
    if (!run) return fallback;
    if (run.conclusion === "success") return { state: "passing", url: run.html_url };
    if (run.conclusion === "failure" || run.conclusion === "timed_out") {
      return { state: "failing", url: run.html_url };
    }
    // Cancelled, skipped and so on say nothing about the tests.
    return { state: "unknown", url: run.html_url };
  } catch {
    return fallback;
  }
}

export async function getTestRuns(): Promise<TestRun[]> {
  return Promise.all(
    TESTED_REPOS.map(async (entry) => ({ ...entry, ...(await latestRun(entry.repo)) })),
  );
}

const CONTRIBUTIONS_QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

/** The last `weeks` weeks of contributions, or null when unavailable. */
export async function getContributions(weeks: number): Promise<Contributions | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`${API}/graphql`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ query: CONTRIBUTIONS_QUERY, variables: { login: OWNER } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: number;
              weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
            };
          };
        };
      };
    };
    const calendar = data.data?.user?.contributionsCollection.contributionCalendar;
    if (!calendar) return null;
    return {
      total: calendar.totalContributions,
      days: calendar.weeks
        .slice(-weeks)
        .flatMap((week) => week.contributionDays)
        .map((day) => ({ date: day.date, count: day.contributionCount })),
    };
  } catch {
    return null;
  }
}
