import BenchmarkChart from "@/components/os/BenchmarkChart";
import ContactForm from "@/components/os/ContactForm";
import Contributions from "@/components/os/Contributions";
import {
  Hero,
  Pathways,
  Experience,
  Touchline,
  Skills,
  Credentials,
  ContactLinks,
} from "@/components/match/Sections";
import Footer from "@/components/os/Footer";
import ProjectRow from "@/components/os/ProjectRow";
import Header from "@/components/match/Header";
import Terminal from "@/components/os/Terminal";
import TestBoard from "@/components/os/TestBoard";
import VimBar from "@/components/os/VimBar";
import { getContributions, getTestRuns } from "@/lib/os/github";
import { GITHUB_URL } from "@/lib/os/links";
import { LEAD_PROJECT, PROJECTS, SMALL_PROJECTS } from "@/lib/os/projects";

export const metadata = {
  alternates: { canonical: "/" },
};

// Rebuild in the background at most every 15 minutes, so the test board and
// contributions stay current without anyone waiting for them.
export const revalidate = 900;

const CONTRIBUTION_WEEKS = 39;

export default async function Home() {
  const [runs, contributions] = await Promise.all([getTestRuns(), getContributions(CONTRIBUTION_WEEKS)]);

  return (
    <>
      <Header />
      <main className="home match" id="main">
        <Hero />
        <Pathways />
        <Experience />
        <section className="section" id="work">
          <div className="wrap">
            <h2>Projects</h2>
            <Touchline />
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
                  <a
                    className="link"
                    href={LEAD_PROJECT.howItWorks}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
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

        <Skills />
        <section className="section" id="shell">
          <div className="wrap">
            <h2>Engineering playground</h2>
            <div className="sandbox-grid">
              <TestBoard runs={runs} />
              <div className="shell-demo">
                <p>
                  Try <code>open touchline</code> or pick a command below.
                </p>
                <Terminal />
              </div>
            </div>
            {contributions ? (
              <Contributions data={contributions} />
            ) : (
              <a href={GITHUB_URL} className="plain github-fallback">
                View activity on GitHub ↗
              </a>
            )}
            <a href="/playground/latency" className="plain github-fallback">
              Explore the latency globe ↗
            </a>
          </div>
        </section>
        <Credentials />
        <section className="section" id="contact">
          <div className="wrap recruitment">
            <ContactLinks />
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
      <VimBar />
    </>
  );
}
