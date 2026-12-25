export const roles = [
  {
    name: "Software engineering",
    id: "software-engineering",
    icon: "code",
    skills: "Python, C++, Java, TypeScript, React, Next.js, FastAPI, PostgreSQL and Redis.",
  },
  {
    name: "Sports technology",
    id: "sports-technology",
    icon: "video",
    skills: "VAR operations, camera configuration, video feed alignment and pre-match checks.",
  },
  {
    name: "IT & networking",
    id: "it-networking",
    icon: "network",
    skills: "Linux, NVIDIA Jetson, Windows, SSH, VNC, Docker and live incident response.",
  },
] as const;

const strokes = {
  code: "m7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18",
  network: "M9 2h6v5H9zM2 17h6v5H2zM16 17h6v5h-6zM12 7v5m-7 5v-5h14v5",
  video: "M3 4h18v14H3zM8 22h8M12 18v4M10 8l5 3-5 3z",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16m-7-7 7 7 7-7",
  out: "M5 19 19 5M6 5h13v13",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5",
  chevron: "m6 9 6 6 6-6",
  menu: "M3 7h18M3 17h18",
  close: "M5 5l14 14M19 5 5 19",
  mail: "M2 4h20v16H2zM2 5l10 8L22 5",
};
export function Icon({ name, size = 18 }: { name: keyof typeof strokes; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={strokes[name]} />
    </svg>
  );
}
export function Mark() {
  return (
    <svg
      viewBox="0 0 50 32"
      aria-hidden="true"
      width="43"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="5.4"
    >
      <path d="M24 5H15a11 11 0 0 0 0 22h4L25 5h13a7 7 0 0 1 0 14H27" />
    </svg>
  );
}
