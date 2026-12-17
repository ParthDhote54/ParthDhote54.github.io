import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { portfolio } from "../services/content";
import Architecture from "../components/Architecture";
export default function CaseStudy() {
  const { slug } = useParams();
  const project = portfolio.projects.find((p) => p.slug === slug);
  if (!project)
    return (
      <main id="main" className="page">
        <h1>Project not found.</h1>
        <Link to="/">Return home</Link>
      </main>
    );
  return (
    <main id="main" className="page case-study">
      <Link className="text-link" to="/#work">
        <ArrowLeft size={15} /> Selected work
      </Link>
      <header className="article-header">
        <p className="eyebrow">
          {project.category} / INDEPENDENT ENGINEERING PROJECT
        </p>
        <h1>{project.name}</h1>
        <p className="article-deck">{project.tagline}</p>
        <p>{project.summary}</p>
        <div className="tags">
          {project.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="article-links">
          {project.repository ? (
            <a className="button" href={project.repository}>
              Source repository <ArrowUpRight size={15} />
            </a>
          ) : (
            <a
              className="button"
              href={`mailto:${portfolio.profile.email}?subject=${project.name}%20source%20request`}
            >
              Request source access <ArrowUpRight size={15} />
            </a>
          )}
          <a className="text-link" href={project.evidence}>
            Read evidence report <ArrowUpRight size={15} />
          </a>
          {project.demo && (
            <a className="text-link" href={project.demo}>
              Watch recorded demo <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </header>
      <div className="case-summary">
        <div>
          <span className="mono">THE ENGINEERING CONTRIBUTION</span>
          <p>{project.contribution}</p>
        </div>
        <div>
          <strong>{project.result}</strong>
          <small>{project.resultLabel}</small>
        </div>
      </div>
      <div className="article-layout">
        <aside>
          <nav aria-label="Case study contents">
            <p className="mono">ON THIS PAGE</p>
            {project.sections.map((s, i) => (
              <a href={`#section-${i}`} key={s.title}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </a>
            ))}
          </nav>
        </aside>
        <article>
          {project.sections.map((s, i) => (
            <section
              id={`section-${i}`}
              key={s.title}
              className="article-section"
            >
              <p className="eyebrow">
                {String(i + 1).padStart(2, "0")} / ENGINEERING NOTES
              </p>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {i === 4 && (
                <Architecture nodes={project.nodes} kind={project.slug} />
              )}{" "}
              {i === 12 && (
                <figure>
                  <a href={project.image}>
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      width={project.imageWidth}
                      height={project.imageHeight}
                      loading="lazy"
                    />
                  </a>
                  <figcaption>
                    Actual project capture ·{" "}
                    {project.slug === "webhook-reliability"
                      ? "isolated Stripe sandbox drill"
                      : "synthetic demonstration"}
                    . Select to inspect full size.
                  </figcaption>
                </figure>
              )}
            </section>
          ))}
          <div className="next-project">
            <span className="eyebrow">CONTINUE EXPLORING</span>
            {portfolio.projects
              .filter((p) => p.slug !== slug)
              .map((p) => (
                <Link to={`/work/${p.slug}`} key={p.slug}>
                  {p.name}
                  <ArrowRight size={20} />
                </Link>
              ))}
          </div>
        </article>
      </div>
    </main>
  );
}
