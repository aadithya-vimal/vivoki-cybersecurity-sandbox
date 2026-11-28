"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Lightbulb, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { ScoreRing } from "@/components/ui/score-ring";
import { SignalLoader } from "@/components/ui/signal-loader";

type Result = {
  scenarioSlug: string;
  scenarioTitle: string;
  attemptNumber?: number;
  overallScore: number;
  performanceBand: string;
  skills: Record<string, { name: string; weight: number; earned: number; maxPoints: number; percentage: number }>;
  taskResults: {
    taskId: string; title: string; skill: string; earned: number; maxPoints: number; percentage: number;
    detail: {
      rationale: string;
      depthNote?: string;
      humanReviewRecommended?: boolean;
      criteria?: { label?: string; correct?: boolean; points?: number; maxPoints?: number; matchedTerms?: string[] }[];
    };
  }[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  evaluationNotice?: string;
  methodology: string;
  activity: { trackedActions: number; answersSubmitted: number };
};

export function ResultSummary() {
  const params = useParams<{ attemptId: string }>();
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);
  const [retaking, setRetaking] = useState(false);
  const [error, setError] = useState("");

  async function retakeAssessment() {
    if (!result || retaking) return;
    setRetaking(true);
    try {
      const created = await apiFetch<{ id: string }>("attempts", {
        method: "POST",
        body: JSON.stringify({ scenarioSlug: result.scenarioSlug }),
      });
      router.push(`/attempts/${created.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start retake.");
      setRetaking(false);
    }
  }

  useEffect(() => {
    let alive = true;
    apiFetch<Result>(`results/${params.attemptId}`).then((data) => { if (alive) setResult(data); })
      .catch((caught) => { if (alive) setError(caught instanceof Error ? caught.message : "Unable to load results."); });
    return () => { alive = false; };
  }, [params.attemptId]);

  if (!result && !error) return <SignalLoader label="Preparing Assessment Summary" />;
  if (!result) return <div className="empty-state"><h2>Results unavailable</h2><p>{error}</p><button className="button button-secondary" onClick={() => router.push("/assessments")}>Return to assessments</button></div>;

  const skillOrder = ["evidence", "risk", "communication"];
  return (
    <motion.div className="page-stack result-page" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Link href="/assessments" className="back-link"><ArrowLeft size={15} /> Assessment catalogue</Link>
      <div className="page-heading">
        <div><div className="eyebrow">ASSESSMENT SUMMARY · ATTEMPT #{result.attemptNumber ?? 1}</div><h1>Assessment Summary — {result.scenarioTitle}</h1><p>A final screen displaying the user&apos;s performance across the three skills.</p></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="button button-secondary" onClick={() => window.print()}><Download size={15} /> Print summary</button>
          <button className="button button-primary" onClick={() => void retakeAssessment()} disabled={retaking}><RotateCcw size={15} /> {retaking ? "Starting retake…" : "Retake assessment"}</button>
        </div>
      </div>
      <div className="result-hero panel">
        <div className="result-score-wrap"><ScoreRing value={result.overallScore} size={142} /><div><div className="panel-kicker">OVERALL SCORE</div><h2>{result.performanceBand}</h2><p>Weighted assessment result across three competencies.</p></div></div>
        <div className="result-hero-meta"><div><span>Tasks answered</span><strong>{result.activity.answersSubmitted}</strong></div><div><span>Actions tracked</span><strong>{result.activity.trackedActions}</strong></div></div>
      </div>
      <div className="result-section-head"><div className="panel-kicker">COMPETENCY BREAKDOWN</div><h2>Individual skill performance</h2></div>
      <div className="skill-result-grid">
        {skillOrder.map((key) => {
          const skill = result.skills[key];
          return <Panel key={key}><div className="skill-result-top"><div><div className="panel-kicker">{skill.weight}% WEIGHT</div><h3>{skill.name}</h3></div><ScoreRing value={skill.percentage} size={84} /></div><div className="skill-points"><strong>{skill.earned.toFixed(1)}</strong><span>/ {skill.maxPoints} points</span></div><div className="progress-track"><i style={{ width: `${skill.percentage}%` }} /></div></Panel>;
        })}
      </div>
      <div className="result-feedback-grid">
        <Panel><div className="panel-heading"><h2><CheckCircle2 size={17} /> Strengths</h2></div>{result.strengths.length ? <ul className="feedback-list positive">{result.strengths.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="muted-copy">No competency exceeded the 80% strength threshold in this attempt.</p>}</Panel>
        <Panel><div className="panel-heading"><h2><TriangleAlert size={17} /> Development areas</h2></div>{result.weaknesses.length ? <ul className="feedback-list">{result.weaknesses.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="muted-copy">No competency fell below the 65% development threshold.</p>}</Panel>
      </div>
      <Panel><div className="panel-heading"><h2><Lightbulb size={17} /> Improvement recommendations</h2></div>{result.recommendations.length ? <ul className="recommendation-list">{result.recommendations.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="muted-copy">Continue practising evidence-backed decision-making across all three competencies.</p>}</Panel>
      <Panel>
        <div className="panel-heading"><div><div className="panel-kicker">TASK-LEVEL FEEDBACK</div><h2>Scoring detail</h2></div><Link href="/rubric" className="text-link">Read scoring rubric <ArrowRight size={14} /></Link></div>
        <div style={{ marginBottom: 14, padding: "10px 13px", borderRadius: 10, border: "1px solid rgba(251, 146, 60, 0.35)", background: "rgba(251, 146, 60, 0.08)", fontSize: 12, color: "#fed7aa", lineHeight: 1.55 }}>
          <strong>Rudimentary Evaluation Notice (No Live AI):</strong>{" "}
          {result.evaluationNotice || "Live AI is not being used for written-response evaluation in this sandbox (reserved for production builds). Written responses receive a rudimentary deterministic evaluation and are flagged for human review."}
        </div>
        <div className="task-result-list">
          {result.taskResults.map((task) => (
            <div className="task-result-row" key={task.taskId}>
              <div className="task-result-main">
                <strong>{task.title}</strong>
                <small>{task.skill === "evidence" ? "Evidence analysis" : task.skill === "risk" ? "Risk & triage" : "Communication"}</small>
                <p>{task.detail.rationale}</p>
                {task.detail.depthNote && (
                  <p style={{ marginTop: 4, fontSize: 11, color: "#fed7aa" }}>{task.detail.depthNote}</p>
                )}
                {task.detail.criteria && task.detail.criteria.some((c) => c.label) && (
                  <div style={{ marginTop: 8, display: "grid", gap: 4 }}>
                    {task.detail.criteria.filter((c) => c.label).map((c, idx) => (
                      <div key={idx} style={{ fontSize: 11, color: (c.points ?? 0) > 0 ? "#6ee7b7" : "var(--muted)", display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <span>• {c.label} {c.matchedTerms && c.matchedTerms.length > 0 ? `(matched: ${c.matchedTerms.join(", ")})` : "(no match)"}</span>
                        <strong>{c.points ?? 0} / {c.maxPoints ?? 0}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="task-result-score"><strong>{task.earned.toFixed(1)}</strong><span>/ {task.maxPoints}</span><small>{task.percentage}%</small></div>
            </div>
          ))}
        </div>
        <div className="methodology-note"><ShieldCheck size={15} /><span>{result.methodology}</span></div>
      </Panel>
      <div className="result-footer-actions">
        <Link href="/assessments" className="button button-secondary">Explore other assessments</Link>
        <button className="button button-secondary" onClick={() => void retakeAssessment()} disabled={retaking}><RotateCcw size={15} /> {retaking ? "Starting retake…" : "Retake this assessment"}</button>
        <Link href="/dashboard" className="button button-primary">Return to overview <ArrowRight size={15} /></Link>
      </div>
      <p className="result-disclaimer">Scores are generated by the published deterministic rubric. Written responses receive keyword-criterion credit and are flagged for human review; this report is not a certification or a finding about real-world security posture.</p>
    </motion.div>
  );
}
