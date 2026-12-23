import { GITHUB_URL } from "./links";

/**
 * Everything the page says about a project lives here.
 *
 * Rule: each number must be checkable against the project's own repo
 * (its README, its tests, or a count of the code). If the repo changes,
 * change it here too.
 */

export const PROJECT_IDS = [
  "lineup-optimizer",
  "season-sim",
  "url-shortener",
  "taskboard",
  "fantasy-tool",
] as const;

export type ProjectId = (typeof PROJECT_IDS)[number];

export interface DiagramNode {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** Drawn dashed. The diagram's note says what dashed means. */
  dashed?: boolean;
}

export interface Diagram {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  note: string;
}

export interface Project {
  id: ProjectId;
  name: string;
  summary: string;
  stack: string;
  repo: string;
  live?: string;
  proof: ReadonlyArray<readonly [label: string, value: string]>;
  diagram?: Diagram;
}

/** Shown first, beside the benchmark chart. */
export const LEAD_PROJECT = {
  id: "lineup-optimizer",
  name: "lineup-optimizer",
  summary:
    "Finds the best possible fantasy football roster under a salary cap. My first version searched for two minutes on a 300-player pool. The rewrite returns the same answer in 3.8 ms, checked against a brute-force solver that tries every legal roster.",
  stack: "C++17, CMake, GoogleTest",
  repo: `${GITHUB_URL}/lineup-optimizer`,
  howItWorks: `${GITHUB_URL}/lineup-optimizer#how-it-works`,
} as const;

/** Milliseconds per solve, from the lineup-optimizer README. */
export const BENCHMARK = [
  { players: 30, first: 0.3, rewrite: 0.8 },
  { players: 60, first: 23, rewrite: 1.4 },
  { players: 120, first: 1036, rewrite: 2.1 },
  { players: 180, first: 13802, rewrite: 2.9 },
  { players: 240, first: 23340, rewrite: 3.2 },
  { players: 300, first: 126495, rewrite: 3.8 },
] as const;

export const PROJECTS: Project[] = [
  {
    id: "season-sim",
    name: "season-sim",
    summary:
      "Plays out a fantasy season hundreds of thousands of times across every CPU core, and gives exactly the same result no matter how many cores it runs on.",
    stack: "Java 17, Maven, JUnit 5",
    repo: `${GITHUB_URL}/season-sim`,
    proof: [
      ["Speed on 8 threads", "4.27M seasons/sec"],
      ["Difference between 1 and 8 threads", "exactly 0.0"],
      ["Speedup", "5.1×"],
    ],
  },
  {
    id: "url-shortener",
    name: "URL shortener",
    summary:
      "Redirects go out immediately. The click analytics happen afterwards in a background worker, so they never slow anyone down.",
    stack: "FastAPI, Celery, Redis, PostgreSQL, Docker",
    repo: `${GITHUB_URL}/url-shortener`,
    proof: [
      ["Services in the stack", "4"],
      ["API endpoints", "7"],
      ["Tests in CI", "16"],
    ],
    diagram: {
      note: "Dashed: happens after the visitor has already been redirected.",
      nodes: [
        { id: "browser", label: "Browser", role: "clicks a short link", x: 85, y: 45 },
        { id: "api", label: "FastAPI", role: "sends the redirect", x: 360, y: 45 },
        { id: "db", label: "PostgreSQL", role: "links and clicks", x: 865, y: 45 },
        { id: "redis", label: "Redis", role: "cache and queue", x: 360, y: 165 },
        { id: "worker", label: "Celery worker", role: "saves analytics later", x: 640, y: 165 },
      ],
      edges: [
        { from: "browser", to: "api" },
        { from: "api", to: "db" },
        { from: "api", to: "redis" },
        { from: "redis", to: "worker", dashed: true },
        { from: "worker", to: "db", dashed: true },
      ],
    },
  },
  {
    id: "taskboard",
    name: "Taskboard",
    summary: "A shared kanban board. Move a card and everyone else on the board sees it move.",
    stack: "FastAPI, Next.js, PostgreSQL, WebSockets, Docker",
    repo: `${GITHUB_URL}/taskboard`,
    // No live link: the demo's database is gone, so its API can't start.
    // Add `live: "https://taskboard-jade-nine.vercel.app"` once it's back.
    proof: [
      ["API endpoints", "17"],
      ["Live event types", "7"],
      ["Roles", "owner, editor, viewer"],
    ],
    diagram: {
      note: "Dashed: live updates over a WebSocket.",
      nodes: [
        { id: "browser", label: "Browser", role: "every open board", x: 85, y: 105 },
        { id: "web", label: "Next.js", role: "the interface", x: 360, y: 45 },
        { id: "api", label: "FastAPI", role: "rules and events", x: 620, y: 105 },
        { id: "db", label: "PostgreSQL", role: "boards and cards", x: 870, y: 105 },
      ],
      edges: [
        { from: "browser", to: "web" },
        { from: "web", to: "api" },
        { from: "api", to: "browser", dashed: true },
        { from: "api", to: "db" },
      ],
    },
  },
  {
    id: "fantasy-tool",
    name: "Fantasy football toolkit",
    summary:
      "Draft board, trade analyzer, waiver rankings and a weekly lineup optimizer, synced with your Sleeper league.",
    stack: "Next.js, TypeScript, FastAPI, Socket.IO",
    repo: `${GITHUB_URL}/fantasy-tool`,
    live: "https://fantasy-tool-chris-prempehs-projects.vercel.app/draftboard",
    proof: [
      ["API endpoints", "35"],
      ["Data sources", "Sleeper, ESPN"],
    ],
    diagram: {
      note: "Dashed: draft picks over a WebSocket.",
      nodes: [
        { id: "browser", label: "Browser", role: "draft room", x: 85, y: 105 },
        { id: "web", label: "Next.js", role: "the interface", x: 330, y: 45 },
        { id: "api", label: "FastAPI", role: "merges and caches", x: 590, y: 105 },
        { id: "sleeper", label: "Sleeper API", role: "players and leagues", x: 870, y: 45 },
        { id: "espn", label: "ESPN API", role: "public leagues", x: 870, y: 165 },
      ],
      edges: [
        { from: "browser", to: "web" },
        { from: "web", to: "api" },
        { from: "api", to: "browser", dashed: true },
        { from: "api", to: "sleeper" },
        { from: "api", to: "espn" },
      ],
    },
  },
];

export const SMALL_PROJECTS = [
  {
    name: "Habitual-Habits",
    repo: `${GITHUB_URL}/Habitual-Habits`,
    summary: "Habit tracking API with sign-in and streaks. FastAPI, SQLAlchemy.",
  },
  {
    name: "sports-etl",
    repo: `${GITHUB_URL}/sports-etl`,
    summary: "Pulls NFL stats from ESPN, scores them and loads PostgreSQL.",
  },
  {
    name: "gh-stats",
    repo: `${GITHUB_URL}/gh-stats`,
    summary: "GitHub profiles in your terminal, with side-by-side comparison.",
  },
] as const;

/** Repos on the test board. `tests` is the size of each repo's suite. */
export const TESTED_REPOS = [
  { repo: "lineup-optimizer", language: "C++", tests: 34 },
  { repo: "season-sim", language: "Java", tests: 35 },
  { repo: "taskboard", language: "Python", tests: 16 },
  { repo: "url-shortener", language: "Python", tests: 16 },
  { repo: "Habitual-Habits", language: "Python", tests: 16 },
  { repo: "sports-etl", language: "Python", tests: 15 },
  { repo: "gh-stats", language: "Python", tests: 10 },
] as const;
