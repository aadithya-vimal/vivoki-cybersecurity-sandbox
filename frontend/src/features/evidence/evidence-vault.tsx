"use client";

import { ArrowLeft, ArrowRight, FileSearch, Info } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, EvidenceRecord } from "@/features/assessment/types";

export function EvidenceVault({
  evidence, selectedEvidence, currentTask, currentAnswer, onOpenEvidence, onCloseEvidence, onSaveAnswer,
}: {
  evidence: EvidenceRecord[];
  selectedEvidence: EvidenceRecord | null;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  onOpenEvidence: (id: string) => void;
  onCloseEvidence: () => void;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  return (
    <div className="workspace-content">
      <div className="workspace-header">
        <div>
          <div className="panel-kicker">EVIDENCE VAULT</div>
          <h2>{selectedEvidence ? selectedEvidence.title : "Evidence Vault"}</h2>
          <p className="section-intro">A structured area where users can access and inspect provided files and evidence.</p>
        </div>
        <span className="workspace-count">{evidence.length} RECORDS</span>
      </div>
      {selectedEvidence ? (
        <div className="evidence-reader">
          <div className="evidence-meta"><span>{selectedEvidence.type}</span><span>{selectedEvidence.date}</span><span>{selectedEvidence.source}</span></div>
          <pre>{selectedEvidence.content}</pre>
          <button className="button button-quiet" onClick={onCloseEvidence}><ArrowLeft size={14} /> Back to evidence list</button>
        </div>
      ) : (
        <div className="evidence-list">
          {evidence.map((item) => (
            <button key={item.id} className="evidence-row" onClick={() => onOpenEvidence(item.id)}>
              <span className="evidence-file-icon"><FileSearch size={17} /></span>
              <span className="evidence-row-main"><strong>{item.title}</strong><small>{item.description}</small><em>{item.source} · {item.date}</em></span>
              <span className="evidence-type">{item.type}</span><ArrowRight size={15} />
            </button>
          ))}
        </div>
      )}
      {currentTask.workspace === "evidence"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open the task assigned to the Evidence Vault to record an evidence analysis answer.</span></div>}
      <div className="workspace-tip"><Info size={15} /><span>Evidence is fictional and designed for this assessment. Cite it when explaining your decision.</span></div>
    </div>
  );
}
