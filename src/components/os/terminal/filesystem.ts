import { TOUCHLINE_URL, EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/os/links";
import { LEAD_PROJECT, PROJECTS, SMALL_PROJECTS } from "@/lib/os/projects";

const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Terminal width that still fits without wrapping on a laptop. */
const WRAP_AT = 68;

function wrapText(text: string): string {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && line.length + word.length + 1 > WRAP_AT) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  lines.push(line);
  return lines.join("\n");
}

/** Project READMEs come from the same data as the Work section. */
const projectFiles: Record<string, string> = {
  "projects/touchline/README.md": `# Touchline
Soccer tactics, practice plans and animated plays for iPhone and iPad.
Live        ${TOUCHLINE_URL}
Try: open touchline`,
  [`projects/${LEAD_PROJECT.id}/README.md`]: `# ${LEAD_PROJECT.name}
${wrapText(LEAD_PROJECT.summary)}

Built with  ${LEAD_PROJECT.stack}
Source      ${bare(LEAD_PROJECT.repo)}`,
};
for (const p of PROJECTS) {
  projectFiles[`projects/${p.id}/README.md`] = [
    `# ${p.id}`,
    wrapText(p.summary),
    "",
    `Built with  ${p.stack}`,
    ...(p.live ? [`Live        ${p.live}`] : []),
    `Source      ${bare(p.repo)}`,
    ...(p.diagram ? ["", `Try: open ${p.id}`] : []),
  ].join("\n");
}
for (const p of SMALL_PROJECTS) {
  projectFiles[`projects/${p.name.toLowerCase()}/README.md`] = `# ${p.name}
${wrapText(p.summary)}

Source      ${bare(p.repo)}`;
}

export const PROJECT_DIRS = Object.keys(projectFiles).map((path) => path.split("/")[1]);

export const FS: Record<string, string> = {
  ...projectFiles,
  "about.md": `# Chris Prempeh
Software engineer in Dallas - Fort Worth, TX.

I operate the video review (VAR) systems behind live MLS matches, and
I worked the stadium network at the 2026 World Cup. I write backends,
algorithms and full-stack apps to the same standard.

BS in Computer Science, Southern New Hampshire University, 2026.
Open to software engineering, sports technology and IT roles.

${EMAIL}
${bare(GITHUB_URL)}
${bare(LINKEDIN_URL)}`,
  "experience.txt": `Jun - Jul 2026        FIFA World Cup 2026   Network Technician
Oct 2024 - Present    Sportec Solutions     VAR Technical Manager
Mar 2023 - Aug 2024   GardaWorld            Security Officer
Jan 2021 - Jan 2023   Amazon                Data Entry Operator
May 2026              SNHU                  BS in Computer Science`,
  "skills.json": `{
  "languages": ["python", "typescript", "javascript", "sql", "java", "c++"],
  "backend":   ["fastapi", "sqlalchemy", "celery", "websockets", "jwt"],
  "frontend":  ["next.js", "react", "tailwind"],
  "data":      ["postgresql", "redis"],
  "infra":     ["docker", "github actions", "linux", "aws s3", "vercel"],
  "operations": ["VAR", "NVIDIA Jetson", "SSH", "VNC", "network support"],
  "testing":   ["pytest", "googletest", "junit"]
}`,
  "certs.json": `{
  "salesforce": [
    "Salesforce Certified Advanced Administrator",
    "Salesforce Certified Platform Developer I"
  ]
}`,
  "contact.json": `{
  "email":    "${EMAIL}",
  "github":   "${bare(GITHUB_URL)}",
  "linkedin": "${bare(LINKEDIN_URL)}",
  "resume":   "chrisprem.xyz/resume.pdf",
  "roles":    "chrisprem.xyz/#skills"
}`,
};

export const HOME_FILES = ["about.md", "experience.txt", "skills.json", "certs.json", "contact.json"];
