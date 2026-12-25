import Image from "next/image";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH, TOUCHLINE_URL } from "@/lib/os/links";
import { Icon, roles } from "./Kit";
import Board from "./Board";

export function Hero() {
  return (
    <section className="stadium" aria-label="Introduction">
      <Image priority src="/stadium.webp" fill alt="" sizes="100vw" unoptimized />
      <div className="wrap">
        <p className="location">
          <span />
          Open to work <i /> Dallas–Fort Worth, TX
        </p>
        <h1>
          Software that
          <br />
          holds up on
          <br />
          <em>match day.</em>
        </h1>
        <p className="story">
          I build software and run video review systems for MLS. At the 2026 FIFA World Cup, I supported the
          stadium network for media and broadcast crews.
        </p>
        <div className="moves">
          <a className="btn primary" href="#experience">
            View experience <Icon name="down" />
          </a>
          <a className="btn" href="#work">
            Explore projects <Icon name="arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}
export function Pathways() {
  return (
    <nav className="tracks" aria-label="Areas of expertise">
      <div className="wrap">
        {roles.map((r) => (
          <a href={"#" + r.id} key={r.id}>
            <Icon name={r.icon} size={23} />
            {r.name}
            <Icon name="down" size={17} />
          </a>
        ))}
      </div>
    </nav>
  );
}
export function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2>Experience</h2>
        <div className="job-pair">
          <article>
            <div className="job-top">
              <Icon name="video" size={24} />
              <span>Oct 2024 – Present</span>
            </div>
            <h3>Sportec Solutions AG</h3>
            <strong>VAR Technical Manager</strong>
            <p>
              I operate the video assistant referee systems behind live MLS matches. Before kickoff, I check
              for latency and hardware faults. During play, I adjust camera feeds on remote Linux servers.
            </p>
            <div className="record">
              <b>100%</b> VAR uptime during matches
            </div>
          </article>
          <article>
            <div className="job-top">
              <Icon name="network" size={24} />
              <span>Jun – Jul 2026</span>
            </div>
            <h3>FIFA World Cup 2026</h3>
            <strong>Network Technician</strong>
            <p>
              At AT&amp;T Stadium in Arlington, I tested and maintained the media tribune network. I handled
              support tickets for journalists and broadcast crews and stayed on site during matches.
            </p>
            <div className="record">
              <b>100%</b> media tribune network uptime
            </div>
          </article>
        </div>
        <details className="history">
          <summary>Earlier experience</summary>
          <h3>GardaWorld · Security Officer</h3>
          <p>
            Mar 2023 – Aug 2024. I monitored CCTV feeds and documented incidents for theft and liability
            claims.
          </p>
          <h3>Amazon · Data Entry Operator</h3>
          <p>
            Jan 2021 – Jan 2023. I built Tableau dashboards that helped cut document retrieval time by 15%.
          </p>
        </details>
      </div>
    </section>
  );
}
export function Touchline() {
  return (
    <article id="project-touchline">
      <div className="feature">
        <div>
          <p className="meta">Featured project</p>
          <h3>Touchline</h3>
          <p>A tactics board for coaches who need to show a run, pause it and explain what happens next.</p>
          <p>
            I built Touchline for iPhone and iPad. Coaches can put together a starting XI, animate a play and
            plan a full practice, even when the field has no signal.
          </p>
          <div className="moves">
            <a href="#play-demo" className="btn primary">
              Try a play <Icon name="down" />
            </a>
            <a className="plain" href={TOUCHLINE_URL} target="_blank" rel="noreferrer">
              Open app <Icon name="out" />
            </a>
          </div>
        </div>
        <a href={TOUCHLINE_URL} target="_blank" rel="noreferrer" aria-label="Open Touchline in a new tab">
          <Image
            src="/touch.webp"
            width={1593}
            height={1148}
            alt="Touchline editor with an 11-a-side play and a library of drills"
            unoptimized
          />
        </a>
      </div>
      <div id="playbook" className="playbook">
        <Board />
        <div>
          <p className="meta">Case study / Touchline</p>
          <h3>How do you coach a run with a still image?</h3>
          <p>
            A screenshot shows where the winger ends up. It misses the moment the midfielder gets free. I
            built a sequence editor so a coach can stop at the pass that creates the space.
          </p>
          <h4>From the sideline to the next session</h4>
          <p>
            Each step saves player positions and ball movement. The board draws the transition on a canvas.
            Coaches can present it full screen or share a PNG or animated GIF.
          </p>
          <h4>When the connection drops</h4>
          <p>
            IndexedDB keeps a local copy. When paired devices reconnect, the app flags edits that conflict so
            the coach can choose which version to keep.
          </p>
          <p className="stack">JavaScript, Canvas, IndexedDB, Node.js, Vercel Blob</p>
        </div>
      </div>
    </article>
  );
}
export function Skills() {
  return (
    <section className="section" id="skills">
      <div className="wrap">
        <h2>Technical skills</h2>
        {roles.map((r) => (
          <article className="skill" id={r.id} key={r.name}>
            <h3>
              <Icon name={r.icon} size={22} />
              {r.name}
            </h3>
            <p>{r.skills}</p>
            <a
              className="plain"
              href={"/resumes/" + r.id + ".pdf"}
              target="_blank"
              rel="noreferrer"
              aria-label={r.name + " resume PDF"}
            >
              Resume PDF <Icon name="out" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Credentials() {
  return (
    <section className="section" id="education">
      <div className="wrap">
        <h2>Education &amp; certifications</h2>
        <div className="credentials">
          <div>
            <h3>B.S. in Computer Science</h3>
            <p>Southern New Hampshire University, May 2026</p>
            <p>Software Engineering concentration · 3.6 GPA</p>
          </div>
          <div>
            <h3>Salesforce</h3>
            <p>Certified Advanced Administrator</p>
            <p>Certified Platform Developer I</p>
          </div>
        </div>
      </div>
    </section>
  );
}
export function ContactLinks() {
  return (
    <div className="direct">
      <h2>Get in touch</h2>
      <p>Based in Dallas–Fort Worth and open to software engineering, sports technology and IT roles.</p>
      <a href={"mailto:" + EMAIL} className="plain">
        <Icon name="mail" />
        {EMAIL}
      </a>
      <div className="profiles">
        <a href={RESUME_PATH} target="_blank" rel="noreferrer">
          Full resume <Icon name="out" />
        </a>
        <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">
          LinkedIn <Icon name="out" />
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub <Icon name="out" />
        </a>
      </div>
    </div>
  );
}
