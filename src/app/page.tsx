import BenchmarkChart from "@/components/os/BenchmarkChart";
import ContactForm from "@/components/os/ContactForm";
import Contributions from "@/components/os/Contributions";
import Experience from "@/components/os/Experience";
import Footer from "@/components/os/Footer";
import HeroSky from "@/components/os/HeroSky";
import ProjectRow from "@/components/os/ProjectRow";
import SiteNav from "@/components/os/SiteNav";
import Terminal from "@/components/os/Terminal";
import TestBoard from "@/components/os/TestBoard";
import VimBar from "@/components/os/VimBar";
import { getContributions, getTestRuns } from "@/lib/os/github";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "@/lib/os/links";
import { LEAD_PROJECT, PROJECTS, SMALL_PROJECTS } from "@/lib/os/projects";

export const metadata = {
  alternates: { canonical: "/" },
};

// Rebuild in the background at most every 15 minutes, so the test board and
// contributions stay current without anyone waiting for them.
export const revalidate = 900;

const CONTRIBUTION_WEEKS = 39;

export default async function Home() {
  const [runs, contributions] = await Promise.all([
    getTestRuns(),
    getContributions(CONTRIBUTION_WEEKS),
  ]);

  return (
    <>
      <SiteNav />
      <main className="home" id="main">
        <div className="hero">
          <HeroSky />
          <div className="wrap">
            <div>
              <p className="role" data-clear>
                Chris Prempeh, software engineer
              </p>
              <h1 data-clear>Software that holds up on match day.</h1>
              <p className="lede" data-clear>
                I operate the video review (VAR) systems behind live MLS matches, and I worked the stadium network at
                the 2026 World Cup. I write backends, algorithms and full-stack apps to the same standard.
              </p>
              <div className="cta" data-clear>
                <a className="btn primary" href={RESUME_PATH} target="_blank" rel="noopener noreferrer">
                  Read my resume
                </a>
                <a className="btn" href={`mailto:${EMAIL}`}>
                  Email me
                </a>
                <a className="link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a className="link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </div>
              <p className="facts" data-clear>
                Dallas–Fort Worth, TX. BS in Computer Science, 2026. Open to backend, full-stack and platform roles.
              </p>
            </div>
            <TestBoard runs={runs} />
          </div>
        </div>

        <section className="section" id="work">
          <div className="wrap">
            <h2>Work</h2>
            <article className="lead" id={`project-${LEAD_PROJECT.id}`}>
              <div className="lead-text">
                <h3>{LEAD_PROJECT.name}</h3>
                <p>{LEAD_PROJECT.summary}</p>
                <p className="stack">{LEAD_PROJECT.stack}</p>
                <div className="acts">
                  <a
                    className="link"
                    href={LEAD_PROJECT.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Source for ${LEAD_PROJECT.name}`}
                  >
                    Source
                  </a>
                  <a className="link" href={LEAD_PROJECT.howItWorks} target="_blank" rel="noopener noreferrer">
                    How it works
                  </a>
                </div>
              </div>
              <BenchmarkChart />
            </article>
            {PROJECTS.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
            <div className="small-projects">
              {SMALL_PROJECTS.map((project) => (
                <div key={project.name}>
                  <a className="link" href={project.repo} target="_blank" rel="noopener noreferrer">
                    {project.name}
                  </a>
                  <p>{project.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="experience">
          <div className="wrap">
            <h2>Experience</h2>
            <Experience />
          </div>
        </section>

        <section className="section" id="shell">
          <div className="wrap">
            <h2>Prefer a terminal?</h2>
            <p className="intro">This one works. Type a command, or try one of these.</p>
            <Terminal />
            {contributions && <Contributions data={contributions} />}
          </div>
        </section>

        <section className="section" id="contact">
          <div className="wrap">
            <h2>Get in touch</h2>
            <p className="intro">This form is a real API call. Fill it in and watch the request build itself.</p>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
      <VimBar />
    </>
  );
}
