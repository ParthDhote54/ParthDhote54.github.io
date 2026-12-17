import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitPullRequest,
  Github,
  Layers,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { STATIC_RESUME_URL, api, portfolio } from "../services/content";
import Architecture from "../components/Architecture";
import CodingSection from "../components/CodingSection";
export default function Home() {
  const status = useQuery({
    queryKey: ["open-source"],
    queryFn: () =>
      api<{
        status?: string;
        contribution?: { status: string };
        checkedAt: string;
      }>("open-source"),
  });
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-top">
          <span className="eyebrow">
            <span className="status-dot" /> OPEN TO INTERNSHIPS & 2027 GRAD
            ROLES
          </span>
          <span className="hero-location mono">IIIT BHOPAL · INDIA</span>
        </div>
        <div>
          <p className="hero-intro">Parth Dhote / Software Engineer</p>
          <h1>
            Built for the real world.
            <br />
            <span>Including the failures.</span>
          </h1>
          <div className="hero-bottom">
            <div>
              <p className="hero-description">
                I build reliable backend systems and evidence-driven AI
                applications. Thoughtful architecture, explicit trade-offs, and
                code that holds up when things go wrong.
              </p>
              <div className="hero-buttons">
                <a className="button primary" href="#work">
                  Explore my work <ArrowRight size={17} />
                </a>
                <a
                  className="text-link"
                  href={STATIC_RESUME_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  View resume <ArrowUpRight size={16} />
                </a>
                <a className="text-link" href={portfolio.profile.github}>
                  GitHub <ArrowUpRight size={16} />
                </a>
                <a className="text-link" href={portfolio.profile.linkedin}>
                  LinkedIn <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
            <div className="hero-note">
              <span className="note-rule" />
              <p>
                Correctness in the details.
                <br />
                Clarity in the decisions.
              </p>
              <span className="mono">JAVA / SPRING BOOT / APPLIED AI</span>
            </div>
          </div>
        </div>
        <Architecture
          hero
          nodes={[
            "Request received",
            "Validate & persist",
            "Commit transaction",
            "Recover safely",
            "Verified outcome",
          ]}
        />
        <div className="hero-foot mono">
          <span>BACKEND ENGINEERING × APPLIED AI</span>
          <a href="#work">
            SCROLL TO EXPLORE <span>↓</span>
          </a>
        </div>
      </section>
      <section id="work" className="section work">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / SELECTED WORK</p>
            <h2>Engineering, with evidence.</h2>
          </div>
          <p>
            Independent projects.
            <br />
            Real constraints. Documented decisions.
          </p>
        </div>
        <div className="project-list">
          {portfolio.projects.map((project) => (
            <article
              className={`project-card project-${project.number}`}
              key={project.slug}
            >
              <div className="project-copy">
                <div className="project-category mono">
                  <span>{project.number}</span>
                  {project.category}
                </div>
                <h3>
                  <Link to={`/work/${project.slug}`}>
                    {project.name} <ArrowUpRight size={22} />
                  </Link>
                </h3>
                <p>{project.summary}</p>
                <div className="project-result">
                  <Check size={15} />
                  <span>
                    <strong>{project.result}</strong>{" "}
                    <small>{project.resultLabel}</small>
                  </span>
                </div>
                <div className="tags">
                  {project.stack.slice(0, 4).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <Link className="case-link" to={`/work/${project.slug}`}>
                  Read the engineering story <ArrowRight size={16} />
                </Link>
                <div className="project-source-links">
                  <a href={project.repository}>
                    Repository <ArrowUpRight size={12} />
                  </a>
                  {project.demo && (
                    <a href={project.demo}>
                      Recorded demo <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
              </div>
              <Link
                to={`/work/${project.slug}`}
                className="project-visual"
                aria-label={`Explore ${project.name} case study`}
              >
                <div className="screenshot-bar">
                  <span />
                  <span />
                  <span />
                  <small className="mono">
                    {project.slug} /{" "}
                    {project.slug === "webhook-reliability"
                      ? "sandbox evidence"
                      : "synthetic workspace"}
                  </small>
                </div>
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  width={project.imageWidth}
                  height={project.imageHeight}
                  loading="lazy"
                />
                <span className="image-label mono">
                  ACTUAL PROJECT CAPTURE <ArrowUpRight size={13} />
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="section principles" id="engineering">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 / HOW I THINK</p>
            <h2>The happy path is just the start.</h2>
          </div>
          <Link className="text-link" to="/engineering">
            Engineering approach <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="principle-grid">
          {[
            {
              icon: ShieldCheck,
              title: "Correctness before complexity.",
              text: "Start with invariants. Let transaction boundaries, constraints, and tests protect what must remain true.",
              foot: "01 / PROTECT THE INVARIANTS",
            },
            {
              icon: Layers,
              title: "Design for the interruption.",
              text: "A retry, a crash, a missing receipt. Make recovery part of the design, with explicit ownership and limits.",
              foot: "02 / EXPECT THE FAILURE",
            },
            {
              icon: Terminal,
              title: "Show the evidence.",
              text: "Keep decisions traceable. Separate a synthetic benchmark from production behavior, and an assertion from a measured result.",
              foot: "03 / MAKE IT VERIFIABLE",
            },
          ].map((item) => (
            <article key={item.title}>
              <item.icon size={23} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <small className="mono">{item.foot}</small>
            </article>
          ))}
        </div>
      </section>
      <CodingSection />
      <section id="open-source" className="section open-source">
        <div>
          <p className="eyebrow">04 / IN THE OPEN</p>
          <h2>
            Better diagnostics.
            <br />
            Fewer blind spots.
          </h2>
          <p>Contributing to the tools behind reliable systems.</p>
        </div>
        <article className="contribution">
          <div className="contribution-top">
            <Github size={23} />
            <span className="mono">kagkarlsson / db-scheduler</span>
            <span className="pr-status">
              <GitPullRequest size={13} />
              {status.data?.contribution?.status ??
                status.data?.status ??
                "open"}
            </span>
          </div>
          <h3>Make unresolved task deletion diagnosable.</h3>
          <p>
            Correlate discovery and cleanup warnings with scheduler identity and
            registered tasks, so configuration mismatches are visible before
            work disappears.
          </p>
          <div className="contribution-footer">
            <span className="mono">
              PR #976 · {status.data?.checkedAt?.slice(0, 10) ?? "2026-12-16"}{" "}
              snapshot
            </span>
            <a href={portfolio.opensource.url}>
              View contribution <ArrowUpRight size={15} />
            </a>
          </div>
          <small>
            Submitted contribution · status above reflects the last successful
            check.
          </small>
        </article>
      </section>
      <section className="section about-preview">
        <p className="eyebrow">05 / THE PERSON BEHIND THE CODE</p>
        <div>
          <h2>
            Curious about the details.
            <br />
            <span>Focused on the outcome.</span>
          </h2>
          <div>
            <p>
              I’m Parth, a Computer Science student at IIIT Bhopal, graduating
              in May 2027. My work sits where backend reliability meets applied
              AI.
            </p>
            <Link className="text-link" to="/about">
              A little more about me <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <section className="closing section">
        <span className="eyebrow">
          <span className="status-dot" /> LET’S BUILD SOMETHING THAT HOLDS UP
        </span>
        <h2>
          Have a hard problem
          <br />
          and a thoughtful team?
        </h2>
        <div>
          <Link to="/contact" className="button primary">
            Let’s talk <ArrowUpRight size={17} />
          </Link>
          <a className="text-link" href="mailto:parthdhote54@gmail.com">
            parthdhote54@gmail.com <ArrowUpRight size={15} />
          </a>
        </div>
        <p>
          Exploring backend, software engineering, and applied AI opportunities.
        </p>
      </section>
    </main>
  );
}
