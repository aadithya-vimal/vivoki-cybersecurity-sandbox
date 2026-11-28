"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Info } from "lucide-react";
import type { AssessmentTask } from "@/features/assessment/types";

type Props = {
  task: AssessmentTask;
  value: unknown;
  onChange: (value: unknown) => void;
};

export function TaskInteraction({ task, value, onChange }: Props) {
  const [draft, setDraft] = useState(typeof value === "string" ? value : "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(typeof value === "string" ? value : "");
  }, [task.id, value]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [task.id]);

  return (
    <div className="task-interaction">
      <div className="task-interaction-heading">
        <div>
          <div className="panel-kicker">TASK {task.id.toUpperCase().replace(/-/g, " ")}</div>
          <h3>{task.title}</h3>
        </div>
        <span className="points-chip">{task.maxPoints} POINTS</span>
      </div>
      <p className="task-prompt">{task.prompt}</p>
      <div className="guidance-box"><Info size={14} /><span>{task.guidance}</span></div>
      {task.type === "single_choice" && (
        <div className="answer-options">
          {(task.options || []).map((option) => (
            <button key={option.id} className={`answer-option ${value === option.id ? "chosen" : ""}`} onClick={() => onChange(option.id)}>
              <span className="radio-indicator" /> <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
      {task.type === "multi_select" && <MultiSelectAnswer task={task} value={value} onChange={onChange} />}
      {task.type === "classification" && <ClassificationAnswer task={task} value={value} onChange={onChange} />}
      {task.type === "written" && (
        <div className="written-answer">
          <textarea
            value={draft}
            onChange={(event) => {
              const nextValue = event.target.value;
              setDraft(nextValue);
              if (debounceRef.current) clearTimeout(debounceRef.current);
              debounceRef.current = setTimeout(() => {
                onChange(nextValue);
              }, 1500);
            }}
            onBlur={() => {
              if (debounceRef.current) clearTimeout(debounceRef.current);
              onChange(draft);
            }}
            placeholder="Write your response. Reference evidence, state uncertainty and make the next steps clear…"
            rows={7}
            maxLength={6000}
          />
          <div className="written-answer-foot"><span>Autosaves after typing · Maximum 6,000 characters</span><span>{draft.length}/6000</span></div>
          <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(251, 146, 60, 0.3)", background: "rgba(251, 146, 60, 0.08)", fontSize: 11, color: "#fed7aa", lineHeight: 1.5 }}>
            <strong>Rudimentary evaluation (no live AI):</strong> Live AI is not used for evaluating written answers in this sandbox — live AI grading is reserved for production builds. Your response is evaluated deterministically using word-boundary keyword coverage and response depth (12+ words for full depth credit), and flagged for human review.
          </div>
        </div>
      )}
      <div className="answer-state"><CheckCircle2 size={14} /><span>{value === undefined || value === null || value === "" ? "No answer recorded yet" : "Your response is saved in this attempt"}</span></div>
    </div>
  );
}

function MultiSelectAnswer({ task, value, onChange }: Props) {
  const selected = Array.isArray(value) ? value as string[] : [];
  return (
    <div className="answer-options">
      {(task.options || []).map((option) => (
        <button key={option.id} className={`answer-option ${selected.includes(option.id) ? "chosen" : ""}`} onClick={() => onChange(selected.includes(option.id) ? selected.filter((item) => item !== option.id) : [...selected, option.id])}>
          <span className="check-box">{selected.includes(option.id) && <Check size={13} />}</span><span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

function ClassificationAnswer({ task, value, onChange }: Props) {
  const current = (value && typeof value === "object" ? value : {}) as Record<string, string>;
  return (
    <div className="classification-list">
      {(task.items || []).map((item) => (
        <label className="classification-row" key={item.id}>
          <span>{item.label}</span>
          <select value={current[item.id] || ""} onChange={(event) => onChange({ ...current, [item.id]: event.target.value })}>
            <option value="">Select severity…</option>
            {item.options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
}
