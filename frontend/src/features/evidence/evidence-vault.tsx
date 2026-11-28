"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, FileSearch, Info, Search, Sparkles } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, EvidenceRecord } from "@/features/assessment/types";

function StructuredEvidenceBody({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: Array<{ kind: "table" | "code" | "text"; lines: string[] }> = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({ kind: "code", lines: codeLines });
      i++;
      continue;
    }
    if (line.trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].includes("---")) {
      const tableLines: string[] = [line];
      i += 2; // skip separator
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      blocks.push({ kind: "table", lines: tableLines });
      continue;
    }
    const textLines: string[] = [];
    while (
      i < lines.length &&
      !lines[i].trim().startsWith("```") &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].includes("---"))
    ) {
      textLines.push(lines[i]);
      i++;
    }
    blocks.push({ kind: "text", lines: textLines });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: "14px 0" }}>
      {blocks.map((block, bIdx) => {
        if (block.kind === "table") {
          const parseRow = (row: string) =>
            row
              .split("|")
              .slice(1, -1)
              .map((cell) => cell.replace(/\*\*/g, "").replace(/`/g, "").trim());
          const headers = parseRow(block.lines[0]);
          const rows = block.lines.slice(1).map(parseRow);
          return (
            <div key={bIdx} style={{ overflowX: "auto", border: "1px solid var(--line)", borderRadius: 10 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "rgba(59, 130, 246, 0.12)" }}>
                    {headers.map((h, hIdx) => (
                      <th key={hIdx} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)", color: "#bfdbfe", fontWeight: 650 }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: "1px solid var(--line)" }}>
                      {r.map((cell, cIdx) => (
                        <td key={cIdx} style={{ padding: "8px 10px", color: "#d6e2e0" }}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.kind === "code") {
          return (
            <pre key={bIdx} style={{ margin: 0, padding: 12, borderRadius: 10, background: "#05070b", border: "1px solid var(--line)", overflowX: "auto" }}>
              {block.lines.map((l, lIdx) => {
                const isAlert = /ERROR|CRITICAL|DISABLED|PROHIBITED|BYPASSED|FAILED|OVERDUE|NO_OWNER|STALE_ACCESS/i.test(l);
                const isWarn = /WARN|SKIPPED|PENDING/i.test(l);
                return (
                  <div
                    key={lIdx}
                    style={{
                      color: isAlert ? "#fca5a5" : isWarn ? "#fdba74" : "#cbd5e1",
                      fontFamily: '"Geist Mono", monospace',
                      fontSize: 12,
                      lineHeight: 1.7,
                    }}
                  >
                    {l}
                  </div>
                );
              })}
            </pre>
          );
        }
        return (
          <div key={bIdx} style={{ fontSize: 13, lineHeight: 1.7, color: "#cbd5e1", whiteSpace: "pre-wrap" }}>
            {block.lines.join("\n")}
          </div>
        );
      })}
    </div>
  );
}

export function EvidenceVault({
  evidence,
  selectedEvidence,
  currentTask,
  currentAnswer,
  pinnedIds,
  notes,
  onTogglePin,
  onSaveNote,
  onCiteEvidence,
  onOpenEvidence,
  onCloseEvidence,
  onSaveAnswer,
}: {
  evidence: EvidenceRecord[];
  selectedEvidence: EvidenceRecord | null;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  pinnedIds: string[];
  notes: Record<string, string>;
  onTogglePin: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onCiteEvidence?: (ev: EvidenceRecord) => void;
  onOpenEvidence: (id: string) => void;
  onCloseEvidence: () => void;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [onlyRelevant, setOnlyRelevant] = useState(false);

  const types = useMemo(() => ["ALL", ...Array.from(new Set(evidence.map((e) => e.type)))], [evidence]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evidence.filter((item) => {
      if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
      if (onlyRelevant && !currentTask.evidenceRefs.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    });
  }, [evidence, query, typeFilter, onlyRelevant, currentTask.evidenceRefs]);

  return (
    <div className="workspace-content">
      <div className="workspace-header">
        <div>
          <div className="panel-kicker">EVIDENCE VAULT</div>
          <h2>{selectedEvidence ? selectedEvidence.title : "Evidence Vault"}</h2>
          <p className="section-intro">A structured area where users can access and inspect provided files and evidence.</p>
        </div>
        <span className="workspace-count">{evidence.length} RECORDS · {pinnedIds.length} PINNED</span>
      </div>

      {!selectedEvidence && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative", flex: "1 1 220px" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search evidence logs, CSVs, policies, IPs…"
                style={{
                  width: "100%",
                  padding: "8px 10px 8px 32px",
                  borderRadius: 9,
                  border: "1px solid var(--line-strong)",
                  background: "#090d14",
                  color: "var(--text)",
                  fontSize: 12,
                }}
              />
            </div>
            <button
              type="button"
              className={`button ${onlyRelevant ? "button-primary" : "button-secondary"}`}
              style={{ minHeight: 34, padding: "0 11px", fontSize: 11 }}
              onClick={() => setOnlyRelevant((v) => !v)}
            >
              <Sparkles size={13} /> Relevant to task ({currentTask.evidenceRefs.length})
            </button>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {types.map((t) => (
              <button
                key={t}
                type="button"
                className={`button ${typeFilter === t ? "button-primary" : "button-secondary"}`}
                style={{ minHeight: 28, padding: "0 10px", fontSize: 10 }}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedEvidence ? (
        <div className="evidence-reader">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="evidence-meta">
              <span>{selectedEvidence.type}</span>
              <span>{selectedEvidence.date}</span>
              <span>{selectedEvidence.source}</span>
              {currentTask.evidenceRefs.includes(selectedEvidence.id) && (
                <span style={{ color: "#60A5FA", fontWeight: 700 }}>SUPPORTS CURRENT TASK</span>
              )}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className={`button ${pinnedIds.includes(selectedEvidence.id) ? "button-primary" : "button-secondary"}`}
                style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                onClick={() => onTogglePin(selectedEvidence.id)}
              >
                {pinnedIds.includes(selectedEvidence.id) ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                {pinnedIds.includes(selectedEvidence.id) ? "Pinned" : "Pin evidence"}
              </button>
              {onCiteEvidence && (
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                  onClick={() => onCiteEvidence(selectedEvidence)}
                >
                  Cite in response
                </button>
              )}
            </div>
          </div>

          <StructuredEvidenceBody content={selectedEvidence.content} />

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-soft)", marginBottom: 6 }}>
              Analyst investigation notes (saved to your session)
            </label>
            <textarea
              rows={2}
              value={notes[selectedEvidence.id] || ""}
              onChange={(e) => onSaveNote(selectedEvidence.id, e.target.value)}
              placeholder="Record observations, timestamps, or control gaps found in this record…"
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid var(--line-strong)",
                background: "#070a0f",
                color: "var(--text)",
                fontSize: 12,
              }}
            />
          </div>

          <button className="button button-quiet" style={{ marginTop: 12 }} onClick={onCloseEvidence}>
            <ArrowLeft size={14} /> Back to evidence list
          </button>
        </div>
      ) : (
        <div className="evidence-list">
          {filtered.map((item) => {
            const isPinned = pinnedIds.includes(item.id);
            const isRelevant = currentTask.evidenceRefs.includes(item.id);
            return (
              <div key={item.id} className="evidence-row" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => onOpenEvidence(item.id)}
                  style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, background: "transparent", border: 0, textAlign: "left", cursor: "pointer", padding: 0 }}
                >
                  <span className="evidence-file-icon"><FileSearch size={17} /></span>
                  <span className="evidence-row-main">
                    <strong>
                      {item.title}
                      {isRelevant && (
                        <span style={{ marginLeft: 8, padding: "2px 6px", borderRadius: 5, background: "rgba(59,130,246,0.18)", color: "#93c5fd", fontSize: 9 }}>
                          RELEVANT
                        </span>
                      )}
                    </strong>
                    <small>{item.description}</small>
                    <em>{item.source} · {item.date}{notes[item.id] ? " · Has notes" : ""}</em>
                  </span>
                  <span className="evidence-type">{item.type}</span>
                </button>
                <button
                  type="button"
                  title={isPinned ? "Unpin evidence" : "Pin key evidence"}
                  onClick={() => onTogglePin(item.id)}
                  style={{ background: "transparent", border: 0, cursor: "pointer", color: isPinned ? "#60A5FA" : "var(--muted)", padding: 4 }}
                >
                  {isPinned ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEvidence(item.id)}
                  style={{ background: "transparent", border: 0, cursor: "pointer", color: "var(--muted)", padding: 4 }}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="muted-copy" style={{ padding: "14px 4px" }}>No evidence records match your filter.</div>
          )}
        </div>
      )}

      {currentTask.workspace === "evidence"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open a task assigned to the Evidence Vault to record an evidence analysis answer.</span></div>}
      <div className="workspace-tip"><Info size={15} /><span>Evidence is fictional and designed for this assessment. Pin key records to cite them in Stakeholder Inbox.</span></div>
    </div>
  );
}
