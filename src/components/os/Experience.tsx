const JOBS = [
  {
    when: "Jun – Jul 2026",
    title: "Network Technician",
    where: "at the FIFA World Cup 2026, AT&T Stadium",
    what: "Kept the media tribune network at 100% uptime through the tournament. Worked support tickets from media and broadcast staff, and stood by live during matches.",
  },
  {
    when: "Oct 2024 – Present",
    title: "VAR Technical Manager",
    where: "at Sportec Solutions",
    what: "Operate video services for MLS and other competitions from a central control center. Administer Linux servers in the stadiums over the command line, and catch network and hardware faults before broadcast.",
  },
  {
    when: "Jan 2021 – Jan 2023",
    title: "Data Entry Operator",
    where: "at Amazon",
    what: "Built Tableau dashboards that cut document retrieval time 15%.",
  },
  {
    when: "Graduated May 2026",
    title: "BS in Computer Science",
    where: "from Southern New Hampshire University",
    what: "Software engineering concentration, 3.6 GPA.",
  },
];

export default function Experience() {
  return (
    <ol className="jobs">
      {JOBS.map((job) => (
        <li key={job.title}>
          <p className="when">{job.when}</p>
          <div>
            <h3>
              {job.title} <span>{job.where}</span>
            </h3>
            <p>{job.what}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
