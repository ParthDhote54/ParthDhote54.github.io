import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Download } from "lucide-react";
import { STATIC_RESUME_URL, api, portfolio } from "../services/content";
export default function About() {
  const resume = useQuery({
    queryKey: ["resume"],
    queryFn: () => api<{ available: boolean; downloadUrl: string }>("resume"),
  });
  return (
    <main id="main" className="page about-page">
      <header className="article-header">
        <p className="eyebrow">ABOUT / PARTH DILIP DHOTE</p>
        <h1>
          I like understanding
          <br />
          <span>why things break.</span>
        </h1>
        <p className="article-deck">
          And building the boundaries that help them recover.
        </p>
      </header>
      <div className="about-layout">
        <div className="about-monogram" aria-hidden="true">
          pd<span>.</span>
          <small className="mono">ENGINEER / STUDENT / BUILDER</small>
        </div>
        <div>
          <h2>
            Backend engineering.
            <br />
            Applied AI. Real constraints.
          </h2>
          <p>
            I’m studying Computer Science and Engineering at the Indian
            Institute of Information Technology, Bhopal, with graduation
            expected in May 2027.
          </p>
          <p>
            I’m drawn to problems where a successful response is only part of
            the story: financial workflows that preserve exact amounts, payment
            handlers that survive a crash, and recommendations that respect
            mandatory requirements.
          </p>
          <p>
            My approach is to make assumptions explicit, isolate a failing
            scenario, and look for the smallest change that preserves the
            system’s invariants. I value clear abstractions and tests that
            challenge the behavior.
          </p>
          <p>
            Open source is an opportunity to work within someone else’s
            constraints, explain a change precisely, and respond to review. My
            db-scheduler contribution is submitted and currently open.
          </p>
          <p>
            I’m seeking early-career software engineering, backend, forward
            deployed, and applied AI opportunities where I can work closely with
            an experienced team and own useful problems.
          </p>
          <div className="profile-facts">
            <div>
              <span className="mono">EDUCATION</span>
              <strong>B.Tech · CSE</strong>
              <small>IIIT Bhopal · Expected May 2027</small>
            </div>
            <div>
              <span className="mono">FOCUS</span>
              <strong>Backend & applied AI</strong>
              <small>Reliability, consistency, evidence</small>
            </div>
          </div>
          <section id="resume">
            <p className="eyebrow">RESUME & PROFESSIONAL LINKS</p>
            <h2>Keep the conversation going.</h2>
            <p>
              {resume.data?.available !== false
                ? "Download my current resume."
                : "My resume is available on request. Send me a note with the role you have in mind."}
            </p>
            <div className="article-links">
              {resume.data?.available !== false ? (
                <a
                  className="button primary"
                  href={STATIC_RESUME_URL}
                  download="Parth-Dhote-Resume.pdf"
                >
                  <Download size={16} /> Download resume
                </a>
              ) : resume.isError ? (
                <a
                  className="button primary"
                  href={STATIC_RESUME_URL}
                  download="Parth-Dhote-Resume.pdf"
                >
                  <Download size={16} /> Download resume
                </a>
              ) : (
                <a
                  className="button primary"
                  href="mailto:parthdhote54@gmail.com?subject=Resume%20request"
                >
                  Request resume <ArrowUpRight size={16} />
                </a>
              )}
              <a className="text-link" href={portfolio.profile.linkedin}>
                LinkedIn <ArrowUpRight size={15} />
              </a>
              <a className="text-link" href={portfolio.profile.github}>
                GitHub <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
