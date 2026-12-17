import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Flame,
  Trophy,
  TrendingUp,
} from "lucide-react";
import { portfolio } from "../services/content";
import {
  CodeforcesProgressionChart,
  CodolioPercentileChart,
  EvidenceViewer,
} from "./CodingVisuals";

export default function CodingSection() {
  const { snapshot, codeforces, profiles } = portfolio.coding;

  const headlineMetrics = [
    {
      icon: Trophy,
      value: "Top 4%",
      label: "Codolio ranking",
      detail: `C-Score 786 · @${snapshot.username}`,
    },
    {
      icon: Calendar,
      value: "311",
      label: "Active days",
      detail: "2026 Rewind snapshot",
    },
    {
      icon: Flame,
      value: "206",
      label: "Day streak",
      detail: "Saturday power day",
    },
    {
      icon: TrendingUp,
      value: `+${codeforces.growth2026}`,
      label: "Codeforces pts",
      detail: `Peak ${codeforces.peakRating} · ${codeforces.rank}`,
    },
  ];

  return (
    <section id="coding" className="section coding-preview">
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 / PROBLEM SOLVING & CONSISTENCY</p>
          <h2>Algorithmic rigor, practiced daily.</h2>
        </div>
        <p>
          Analytical speed and edge-case discipline complement backend
          architecture—captured in the {snapshot.title} and verified contest
          records.
        </p>
      </div>

      <div className="coding-kpi-grid">
        {headlineMetrics.map((item) => (
          <article className="coding-kpi-card" key={item.label}>
            <div className="coding-kpi-top">
              <item.icon size={16} />
              <span className="mono">{item.label.toUpperCase()}</span>
            </div>
            <strong>{item.value}</strong>
            <small>{item.detail}</small>
          </article>
        ))}
      </div>

      <div className="coding-preview-charts">
        <CodolioPercentileChart compact />
        <CodeforcesProgressionChart compact />
      </div>

      <div className="coding-preview-footer">
        <div className="coding-preview-actions">
          <Link className="case-link" to="/coding-journey">
            Explore coding journey & full charts <ArrowRight size={15} />
          </Link>
          <EvidenceViewer compact />
        </div>

        <div className="coding-profile-links">
          {profiles.slice(0, 3).map((profile) => (
            <a
              key={profile.platform}
              href={profile.url}
              target="_blank"
              rel="noreferrer"
            >
              {profile.platform} <ArrowUpRight size={12} />
            </a>
          ))}
        </div>
      </div>

      <p className="coding-source-note mono">
        SOURCE: {snapshot.title.toUpperCase()} (@{snapshot.username}, CAPTURED{" "}
        {snapshot.capturedAt}) & CODEFORCES API ({codeforces.handle}) ·
        SNAPSHOT, NOT A LIVE FEED
      </p>
    </section>
  );
}
