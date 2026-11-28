"use client";

import { useState } from "react";
import { Calculator, Info } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, Scenario } from "@/features/assessment/types";
import { SeverityPill } from "@/components/ui/severity-pill";

export function TriageWorkspace({
  scenario,
  currentTask,
  currentAnswer,
  allAnswers,
  onOpenEvidence,
  onSaveAnswer,
}: {
  scenario: Scenario;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  allAnswers: Record<string, unknown>;
  onOpenEvidence: (id: string) => void;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  const [likelihood, setLikelihood] = useState(4);
  const [impact, setImpact] = useState(4);

  const riskScore = likelihood * impact;
  const computedSeverity =
    riskScore >= 16 ? "Critical" : riskScore >= 10 ? "High" : riskScore >= 5 ? "Medium" : "Low";

  // Extract live finding classifications from candidate answers across classification tasks
  const liveClassifications: Record<string, string> = {};
  for (const task of scenario.tasks) {
    if (task.type === "classification") {
      const ans = allAnswers[task.id];
      if (ans && typeof ans === "object") {
        Object.assign(liveClassifications, ans as Record<string, string>);
      }
    }
  }

  return (
    <div className="workspace-content">
      <div className="panel-kicker">INTERACTIVE TRIAGE WORKSPACE</div>
      <h2>Interactive Triage Workspace</h2>
      <p className="section-intro">A workspace where users classify findings, make decisions, and select appropriate actions.</p>

      {/* Interactive Likelihood x Impact Risk Calculator */}
      <div
        style={{
          marginBottom: 14,
          padding: 12,
          borderRadius: 11,
          border: "1px solid var(--line)",
          background: "rgba(59, 130, 246, 0.06)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
          <Calculator size={15} style={{ color: "#60A5FA" }} />
          <strong>Risk Triage Calculator</strong>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", fontSize: 11 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Likelihood ({likelihood}/5)
            <input type="range" min={1} max={5} value={likelihood} onChange={(e) => setLikelihood(Number(e.target.value))} />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Impact ({impact}/5)
            <input type="range" min={1} max={5} value={impact} onChange={(e) => setImpact(Number(e.target.value))} />
          </label>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            Score: <strong>{riskScore}/25</strong> <SeverityPill value={computedSeverity} />
          </span>
        </div>
      </div>

      {currentTask.workspace === "triage"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open a triage task from the investigation list to classify findings and record response decisions.</span></div>}

      <div style={{ marginTop: 14 }}>
        <div className="panel-kicker" style={{ marginBottom: 8 }}>FINDING CLASSIFICATION TRACKER</div>
        <div className="finding-reference">
          {scenario.findingItems.map((finding) => {
            const liveValue = liveClassifications[finding.id] || "Pending";
            return (
              <div className="finding-reference-row" key={finding.id}>
                <div>
                  <strong>{finding.label}</strong>
                  <small>{finding.detail}</small>
                </div>
                <SeverityPill value={liveValue} />
              </div>
            );
          })}
        </div>
      </div>

      {currentTask.evidenceRefs.length > 0 && (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>Inspect supporting evidence:</span>
          {currentTask.evidenceRefs.map((refId) => {
            const ev = scenario.evidence.find((e) => e.id === refId);
            if (!ev) return null;
            return (
              <button
                key={refId}
                type="button"
                className="button button-secondary"
                style={{ minHeight: 28, padding: "0 10px", fontSize: 10 }}
                onClick={() => onOpenEvidence(refId)}
              >
                {ev.title}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
