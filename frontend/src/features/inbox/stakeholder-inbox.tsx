"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, BookmarkCheck, Info, Quote, Star } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, EvidenceRecord, StakeholderMessage } from "@/features/assessment/types";

export function StakeholderInbox({
  messages,
  selectedMessage,
  currentTask,
  currentAnswer,
  readIds,
  starredIds,
  pinnedEvidence,
  onToggleStar,
  onCiteSnippet,
  onOpenMessage,
  onCloseMessage,
  onSaveAnswer,
}: {
  messages: StakeholderMessage[];
  selectedMessage: StakeholderMessage | null;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  readIds: string[];
  starredIds: string[];
  pinnedEvidence: EvidenceRecord[];
  onToggleStar: (id: string) => void;
  onCiteSnippet: (snippet: string) => void;
  onOpenMessage: (id: string) => void;
  onCloseMessage: () => void;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  const [filter, setFilter] = useState<"all" | "unread" | "starred">("all");

  const visibleMessages = messages.filter((m) => {
    if (filter === "unread") return !readIds.includes(m.id);
    if (filter === "starred") return starredIds.includes(m.id);
    return true;
  });

  return (
    <div className="workspace-content">
      <div className="workspace-header">
        <div>
          <div className="panel-kicker">STAKEHOLDER INBOX</div>
          <h2>{selectedMessage ? selectedMessage.subject : "Stakeholder Inbox"}</h2>
          <p className="section-intro">A messaging interface where users review incoming communications and compose responses.</p>
        </div>
        <span className="workspace-count">{messages.length} MESSAGES · {messages.filter((m) => !readIds.includes(m.id)).length} UNREAD</span>
      </div>

      {!selectedMessage && (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {(["all", "unread", "starred"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`button ${filter === tab ? "button-primary" : "button-secondary"}`}
              style={{ minHeight: 28, padding: "0 10px", fontSize: 10, textTransform: "capitalize" }}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {selectedMessage ? (
        <div className="message-reader">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="message-sender">
              <span className="avatar small-avatar">{selectedMessage.from.split(" ").slice(0, 2).map((part) => part[0]).join("")}</span>
              <div><strong>{selectedMessage.from}</strong><small>{selectedMessage.role} · {selectedMessage.time}</small></div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="button button-secondary"
                style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                onClick={() => onToggleStar(selectedMessage.id)}
              >
                <Star size={13} fill={starredIds.includes(selectedMessage.id) ? "#F97316" : "none"} stroke={starredIds.includes(selectedMessage.id) ? "#F97316" : "currentColor"} />
                {starredIds.includes(selectedMessage.id) ? "Flagged" : "Flag"}
              </button>
              <button
                type="button"
                className="button button-secondary"
                style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                onClick={() => onCiteSnippet(`[Re: ${selectedMessage.subject} — ${selectedMessage.from}] `)}
              >
                <Quote size={13} /> Reference in response
              </button>
            </div>
          </div>
          <div className="message-subject">{selectedMessage.subject}</div>
          <p>{selectedMessage.body}</p>
          <button className="button button-quiet" onClick={onCloseMessage}><ArrowLeft size={14} /> Back to inbox</button>
        </div>
      ) : (
        <div className="message-list">
          {visibleMessages.map((item) => {
            const unread = !readIds.includes(item.id);
            const starred = starredIds.includes(item.id);
            return (
              <div className="message-row" key={item.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => onOpenMessage(item.id)}
                  style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, background: "transparent", border: 0, textAlign: "left", cursor: "pointer", padding: 0 }}
                >
                  <span className="avatar small-avatar">{item.from.split(" ").slice(0, 2).map((part) => part[0]).join("")}</span>
                  <span className="message-row-main">
                    <strong>
                      {unread && <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "#3B82F6", marginRight: 6 }} />}
                      {item.from}
                    </strong>
                    <small>{item.subject}</small>
                    <em>{item.body}</em>
                  </span>
                  <span className="message-time">{item.time}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleStar(item.id)}
                  style={{ background: "transparent", border: 0, cursor: "pointer", color: starred ? "#F97316" : "var(--muted)", padding: 4 }}
                  aria-label="Flag message"
                >
                  <Star size={14} fill={starred ? "#F97316" : "none"} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMessage(item.id)}
                  style={{ background: "transparent", border: 0, cursor: "pointer", color: "var(--muted)", padding: 4 }}
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
          {visibleMessages.length === 0 && (
            <div className="muted-copy" style={{ padding: "14px 4px" }}>No messages in this filter.</div>
          )}
        </div>
      )}

      {pinnedEvidence.length > 0 && currentTask.workspace === "inbox" && (
        <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--line)", background: "rgba(59,130,246,0.06)" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#93c5fd", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
            <BookmarkCheck size={13} /> PINNED EVIDENCE — CLICK TO CITE IN RESPONSE
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {pinnedEvidence.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="button button-secondary"
                style={{ minHeight: 26, padding: "0 9px", fontSize: 10 }}
                onClick={() => onCiteSnippet(`[Evidence: ${ev.title} (${ev.source})] `)}
              >
                + {ev.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {currentTask.workspace === "inbox"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open the stakeholder communication task from the investigation list to compose your response.</span></div>}
    </div>
  );
}
