"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Clock3, FileSearch, RotateCcw, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";

type Scenario = { slug: string; title: string; pillar: string; function: string; level: string; minutes: number; summary: string; briefing: string; objectives: string[]; tasks: { id: string; title: string; skill: string; maxPoints: number; workspace: string }[]; evidence: { id: string; title: string; type: string; description: string }[]; messages: { id: string; from: string; subject: string }[] };
type AttemptSummary = { id: string; scenarioSlug: string; attemptNumber: number; status: string; startedAt: string; overallScore: number | null };

export default function AssessmentOverviewPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [priorAttempts, setPriorAttempts] = useState<AttemptSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    apiFetch<Scenario>(`assessments/${params.slug}`).then(setScenario).catch((caught) => setError(caught.message));
    apiFetch<{ items: AttemptSummary[] }>("attempts")
      .then((res) => setPriorAttempts((res.items || []).filter((a) => a.scenarioSlug === params.slug)))
      .catch(() => {});
  }, [params.slug]);

  async function start() {
    if (!scenario || busy) return;
    setBusy(true);
    setError("");
    try {
      const attempt = await apiFetch<{ id: string }>("attempts", { method: "POST", body: JSON.stringify({ scenarioSlug: scenario.slug }) });
      router.push(`/attempts/${attempt.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start assessment.");
      setBusy(false);
    }
  }

  if (!scenario && !error) return <SignalLoader label="Preparing scenario briefing" />;
  if (!scenario) return <div className="empty-state"><h2>Scenario unavailable</h2><p>{error}</p><Link href="/assessments" className="button button-secondary">Back to catalogue</Link></div>;

  const inProgress = priorAttempts.find((a) => a.status !== "completed");
  const nextAttemptNumber = priorAttempts.length + 1;

  return (
    <motion.div className="page-stack overview-page" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Link href="/assessments" className="back-link"><ArrowLeft size={15} /> Assessment catalogue</Link>
      <div className="scenario-hero"><div className="scenario-hero-copy"><div className="eyebrow">{scenario.function} / {scenario.pillar}</div><h1>{scenario.title}</h1><p>{scenario.summary}</p><div className="scenario-tags"><span><Clock3 size={14} /> {scenario.minutes} minutes</span><span><FileSearch size={14} /> {scenario.evidence.length} evidence records</span><span><Target size={14} /> {scenario.tasks.length} tasks</span></div></div><div className="scenario-emblem"><ShieldCheck size={46} strokeWidth={1.25} /><span>ASSESSMENT<br />SCENARIO</span></div></div>
      <div className="scenario-overview-grid">
        <Panel><div className="panel-kicker">INCIDENT BRIEFING</div><h2>Situation overview</h2><p className="briefing-copy">{scenario.briefing}</p><div className="panel-divider" /><div className="panel-kicker">INVESTIGATION OBJECTIVES</div><div className="objective-list">{scenario.objectives.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></div>)}</div></Panel>
        <div className="scenario-side-stack">
          <Panel><div className="panel-kicker">ASSESSMENT CONTENT</div><div className="scenario-stat-row"><span>Evidence records</span><strong>{scenario.evidence.length}</strong></div><div className="scenario-stat-row"><span>Stakeholder messages</span><strong>{scenario.messages.length}</strong></div><div className="scenario-stat-row"><span>Interactive tasks</span><strong>{scenario.tasks.length}</strong></div><div className="scenario-stat-row"><span>Available points</span><strong>100</strong></div></Panel>
          <Panel><div className="panel-kicker">COMPETENCIES</div><div className="competency-mini"><span>Evidence Analysis & Validation</span><b>30%</b></div><div className="competency-mini"><span>Security Risk Assessment & Triage</span><b>40%</b></div><div className="competency-mini"><span>Compliance & Stakeholder Communication</span><b>30%</b></div></Panel>
          {priorAttempts.length > 0 && (
            <Panel>
              <div className="panel-kicker">YOUR ATTEMPTS ({priorAttempts.length})</div>
              <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                {priorAttempts.slice(0, 4).map((att) => (
                  <Link
                    key={att.id}
                    href={att.status === "completed" ? `/results/${att.id}/assessment-summary` : `/attempts/${att.id}`}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, border: "1px solid var(--line)", background: "rgba(255,255,255,0.02)", fontSize: 12 }}
                  >
                    <span><strong>Attempt #{att.attemptNumber}</strong> · <small style={{ color: "var(--muted)" }}>{att.status === "completed" ? "Completed" : "In progress"}</small></span>
                    <strong>{att.overallScore !== null ? `${att.overallScore}` : "Resume →"}</strong>
                  </Link>
                ))}
              </div>
            </Panel>
          )}
          <div className="integrity-banner" style={{ marginBottom: 8 }}><span>ℹ️</span><span>This assessment records focus changes, tab switches and clipboard events for evaluator review. No webcam or microphone access is used.</span></div>
          {inProgress && (
            <Link href={`/attempts/${inProgress.id}`} className="button button-primary start-assessment-button" style={{ marginBottom: 8 }}>
              Resume Attempt #{inProgress.attemptNumber} <ArrowRight size={16} />
            </Link>
          )}
          <button className={`button ${inProgress ? "button-secondary" : "button-primary"} start-assessment-button`} onClick={() => void start()} disabled={busy}>
            {priorAttempts.length > 0 ? <RotateCcw size={15} /> : null}
            {busy ? "Preparing your attempt…" : priorAttempts.length > 0 ? `Retake assessment (Attempt #${nextAttemptNumber})` : "Begin investigation (Attempt #1)"}
            <ArrowRight size={16} />
          </button>
          {error && <div className="inline-error">{error}</div>}
          <p className="scenario-disclaimer">Fictional tabletop exercise. No production systems are accessed.</p>
        </div>
      </div>
      <Panel><div className="panel-heading"><div><div className="panel-kicker">TASK SEQUENCE</div><h2>What you'll work through</h2></div><span className="workspace-count">{scenario.tasks.length} STEPS</span></div><div className="scenario-task-sequence">{scenario.tasks.map((task, index) => <div key={task.id}><span className="sequence-index">{String(index + 1).padStart(2, "0")}</span><div><strong>{task.title}</strong><small>{task.skill === "evidence" ? "Evidence analysis" : task.skill === "risk" ? "Risk & triage" : "Stakeholder communication"} · {task.maxPoints} points</small></div></div>)}</div></Panel>
    </motion.div>
  );
}
