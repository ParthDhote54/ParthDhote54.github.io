import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Code2,
  GitBranch,
  Layers,
  Sparkles,
  Trophy,
} from "lucide-react";
import { portfolio } from "../services/content";
import {
  CodeforcesProgressionChart,
  CodolioPercentileChart,
  EvidenceViewer,
  HeatmapEvidenceCard,
} from "../components/CodingVisuals";

export default function CodingJourney() {
  const { snapshot, descriptors, connectedPlatforms, profiles, codeforces } =
    portfolio.coding;

  const platformMetrics = [
    {
      icon: Code2,
      label: "LeetCode · #1 Platform",
      value: "2,202",
      unit: "submissions",
      note: "Submission count in 2026 Rewind snapshot (not unique problems solved).",
      url: profiles.find((p) => p.platform === "LeetCode")?.url,
    },
    {
      icon: Trophy,
      label: "Contests · All platforms",
      value: "16",
      unit: "rated / tracked contests",
      note: "Includes verified Codeforces rounds reaching Specialist (1459).",
      url: profiles.find((p) => p.platform === "Codeforces")?.url,
    },
    {
      icon: GitBranch,
      label: "GitHub · 2026 Rewind",
      value: "120",
      unit: "contributions",
      note: "Contributions reported in the Codolio 2026 Rewind snapshot (not commits).",
      url: profiles.find((p) => p.platform === "GitHub")?.url,
    },
    {
      icon: Award,
      label: "Platform badges",
      value: "12",
      unit: "badges earned",
      note: "Monthly consistency and milestone badges recorded in 2026 Rewind.",
      url: snapshot.profileUrl,
    },
  ];

  const headlineAchievements = [
    {
      label: "CODOLIO RANKING",
      value: "Top 4%",
      detail: `C-Score 786 · @${snapshot.username}`,
    },
    {
      label: "ACTIVE DAYS",
      value: "311",
      detail: "2026 Rewind snapshot",
    },
    {
      label: "DAY STREAK",
      value: "206",
      detail: "Saturday power day",
    },
    {
      label: "CODEFORCES GROWTH",
      value: `+${codeforces.growth2026}`,
      detail: `Peak ${codeforces.peakRating} · ${codeforces.rank}`,
    },
  ];

  return (
    <main id="main" className="page coding-page">
      <div className="coding-top-bar">
        <Link className="text-link" to="/#coding">
          <ArrowLeft size={15} /> Back to overview
        </Link>
        <span className="mono coding-snapshot-pill">
          SNAPSHOT · {snapshot.capturedAt}
        </span>
      </div>

      <header className="article-header coding-hero-compact">
        <p className="eyebrow">CODING JOURNEY / DISCIPLINE & PROBLEM SOLVING</p>
        <div className="coding-hero-split">
          <div>
            <h1>
              Consistency, competition,
              <br />
              <span>and measurable growth.</span>
            </h1>
            <p className="article-deck">
              Daily algorithmic practice sharpens complexity reasoning,
              edge-case discipline, and composure under pressure—habits that
              carry directly into backend systems and failure recovery design.
            </p>
          </div>
          <div className="coding-hero-links">
            {profiles.map((profile) => (
              <a
                key={profile.platform}
                className={
                  profile.platform === "Codolio" ? "button primary" : "button"
                }
                href={profile.url}
                target="_blank"
                rel="noreferrer"
              >
                {profile.platform} · {profile.handle}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      </header>

      <section
        className="coding-kpi-grid coding-hero-kpis"
        aria-label="Key coding achievements"
      >
        {headlineAchievements.map((item) => (
          <article className="coding-kpi-card" key={item.label}>
            <span className="mono">{item.label}</span>
            <strong>{item.value}</strong>
            <small>{item.detail}</small>
          </article>
        ))}
      </section>

      <p className="coding-scope-banner">
        <strong>Snapshot scope:</strong> {snapshot.scopeNote}
      </p>

      <section
        className="coding-dashboard-grid"
        aria-label="Primary coding visualizations"
      >
        <div className="coding-span-5">
          <CodolioPercentileChart />
        </div>
        <div className="coding-span-7">
          <HeatmapEvidenceCard />
        </div>
      </section>

      <section className="section coding-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / RATING PROGRESSION</p>
            <h2>Verified Codeforces trajectory.</h2>
          </div>
          <p>
            {codeforces.contests.length} rated contests verified via{" "}
            {codeforces.source} ({codeforces.verifiedAt}). Select or tab through
            any contest node to inspect exact rank and delta.
          </p>
        </div>
        <CodeforcesProgressionChart />
      </section>

      <section className="section coding-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 / PEAK & PLATFORM ACTIVITY</p>
            <h2>Separate metrics, clearly scoped.</h2>
          </div>
          <p>
            Submissions, contests, contributions, and badges measure different
            work and are intentionally displayed on separate scales.
          </p>
        </div>

        <div className="coding-activity-layout">
          <article className="peak-milestone-card">
            <span className="mono">
              PEAK ACTIVITY DAY · CODOLIO 2026 REWIND
            </span>
            <div className="peak-date-row">
              <strong>September 17</strong>
              <span className="peak-count">56 submissions</span>
            </div>
            <div className="peak-pulse" aria-hidden="true">
              <span />
              <span />
              <span />
              <span className="peak-bar-max" />
              <span />
              <span />
            </div>
            <p>
              Highest single-day submission volume captured in the{" "}
              {snapshot.capturedAt} snapshot.
            </p>
          </article>

          <div className="platform-metrics-grid">
            {platformMetrics.map((metric) => (
              <article key={metric.label} className="platform-metric-card">
                <div className="coding-kpi-top">
                  <metric.icon size={16} />
                  <span className="mono">{metric.label.toUpperCase()}</span>
                </div>
                <div className="platform-metric-value">
                  <strong>{metric.value}</strong>
                  <span>{metric.unit}</span>
                </div>
                <p>{metric.note}</p>
                {metric.url && (
                  <a
                    className="text-link"
                    href={metric.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Verify profile <ArrowUpRight size={13} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>

        <div className="connected-platforms-bar">
          <div className="connected-platforms-label">
            <Layers size={15} />
            <span className="mono">
              CONNECTED PLATFORMS IN CODOLIO SNAPSHOT (
              {connectedPlatforms.length})
            </span>
          </div>
          <div className="tags">
            {connectedPlatforms.map((platform) => (
              <span key={platform}>{platform}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="section coding-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">03 / SNAPSHOT DESCRIPTORS & EVIDENCE</p>
            <h2>Authentic Codolio 2026 Rewind record.</h2>
          </div>
          <p>
            Inspect the original unedited snapshot metrics below or open the
            full-resolution viewer.
          </p>
        </div>

        <aside
          className="descriptors-card"
          aria-label="Codolio generated coding personality and DNA"
        >
          <div className="descriptors-head">
            <Sparkles size={16} />
            <span className="mono">CODOLIO-GENERATED SNAPSHOT DESCRIPTORS</span>
          </div>
          <div className="descriptors-body">
            <div>
              <small className="mono">PERSONALITY</small>
              <strong>{descriptors.personality}</strong>
              <span>{descriptors.personalityTag}</span>
            </div>
            <div>
              <small className="mono">CODING DNA · {descriptors.dnaCode}</small>
              <div className="dna-pills">
                {descriptors.dnaTraits.map((trait) => (
                  <span key={trait.code}>
                    <b>{trait.code}</b> {trait.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="descriptors-disclaimer">{descriptors.source}</p>
        </aside>

        <EvidenceViewer />
      </section>
    </main>
  );
}
