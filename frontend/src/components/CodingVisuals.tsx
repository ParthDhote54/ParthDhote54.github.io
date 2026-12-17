import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Expand, Info, X } from "lucide-react";
import { CodeforcesContest, portfolio } from "../services/content";

export function CodolioPercentileChart({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = useId();
  const { snapshot } = portfolio.coding;

  // Bell-like percentile distribution curve (x: 0..420, baseline y: 112)
  const curveAreaPath =
    "M 16 112 C 62 112, 92 98, 134 64 C 174 31, 206 20, 232 22 C 260 25, 294 52, 338 88 C 362 104, 384 110, 404 112 Z";
  const curveLinePath =
    "M 16 112 C 62 112, 92 98, 134 64 C 174 31, 206 20, 232 22 C 260 25, 294 52, 338 88 C 362 104, 384 110, 404 112";
  // Top 4% shaded region (rightmost 4% of 16..404 -> x = 388.5..404)
  const top4ClipId = useId();

  return (
    <div className={compact ? "coding-viz compact" : "coding-viz"}>
      <div className="coding-viz-head">
        <div>
          <span className="mono">CODOLIO RANKING · SNAPSHOT</span>
          {!compact && (
            <div className="coding-viz-kpi">
              <strong>Top 4%</strong>
              <span>C-Score 786 · @{snapshot.username}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          className="viz-info-btn"
          aria-expanded={showDetails}
          aria-controls={detailsId}
          onClick={() => setShowDetails((prev) => !prev)}
        >
          <Info size={14} />
          <span>Scope</span>
        </button>
      </div>

      <svg
        viewBox="0 0 420 140"
        className="percentile-svg"
        role="img"
        aria-label="Codolio ranking percentile visualization highlighting the Top 4% position (96th percentile and above) with a C-Score of 786 from the 2026 Rewind snapshot."
      >
        <defs>
          <clipPath id={top4ClipId}>
            <rect x="378" y="0" width="32" height="120" />
          </clipPath>
        </defs>
        <line x1="16" y1="112" x2="404" y2="112" className="chart-axis" />
        <path d={curveAreaPath} className="percentile-area" />
        <path
          d={curveAreaPath}
          clipPath={`url(#${top4ClipId})`}
          className="percentile-top-zone"
        />
        <path d={curveLinePath} className="percentile-line" />
        <line
          x1="378"
          y1="26"
          x2="378"
          y2="112"
          className="percentile-marker-line"
        />
        <circle cx="378" cy="107" r="5" className="percentile-marker-dot" />
        <rect
          x="306"
          y="14"
          width="98"
          height="24"
          rx="3"
          className="chart-badge-bg"
        />
        <text x="355" y="30" textAnchor="middle" className="chart-badge-text">
          TOP 4% · 786
        </text>
        <text x="16" y="130" className="chart-tick">
          0th %ile
        </text>
        <text x="210" y="130" textAnchor="middle" className="chart-tick">
          50th %ile
        </text>
        <text x="404" y="130" textAnchor="end" className="chart-tick-accent">
          96th+ (Top 4%)
        </text>
      </svg>

      {showDetails && (
        <p id={detailsId} className="viz-scope-note">
          Top 4% reflects Parth’s Codolio platform percentile (C-Score 786) in
          the {snapshot.capturedAt} Rewind snapshot, not a global competitive
          programming rank.
        </p>
      )}
    </div>
  );
}

export function CodeforcesProgressionChart({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { codeforces } = portfolio.coding;
  const contests = codeforces.contests;
  const [activeIndex, setActiveIndex] = useState(contests.length - 1);
  const active: CodeforcesContest =
    contests[activeIndex] ?? contests[contests.length - 1];

  const width = 640;
  const height = compact ? 165 : 230;
  const padLeft = compact ? 36 : 44;
  const padRight = 22;
  const padTop = compact ? 18 : 26;
  const padBottom = compact ? 26 : 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const minR = 200;
  const maxR = 1600;

  const toX = (idx: number) =>
    padLeft + (idx / Math.max(1, contests.length - 1)) * plotW;
  const toY = (rating: number) =>
    padTop + ((maxR - rating) / (maxR - minR)) * plotH;

  const fullPoints = contests.map(
    (c, idx) => `${toX(idx).toFixed(1)},${toY(c.newRating).toFixed(1)}`,
  );
  const fullLine = `M ${fullPoints.join(" L ")}`;
  const fullArea = `${fullLine} L ${toX(contests.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)} L ${toX(0).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`;

  // 2026 segment starts from last 2025 contest (index 13: 1194) through 2026 contests
  const first2026Idx = Math.max(
    1,
    contests.findIndex((c) => c.is2026),
  );
  const surgeSegment = contests
    .slice(first2026Idx - 1)
    .map(
      (c, offset) =>
        `${toX(first2026Idx - 1 + offset).toFixed(1)},${toY(c.newRating).toFixed(1)}`,
    );
  const surgePath = `M ${surgeSegment.join(" L ")}`;

  const pupilY = toY(1200);
  const specialistY = toY(1400);
  const selectPrevious = () => setActiveIndex((prev) => Math.max(0, prev - 1));
  const selectNext = () =>
    setActiveIndex((prev) => Math.min(contests.length - 1, prev + 1));

  return (
    <div className={compact ? "coding-viz compact" : "coding-viz"}>
      <div className="coding-viz-head">
        <div>
          <span className="mono">
            CODEFORCES PROGRESSION · {codeforces.handle.toUpperCase()}
          </span>
          {!compact && (
            <div className="coding-viz-kpi">
              <strong>+{codeforces.growth2026} pts in 2026</strong>
              <span>
                Peak {codeforces.peakRating} · {codeforces.rank}
              </span>
            </div>
          )}
        </div>
        {!compact && (
          <a
            className="text-link"
            href={codeforces.profileUrl}
            target="_blank"
            rel="noreferrer"
          >
            Profile <ArrowUpRight size={13} />
          </a>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="cf-chart-svg"
        role="img"
        aria-label={`Codeforces rating progression for ${codeforces.handle} across ${contests.length} verified rated contests from ${contests[0].newRating} to peak ${codeforces.peakRating} (${codeforces.rank}), including +${codeforces.growth2026} rating points in 2026.`}
      >
        <line
          x1={padLeft}
          y1={specialistY}
          x2={width - padRight}
          y2={specialistY}
          className="cf-tier-line specialist"
        />
        <line
          x1={padLeft}
          y1={pupilY}
          x2={width - padRight}
          y2={pupilY}
          className="cf-tier-line"
        />
        <line
          x1={padLeft}
          y1={padTop + plotH}
          x2={width - padRight}
          y2={padTop + plotH}
          className="chart-axis"
        />

        {compact ? (
          <text
            x={width - padRight}
            y={padTop + 10}
            textAnchor="end"
            className="chart-tick-green"
          >
            +{codeforces.growth2026} pts in 2026 · Specialist
          </text>
        ) : (
          <>
            <text
              x={padLeft - 6}
              y={specialistY + 4}
              textAnchor="end"
              className="chart-tick-green cf-axis-label"
            >
              1400
            </text>
            <text
              x={padLeft - 6}
              y={pupilY + 4}
              textAnchor="end"
              className="chart-tick cf-axis-label"
            >
              1200
            </text>
            <text
              x={padLeft + 6}
              y={specialistY - 6}
              className="chart-tick-green cf-axis-label"
            >
              Specialist (1400)
            </text>
            <text
              x={padLeft + 6}
              y={pupilY - 6}
              className="chart-tick cf-axis-label"
            >
              Pupil (1200)
            </text>
          </>
        )}

        <path d={fullArea} className="cf-area" />
        <path d={fullLine} className="cf-line-base" />
        <path d={surgePath} className="cf-line-surge" />

        {contests.map((contest, idx) => {
          const cx = toX(idx);
          const cy = toY(contest.newRating);
          const isSelected = idx === activeIndex;
          const is2026 = contest.is2026;
          return (
            <g key={contest.contestId}>
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 5.5 : is2026 ? 4 : 2.8}
                className={
                  isSelected
                    ? "cf-dot active"
                    : is2026
                      ? "cf-dot surge"
                      : "cf-dot"
                }
              />
              {!compact && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={12}
                  className="cf-hit-target"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                />
              )}
            </g>
          );
        })}

        <text
          x={padLeft}
          y={height - 6}
          className={compact ? "chart-tick" : "chart-tick cf-axis-label"}
        >
          {contests[0].date.slice(0, 7)}
        </text>
        <text
          x={width - padRight}
          y={height - 6}
          textAnchor="end"
          className={
            compact ? "chart-tick-green" : "chart-tick-green cf-axis-label"
          }
        >
          Peak {codeforces.peakRating} ({contests[contests.length - 1].date})
        </text>
      </svg>

      {!compact && (
        <div className="cf-inspector" aria-live="polite">
          <div>
            <span className="mono">
              CONTEST {activeIndex + 1} / {contests.length} · {active.date}
            </span>
            <p>{active.contestName}</p>
          </div>
          <div className="cf-inspector-right">
            <div className="cf-inspector-stats">
              <span className="mono">
                {active.oldRating} → <strong>{active.newRating}</strong> (
                {active.delta >= 0 ? "+" : ""}
                {active.delta})
              </span>
              <small className="mono">Rank #{active.rank}</small>
            </div>
            <div
              className="cf-inspector-nav"
              role="group"
              aria-label="Step through rated contests"
            >
              <button
                type="button"
                className="viz-info-btn"
                onClick={selectPrevious}
                disabled={activeIndex === 0}
                aria-label="Previous contest"
              >
                Prev
              </button>
              <button
                type="button"
                className="viz-info-btn"
                onClick={selectNext}
                disabled={activeIndex === contests.length - 1}
                aria-label="Next contest"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function HeatmapEvidenceCard() {
  const [imgFailed, setImgFailed] = useState(false);
  const { snapshot } = portfolio.coding;

  return (
    <div className="heatmap-evidence-card">
      <div className="heatmap-stats-row">
        <div>
          <strong>311</strong>
          <span>active days</span>
        </div>
        <div>
          <strong>206</strong>
          <span>day streak</span>
        </div>
        <div>
          <strong>Saturday</strong>
          <span>reported power day</span>
        </div>
      </div>

      {imgFailed ? (
        <div className="evidence-fallback" role="status">
          <p>
            Snapshot heatmap graphic is unavailable in this view. Verified
            totals: 311 active days, 206-day streak, and Saturday power day from
            the {snapshot.capturedAt} Codolio Rewind snapshot.
          </p>
        </div>
      ) : (
        <div className="heatmap-frame">
          <img
            src={snapshot.heatmapImage}
            alt={snapshot.heatmapAlt}
            width={snapshot.heatmapWidth}
            height={snapshot.heatmapHeight}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        </div>
      )}

      <p className="heatmap-caption">
        Authentic activity grid extracted from {snapshot.title} (
        {snapshot.capturedAt}). Because raw per-day submission counts are not
        exposed, the original snapshot heatmap is preserved unaltered rather
        than reconstructed.
      </p>
    </div>
  );
}

export function EvidenceViewer({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { snapshot } = portfolio.coding;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="evidence-viewer">
      {!compact && (
        <figure className="evidence-figure">
          <div className="screenshot-bar">
            <span />
            <span />
            <span />
            <small className="mono">
              {snapshot.title} · @{snapshot.username} · {snapshot.capturedAt}
            </small>
          </div>
          {imgFailed ? (
            <div className="evidence-fallback" role="status">
              <p>
                Snapshot image could not be loaded. All 2026 Rewind metrics (Top
                4%, C-Score 786, 311 active days, 206-day streak) remain linked
                to <a href={snapshot.profileUrl}>{snapshot.profileUrl}</a>.
              </p>
            </div>
          ) : (
            <button
              type="button"
              ref={triggerRef}
              className="evidence-image-trigger"
              onClick={() => setOpen(true)}
              aria-label="Inspect full-resolution Codolio 2026 Rewind snapshot"
            >
              <img
                src={snapshot.evidenceImage}
                alt={snapshot.evidenceAlt}
                width={snapshot.evidenceWidth}
                height={snapshot.evidenceHeight}
                loading="lazy"
                onError={() => setImgFailed(true)}
              />
            </button>
          )}
          <figcaption className="evidence-figcaption">
            <span>
              {snapshot.title} · {snapshot.source}
            </span>
            <div className="evidence-actions">
              {!imgFailed && (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setOpen(true)}
                >
                  <Expand size={13} /> Inspect full resolution
                </button>
              )}
              <a
                className="text-link"
                href={snapshot.profileUrl}
                target="_blank"
                rel="noreferrer"
              >
                Codolio profile <ArrowUpRight size={13} />
              </a>
            </div>
          </figcaption>
        </figure>
      )}

      {compact && (
        <button
          type="button"
          ref={triggerRef}
          className="text-link"
          onClick={() => setOpen(true)}
        >
          <Expand size={14} /> View 2026 Rewind snapshot
        </button>
      )}

      {open && (
        <div
          className="evidence-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="evidence-modal">
            <div className="evidence-modal-head">
              <div>
                <p className="eyebrow" id="evidence-modal-title">
                  {snapshot.title.toUpperCase()} · @{snapshot.username}
                </p>
                <small>{snapshot.scopeNote}</small>
              </div>
              <button
                type="button"
                ref={closeRef}
                className="icon-button"
                aria-label="Close snapshot viewer"
                onClick={close}
              >
                <X size={18} />
              </button>
            </div>
            {imgFailed ? (
              <div className="evidence-fallback" role="status">
                <p>
                  Full-resolution snapshot image is unavailable. View the
                  verified profile directly at{" "}
                  <a href={snapshot.profileUrl}>{snapshot.profileUrl}</a>.
                </p>
              </div>
            ) : (
              <img
                src={snapshot.evidenceFullImage}
                alt={snapshot.evidenceAlt}
                width={snapshot.evidenceWidth}
                height={snapshot.evidenceHeight}
                onError={() => setImgFailed(true)}
              />
            )}
            <div className="evidence-modal-foot">
              <span className="mono">{snapshot.source}</span>
              <a
                className="text-link"
                href={snapshot.profileUrl}
                target="_blank"
                rel="noreferrer"
              >
                Verify on Codolio <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
