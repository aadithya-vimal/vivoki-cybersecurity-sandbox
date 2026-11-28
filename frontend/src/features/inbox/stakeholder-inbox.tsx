"use client";

import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { TaskInteraction } from "@/features/assessment/components/task-interaction";
import type { AssessmentTask, StakeholderMessage } from "@/features/assessment/types";

export function StakeholderInbox({
  messages, selectedMessage, currentTask, currentAnswer, onOpenMessage, onCloseMessage, onSaveAnswer,
}: {
  messages: StakeholderMessage[];
  selectedMessage: StakeholderMessage | null;
  currentTask: AssessmentTask;
  currentAnswer: unknown;
  onOpenMessage: (id: string) => void;
  onCloseMessage: () => void;
  onSaveAnswer: (task: AssessmentTask, answer: unknown) => void;
}) {
  return (
    <div className="workspace-content">
      <div className="workspace-header">
        <div>
          <div className="panel-kicker">STAKEHOLDER INBOX</div>
          <h2>{selectedMessage ? selectedMessage.subject : "Stakeholder Inbox"}</h2>
          <p className="section-intro">A messaging interface where users review incoming communications and compose responses.</p>
        </div>
        <span className="workspace-count">{messages.length} MESSAGES</span>
      </div>
      {selectedMessage ? (
        <div className="message-reader">
          <div className="message-sender">
            <span className="avatar small-avatar">{selectedMessage.from.split(" ").slice(0, 2).map((part) => part[0]).join("")}</span>
            <div><strong>{selectedMessage.from}</strong><small>{selectedMessage.role} · {selectedMessage.time}</small></div>
          </div>
          <div className="message-subject">{selectedMessage.subject}</div>
          <p>{selectedMessage.body}</p>
          <button className="button button-quiet" onClick={onCloseMessage}><ArrowLeft size={14} /> Back to inbox</button>
        </div>
      ) : (
        <div className="message-list">
          {messages.map((item) => (
            <button className="message-row" key={item.id} onClick={() => onOpenMessage(item.id)}>
              <span className="avatar small-avatar">{item.from.split(" ").slice(0, 2).map((part) => part[0]).join("")}</span>
              <span className="message-row-main"><strong>{item.from}</strong><small>{item.subject}</small><em>{item.body}</em></span>
              <span className="message-time">{item.time}</span><ArrowRight size={14} />
            </button>
          ))}
        </div>
      )}
      {currentTask.workspace === "inbox"
        ? <TaskInteraction task={currentTask} value={currentAnswer} onChange={(answer) => onSaveAnswer(currentTask, answer)} />
        : <div className="workspace-tip"><Info size={15} /><span>Open a communication task to compose your stakeholder response.</span></div>}
      <div className="workspace-tip"><Info size={15} /><span>Messages provide context. Your written response is submitted as part of the assessment task.</span></div>
    </div>
  );
}
