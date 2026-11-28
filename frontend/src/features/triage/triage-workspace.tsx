"use client";

import { Info } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, Scenario } from "@/features/assessment/types";
import { SeverityPill } from "@/components/ui/severity-pill";

export function TriageWorkspace({
  scenario, currentTask, currentAnswer, onSaveAnswer,
}: {
  scenario: Scenario;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  return (
    <div className="workspace-content">
      <div className="panel-kicker">INTERACTIVE TRIAGE WORKSPACE</div>
      <h2>Classify findings and select actions</h2>
      <p className="section-intro">Your current task is shown below. Use the available evidence to support each decision.</p>
      {currentTask.workspace === "triage"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open a triage task from the investigation list to classify findings and record response decisions.</span></div>}
      <div className="finding-reference">
        {scenario.findingItems.map((finding) => (
          <div className="finding-reference-row" key={finding.id}>
            <div><strong>{finding.label}</strong><small>{finding.detail}</small></div>
            <SeverityPill value="Review" />
          </div>
        ))}
      </div>
    </div>
  );
}
