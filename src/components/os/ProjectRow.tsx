"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { onOpenProject } from "@/lib/os/bus";
import type { Diagram, DiagramNode, Project } from "@/lib/os/projects";

const BOX = { width: 150, height: 58 };
const GAP = 3;

/** Where a line from `from` towards `to` leaves the box around `from`. */
function edgePoint(from: DiagramNode, to: DiagramNode): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const t = Math.min(
    dx ? (BOX.width / 2 + GAP) / Math.abs(dx) : Infinity,
    dy ? (BOX.height / 2 + GAP) / Math.abs(dy) : Infinity,
  );
  return `${(from.x + dx * t).toFixed(1)} ${(from.y + dy * t).toFixed(1)}`;
}

function describe(diagram: Diagram): string {
  const label = (id: string) => diagram.nodes.find((n) => n.id === id)?.label ?? id;
  return diagram.edges.map((e) => `${label(e.from)} to ${label(e.to)}`).join(", ");
}

function ProjectDiagram({ diagram, id }: { diagram: Diagram; id: string }) {
  const node = (nodeId: string) => diagram.nodes.find((n) => n.id === nodeId);
  const bottom = Math.max(...diagram.nodes.map((n) => n.y)) + BOX.height / 2 + 6;
  return (
    <div className="panel diagram" id={id}>
      <div className="diagram-scroll" tabIndex={0} role="group" aria-label="Diagram">
        <svg viewBox={`0 0 955 ${bottom}`} role="img" aria-label={`Connections: ${describe(diagram)}.`}>
          {diagram.edges.map((edge) => {
            const from = node(edge.from);
            const to = node(edge.to);
            if (!from || !to) return null;
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                className={edge.dashed ? "dashed" : undefined}
                d={`M${edgePoint(from, to)}L${edgePoint(to, from)}`}
              />
            );
          })}
          {diagram.nodes.map((n) => (
            <g key={n.id}>
              <rect
                x={n.x - BOX.width / 2}
                y={n.y - BOX.height / 2}
                width={BOX.width}
                height={BOX.height}
                rx={8}
              />
              <text x={n.x} y={n.y - 3}>
                {n.label}
              </text>
              <text className="role" x={n.x} y={n.y + 16}>
                {n.role}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p>{diagram.note}</p>
    </div>
  );
}

export default function ProjectRow({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const diagramId = useId();

  useEffect(
    () =>
      onOpenProject((id) => {
        if (id === project.id) setOpen(true);
      }),
    [project.id],
  );

  return (
    <article className="project" id={`project-${project.id}`}>
      <div>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>
        <p className="stack">{project.stack}</p>
        <div className="acts">
          {project.live && (
            <a className="link" href={project.live} target="_blank" rel="noopener noreferrer">
              Live demo
            </a>
          )}
          <a
            className="link"
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Source for ${project.name}`}
          >
            Source
          </a>
          {project.diagram && (
            <button
              type="button"
              className="link"
              aria-expanded={open}
              aria-controls={diagramId}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Hide the diagram" : "Show the diagram"}
            </button>
          )}
        </div>
      </div>
      <div className="project-proof">
        {project.id === "fantasy-tool" && (
          <a href={project.live} target="_blank" rel="noreferrer">
            <Image
              src="/draft.webp"
              width={1593}
              height={1148}
              alt="Fantasy football draft board and league settings"
              unoptimized
            />
          </a>
        )}
        <dl className="proof">
          {project.proof.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {project.diagram && open && <ProjectDiagram diagram={project.diagram} id={diagramId} />}
    </article>
  );
}
