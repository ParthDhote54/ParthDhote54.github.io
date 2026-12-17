import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { portfolio } from "../services/content";
export default function Engineering() {
  return (
    <main id="main" className="page">
      <header className="article-header">
        <p className="eyebrow">ENGINEERING / CAPABILITIES & PRACTICE</p>
        <h1>
          Tools are choices.
          <br />
          <span>Outcomes are the point.</span>
        </h1>
        <p className="article-deck">
          What I’ve built, how I reason about it, and where you can inspect the
          implementation.
        </p>
      </header>
      <div className="capabilities">
        {portfolio.skills.map((s, i) => (
          <article key={s.name}>
            <span className="mono">0{i + 1}</span>
            <div>
              <h2>{s.name}</h2>
              <p>{s.description}</p>
              <div className="tags">
                {s.technologies.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <Link to={`/work/${s.project}`}>
              <span className="eyebrow">DEMONSTRATED IN PROJECT</span>
              {s.proof}
              <ArrowUpRight size={18} />
            </Link>
          </article>
        ))}
      </div>
      <section className="section learning">
        <p className="eyebrow">CURRENT LEARNING DIRECTION</p>
        <h2>
          Deeper failure analysis.
          <br />
          More useful AI evaluation.
        </h2>
        <p>
          I’m focused on transaction boundaries, recovery under concurrency, and
          evaluating AI decisions against explicit requirements. The project
          notes distinguish implemented behavior from future work; there are no
          proficiency ratings here.
        </p>
      </section>
    </main>
  );
}
