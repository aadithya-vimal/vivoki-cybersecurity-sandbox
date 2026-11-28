"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, FileSearch, Inbox, Send, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { SignalLoader } from "@/components/ui/signal-loader";
import { SubmitModal } from "@/components/ui/submit-modal";
import { EvidenceVault } from "@/features/evidence/evidence-vault";
import { TriageWorkspace } from "@/features/triage/triage-workspace";
import { StakeholderInbox } from "@/features/inbox/stakeholder-inbox";
import type { AssessmentAttempt, AssessmentTask, EvidenceRecord, StakeholderMessage, Workspace } from "@/features/assessment/types";

function isAnswered(answer: unknown): boolean {
  if (answer === undefined || answer === null) return false;
  if (typeof answer === "string") return answer.trim().length > 0;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") {
    return Object.values(answer as Record<string, unknown>).some((value) =>
      typeof value === "string" ? value.trim().length > 0 : Boolean(value),
    );
  }
  return false;
}

export function AssessmentRunner({ attemptId, initialWorkspace }: { attemptId: string; initialWorkspace?: Workspace }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [taskIndex, setTaskIndex] = useState(0);
  const [workspace, setWorkspace] = useState<Workspace>(initialWorkspace || "evidence");
  const [activeEvidence, setActiveEvidence] = useState<string | null>(null);
  const [activeMessage, setActiveMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [integrityEvents, setIntegrityEvents] = useState(0);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [evidenceNotes, setEvidenceNotes] = useState<Record<string, string>>({});
  const [readMsgIds, setReadMsgIds] = useState<string[]>([]);
  const [starredMsgIds, setStarredMsgIds] = useState<string[]>([]);
  const pendingSaves = useRef<Map<string, Promise<boolean>>>(new Map());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`vivoki-attempt-meta-${attemptId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.pinnedIds)) setPinnedIds(parsed.pinnedIds);
        if (parsed.evidenceNotes && typeof parsed.evidenceNotes === "object") setEvidenceNotes(parsed.evidenceNotes);
        if (Array.isArray(parsed.readMsgIds)) setReadMsgIds(parsed.readMsgIds);
        if (Array.isArray(parsed.starredMsgIds)) setStarredMsgIds(parsed.starredMsgIds);
      }
    } catch {}
  }, [attemptId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        `vivoki-attempt-meta-${attemptId}`,
        JSON.stringify({ pinnedIds, evidenceNotes, readMsgIds, starredMsgIds }),
      );
    } catch {}
  }, [attemptId, pinnedIds, evidenceNotes, readMsgIds, starredMsgIds]);

  useEffect(() => {
    let alive = true;
    apiFetch<AssessmentAttempt>(`attempts/${attemptId}`).then((data) => {
      if (!alive) return;
      setAttempt(data);
      setAnswers(data.answers || {});
      if (initialWorkspace) {
        setWorkspace(initialWorkspace);
        const matchingIdx = data.scenario.tasks.findIndex((t) => t.workspace === initialWorkspace);
        if (matchingIdx >= 0) setTaskIndex(matchingIdx);
      } else {
        const first = data.scenario.tasks[0];
        if (first?.workspace) setWorkspace(first.workspace as Workspace);
      }
      if (data.status === "completed") router.replace(`/results/${attemptId}/assessment-summary`);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load assessment."));
    return () => { alive = false; };
  }, [attemptId, initialWorkspace, router]);

  useEffect(() => {
    if (!attempt) return;
    const recordAudit = async (type: string, payload: object = {}) => {
      setIntegrityEvents((n) => n + 1);
      try {
        await apiFetch(`attempts/${attemptId}/audit`, {
          method: "POST",
          body: JSON.stringify({ eventType: type, payload: { ...payload, timestamp: new Date().toISOString() } }),
        });
      } catch {}
    };
    const onVisChange = () => void recordAudit(document.hidden ? "tab_hidden" : "tab_visible");
    const onBlur = () => void recordAudit("window_blur");
    const onFocus = () => void recordAudit("window_focus");
    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [attempt, attemptId]);

  const tasks = attempt?.scenario.tasks || [];
  const currentTask = tasks[taskIndex];
  const currentAnswer = currentTask ? answers[currentTask.id] : undefined;
  const evidenceById = useMemo(() => new Map((attempt?.scenario.evidence || []).map((item) => [item.id, item])), [attempt]);
  const answeredCount = tasks.filter((task) => isAnswered(answers[task.id])).length;
  const unansweredTasks = tasks.filter((t) => !isAnswered(answers[t.id])).map((t) => ({ id: t.id, title: t.title }));

  const track = useCallback(async (actionType: string, targetId?: string, payload: Record<string, unknown> = {}) => {
    await apiFetch(`attempts/${attemptId}/actions`, {
      method: "POST", body: JSON.stringify({ actionType, targetId, payload }),
    });
  }, [attemptId]);

  async function saveAnswer(task: AssessmentTask, answer: unknown) {
    setAnswers((previous) => ({ ...previous, [task.id]: answer }));
    setSaveStatus("saving");
    const previousWrite = pendingSaves.current.get(task.id) || Promise.resolve(true);
    const write = previousWrite.then(async () => {
      try {
        await track("answer_saved", task.id, { answer });
        setError("");
        setSaveStatus("saved");
        return true;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Answer could not be saved.");
        setSaveStatus("error");
        return false;
      }
    });
    pendingSaves.current.set(task.id, write);
    const saved = await write;
    if (pendingSaves.current.get(task.id) === write) pendingSaves.current.delete(task.id);
    return saved;
  }

  async function openEvidence(id: string) {
    setActiveEvidence(id);
    try { await track("evidence_opened", id); } catch { /* Keep evidence readable if telemetry is unavailable. */ }
  }

  async function openMessage(id: string) {
    setActiveMessage(id);
    setReadMsgIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    try { await track("message_viewed", id); } catch { /* Reading is not blocked by telemetry. */ }
  }

  function togglePinEvidence(id: string) {
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function saveEvidenceNote(id: string, note: string) {
    setEvidenceNotes((prev) => ({ ...prev, [id]: note }));
  }

  function toggleStarMessage(id: string) {
    setStarredMsgIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function citeSnippetInWrittenTask(snippet: string) {
    const writtenIdx = tasks.findIndex((t) => t.type === "written");
    const targetTask = writtenIdx >= 0 ? tasks[writtenIdx] : currentTask;
    if (!targetTask) return;
    const existing = typeof answers[targetTask.id] === "string" ? (answers[targetTask.id] as string) : "";
    const nextText = existing ? `${existing.trimEnd()}\n${snippet}` : snippet;
    void saveAnswer(targetTask, nextText);
    if (writtenIdx >= 0) {
      setTaskIndex(writtenIdx);
      setWorkspace(targetTask.workspace as Workspace);
    }
  }

  async function submitAssessment() {
    if (!attempt || busy) return;
    setBusy(true);
    setError("");
    try {
      const pendingResults = await Promise.all(Array.from(pendingSaves.current.values()));
      if (pendingResults.some((saved) => !saved)) {
        setError("One or more answers could not be saved. Please retry before submitting.");
        setShowSubmitModal(false);
        setBusy(false);
        return;
      }
      await apiFetch<{ overallScore: number }>(`attempts/${attemptId}/submit`, { method: "POST", body: "{}" });
      router.push(`/results/${attemptId}/assessment-summary`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Submission failed.");
      setShowSubmitModal(false);
      setBusy(false);
    }
  }

  function changeTask(index: number) {
    const task = tasks[index];
    if (!task) return;
    setTaskIndex(index);
    setWorkspace(task.workspace as Workspace);
    setActiveEvidence(null);
    setActiveMessage(null);
    void track("task_opened", task.id).catch(() => undefined);
  }

  if (error && !attempt) {
    return <div className="empty-state"><ShieldAlert size={25} /><h2>Assessment unavailable</h2><p>{error}</p><button className="button button-secondary" onClick={() => router.push("/assessments")}>Back to assessments</button></div>;
  }
  if (!attempt || !currentTask) return <div className="full-screen-loader"><SignalLoader label="Loading assessment environment" /></div>;

  const selectedEvidence: EvidenceRecord | null = activeEvidence ? evidenceById.get(activeEvidence) || null : null;
  const selectedMessage: StakeholderMessage | null = activeMessage
    ? attempt.scenario.messages.find((item) => item.id === activeMessage) || null
    : null;

  return (
    <motion.div className="runner-page" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <div className="runner-heading">
        <div>
          <button className="back-link" onClick={() => router.push("/assessments")}><ArrowLeft size={15} /> All assessments</button>
          <div className="eyebrow">{attempt.scenario.function} · {attempt.scenario.pillar} · ATTEMPT #{attempt.attemptNumber ?? 1}</div>
          <h1>{attempt.scenario.title}</h1><p>{attempt.scenario.summary}</p>
        </div>
        <div className="runner-progress-card"><span>ASSESSMENT PROGRESS</span><strong>{answeredCount}<small> / {tasks.length}</small></strong><div className="progress-track"><i style={{ width: `${(answeredCount / tasks.length) * 100}%` }} /></div><small>{Math.round((answeredCount / tasks.length) * 100)}% answered</small></div>
      </div>

      <div className="runner-toolbar">
        <div className="workspace-tabs" role="tablist" aria-label="Assessment workspaces">
          <button className={workspace === "evidence" ? "selected" : ""} onClick={() => { setWorkspace("evidence"); void track("task_opened", currentTask.id); }}><FileSearch size={15} /> Evidence Vault <span>{attempt.scenario.evidence.length}</span></button>
          <button className={workspace === "triage" ? "selected" : ""} onClick={() => { setWorkspace("triage"); void track("triage_opened", currentTask.id); }}><ShieldAlert size={15} /> Interactive Triage Workspace</button>
          <button className={workspace === "inbox" ? "selected" : ""} onClick={() => setWorkspace("inbox")}><Inbox size={15} /> Stakeholder Inbox <span>{attempt.scenario.messages.length}</span></button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div className={`save-status ${saveStatus === "saving" ? "saving" : saveStatus === "saved" ? "saved" : saveStatus === "error" ? "error" : ""}`}>
            {saveStatus === "saving" && <><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--amber)", animation: "pulse 1s infinite" }} />Saving…</>}
            {saveStatus === "saved" && <><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--emerald)" }} />Saved</>}
            {saveStatus === "error" && <><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--coral)" }} />Save failed</>}
            {saveStatus === "idle" && <><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />Session autosaves</>}
          </div>
          {integrityEvents > 0 && <div style={{ fontSize: 9, color: "var(--muted)" }}>{integrityEvents} integrity event{integrityEvents !== 1 ? "s" : ""} recorded</div>}
        </div>
      </div>

      <div className="runner-grid">
        <aside className="task-rail panel">
          <div className="panel-kicker">INVESTIGATION TASKS</div>
          <div className="task-list">
            {tasks.map((task, index) => {
              const done = isAnswered(answers[task.id]);
              return (
                <button key={task.id} className={`task-list-item ${index === taskIndex ? "active" : ""}`} onClick={() => changeTask(index)}>
                  <span className="task-index">{done ? <Check size={14} /> : String(index + 1).padStart(2, "0")}</span>
                  <span className="task-list-copy"><strong>{task.title}</strong><small>{task.skill === "evidence" ? "Evidence analysis" : task.skill === "risk" ? "Risk & triage" : "Communication"}</small></span>
                  <span className={`task-status ${done ? "done" : ""}`} />
                </button>
              );
            })}
          </div>
          <div className="task-rail-foot"><span>{answeredCount} of {tasks.length} answered</span><span>{Math.round((answeredCount / tasks.length) * 100)}%</span></div>
        </aside>

        <section className="task-workspace panel">
          {workspace === "evidence" && (
            <EvidenceVault
              evidence={attempt.scenario.evidence}
              selectedEvidence={selectedEvidence}
              currentTask={currentTask}
              currentAnswer={currentAnswer}
              pinnedIds={pinnedIds}
              notes={evidenceNotes}
              onTogglePin={togglePinEvidence}
              onSaveNote={saveEvidenceNote}
              onCiteEvidence={(ev) => citeSnippetInWrittenTask(`[Evidence: ${ev.title} (${ev.source})] `)}
              onOpenEvidence={(id) => void openEvidence(id)}
              onCloseEvidence={() => setActiveEvidence(null)}
              onSaveAnswer={(task, answer) => void saveAnswer(task, answer)}
            />
          )}
          {workspace === "triage" && (
            <TriageWorkspace
              scenario={attempt.scenario}
              currentTask={currentTask}
              currentAnswer={currentAnswer}
              allAnswers={answers}
              onOpenEvidence={(id) => { setWorkspace("evidence"); void openEvidence(id); }}
              onSaveAnswer={(task, answer) => void saveAnswer(task, answer)}
            />
          )}
          {workspace === "inbox" && (
            <StakeholderInbox
              messages={attempt.scenario.messages}
              selectedMessage={selectedMessage}
              currentTask={currentTask}
              currentAnswer={currentAnswer}
              readIds={readMsgIds}
              starredIds={starredMsgIds}
              pinnedEvidence={attempt.scenario.evidence.filter((e) => pinnedIds.includes(e.id))}
              onToggleStar={toggleStarMessage}
              onCiteSnippet={citeSnippetInWrittenTask}
              onOpenMessage={(id) => void openMessage(id)}
              onCloseMessage={() => setActiveMessage(null)}
              onSaveAnswer={(task, answer) => void saveAnswer(task, answer)}
            />
          )}
        </section>

        <aside className="task-context panel">
          <div className="panel-kicker">CURRENT TASK</div>
          <div className="context-title">{currentTask.title}</div>
          <div className="context-skill">{currentTask.skill === "evidence" ? "Evidence Analysis & Validation" : currentTask.skill === "risk" ? "Security Risk Assessment & Triage" : "Compliance & Stakeholder Communication"}</div>
          <div className="context-prompt">{currentTask.prompt}</div>
          <div className="context-points"><span>Available points</span><strong>{currentTask.maxPoints}</strong></div>
          <div className="context-separator" /><div className="panel-kicker">SUPPORTING EVIDENCE</div>
          <div className="context-evidence">
            {currentTask.evidenceRefs.map((id) => {
              const item = evidenceById.get(id);
              return item ? <button key={id} onClick={() => { setWorkspace("evidence"); void openEvidence(id); }}><FileSearch size={14} /><span>{item.title}</span><ArrowRight size={13} className="context-arrow" /></button> : null;
            })}
          </div>
          <div className="context-separator" />
          <div className="guidance-box"><strong>Evaluator guidance</strong><span>{currentTask.guidance}</span></div>
        </aside>
      </div>

      <div className="runner-bottom">
        <div className="bottom-note"><span className="status-dot" /> Your decisions and evidence views are recorded for assessment.</div>
        <div className="runner-bottom-actions">
          <button className="button button-secondary" onClick={() => changeTask(Math.max(taskIndex - 1, 0))} disabled={taskIndex === 0}><ArrowLeft size={15} /> Previous</button>
          <button className="button button-secondary" onClick={() => changeTask(Math.min(taskIndex + 1, tasks.length - 1))} disabled={taskIndex === tasks.length - 1}>Next task <ArrowRight size={15} /></button>
          <button className="button button-primary" onClick={() => setShowSubmitModal(true)} disabled={busy}>{busy ? "Submitting…" : "Submit assessment"}<Send size={15} /></button>
        </div>
      </div>
      {error && <div className="inline-error"><X size={14} /> {error}</div>}
      <div className="runner-honesty-note"><ShieldCheck size={13} /> Written responses are evaluated using a transparent keyword rubric and marked for human review.</div>

      <SubmitModal
        open={showSubmitModal}
        unansweredTasks={unansweredTasks}
        onReturn={() => setShowSubmitModal(false)}
        onSubmit={() => void submitAssessment()}
        onClose={() => setShowSubmitModal(false)}
        busy={busy}
      />
    </motion.div>
  );
}
