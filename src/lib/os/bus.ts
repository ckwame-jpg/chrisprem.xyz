import type { ProjectId } from "./projects";

/** Lets the terminal and command bar talk to the Work section. */
type Listener = (project: ProjectId) => void;

const listeners = new Set<Listener>();

export function onOpenProject(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Scrolls to a project and, if it has a diagram, opens it. */
export function openProject(project: ProjectId): void {
  listeners.forEach((fn) => fn(project));
  document.getElementById(`project-${project}`)?.scrollIntoView({ block: "start" });
}
