import { useState } from "react";
import {
  Check,
  Database,
  GitBranch,
  ShieldCheck,
  Workflow,
} from "lucide-react";
const icons = [Workflow, ShieldCheck, Database, GitBranch, Check];
export default function Architecture({
  nodes,
  kind = "webhook-reliability",
  hero = false,
}: {
  nodes: string[];
  kind?: string;
  hero?: boolean;
}) {
  const [scenario, setScenario] = useState("normal");
  const descriptions: Record<string, string> =
    kind === "verifiai"
      ? {
          normal:
            "The saved preference version and listing evidence accompany the decision.",
          failure:
            "Tampered evidence fails validation. Semantic relevance cannot override a required constraint.",
          duplicate:
            "Historical replay uses the original preference and catalogue versions.",
        }
      : kind === "reconguard-ai"
        ? {
            normal:
              "Approval records an immutable outbox payload. Posting confirms only after receipt verification.",
            failure:
              "After a lost acknowledgement, the worker looks up the receipt before retrying the posting.",
            duplicate:
              "A late duplicate invoice invalidates automatic proposals and requires explicit review.",
          }
        : {
            normal:
              "Inbox identity and task commit together before acknowledgement. Fulfillment writes one entitlement.",
            failure:
              "A replacement worker resumes durable work. Stale ownership cannot complete the newer attempt.",
            duplicate:
              "The existing event identity is returned. No new task or entitlement is created.",
          };
  return (
    <div className={hero ? "architecture hero-architecture" : "architecture"}>
      <div className="diagram-heading">
        <span className="mono">
          {hero ? "SYSTEM THINKING" : "ARCHITECTURE WALKTHROUGH"}
        </span>
        <span className="simulation">
          <span /> Simulation
        </span>
      </div>
      <div
        className="diagram-grid"
        role="img"
        aria-label={`Conceptual flow: ${nodes.join(" to ")}. ${descriptions[scenario]}`}
      >
        <svg viewBox="0 0 600 200" aria-hidden="true" className="diagram-lines">
          <path d="M90 100H210M300 100H430M480 100V170H200V115" />
          <circle cx="365" cy="100" r="4" />
        </svg>
        {nodes.map((node, i) => {
          const Icon = icons[i % icons.length];
          return (
            <div
              key={node}
              className={`diagram-node node-${i} ${scenario !== "normal" && i === 2 ? "highlight" : ""}`}
            >
              <Icon size={19} />
              <span>{node}</span>
              <small className="mono">0{i + 1}</small>
            </div>
          );
        })}
      </div>
      <div
        className="scenario-controls"
        role="group"
        aria-label="Select a simulated scenario"
      >
        {[
          ["normal", "Normal flow"],
          ["duplicate", kind === "verifiai" ? "Replay" : "Duplicate"],
          ["failure", kind === "verifiai" ? "Invalid evidence" : "Recovery"],
        ].map(([value, label]) => (
          <button
            key={value}
            aria-pressed={scenario === value}
            onClick={() => setScenario(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="diagram-caption" aria-live="polite">
        {descriptions[scenario]}
      </p>
    </div>
  );
}
