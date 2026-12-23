import type { RunState, TestRun } from "@/lib/os/github";

const LABEL: Record<RunState, string> = {
  passing: "passing",
  failing: "failing",
  unknown: "see runs",
};

function StateIcon({ state }: { state: RunState }) {
  if (state === "unknown") return null;
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d={state === "passing" ? "M2 7l3 3 6-7" : "M2.5 2.5l8 8M10.5 2.5l-8 8"} />
    </svg>
  );
}

export default function TestBoard({ runs }: { runs: TestRun[] }) {
  return (
    <aside className="panel board" data-clear>
      <h2>Tests, right now</h2>
      <p className="sub">Read from GitHub Actions. Every row links to the run.</p>
      <ul>
        {runs.map((run) => (
          <li key={run.repo}>
            <a href={run.url} target="_blank" rel="noopener noreferrer">
              <span className="name">
                {run.repo}
                <small>{run.language}</small>
              </span>
              <span className="count">{run.tests} tests</span>
              <span className={`state ${run.state}`}>
                <StateIcon state={run.state} />
                {LABEL[run.state]}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
