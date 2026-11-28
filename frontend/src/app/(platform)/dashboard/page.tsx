"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, BookOpen, CirclePlay, Clock3, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { ScoreTrend, type ScoreTrendPoint } from "@/components/visuals/score-trend";
import { OperationsMap } from "@/components/visuals/operations-map";
import { SignalLoader } from "@/components/ui/signal-loader";

type DashboardData = {
  totalAssessments: number; started: number; completed: number; averageScore: number | null;
  performanceTrend: ScoreTrendPoint[];
  recentAttempts: { id: string; title: string; status: string; startedAt: string; score: number | null }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [trendMode, setTrendMode] = useState<"overall" | "competencies">("overall");
  const [error, setError] = useState("");
  useEffect(() => { apiFetch<DashboardData>("dashboard").then(setData).catch((caught) => setError(caught.message)); }, []);

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading"><div><div className="eyebrow">OVERVIEW / LEARNER WORKSPACE</div><h1>Good to have you here.</h1><p>Your investigations, assessment activity and capability progress in one place.</p></div><Link href="/assessments" className="button button-primary"><CirclePlay size={16} /> Explore assessments</Link></div>
      {error && <div className="inline-error">{error}</div>}
      {!data ? <SignalLoader label="Loading workspace metrics" /> : <>
        <div className="metric-grid">
          <Metric icon={<ShieldCheck size={17} />} label="Available assessments" value={data.totalAssessments} detail="Across six security functions" />
          <Metric icon={<ClipboardMark />} label="Assessments started" value={data.started} detail="Your investigation history" />
          <Metric icon={<BadgeCheck size={17} />} label="Completed" value={data.completed} detail="Submitted assessments" />
          <Metric icon={<Target size={17} />} label="Average score" value={data.averageScore === null ? "—" : `${data.averageScore}`} detail="Weighted out of 100" />
        </div>
        {data.completed > 0 ? (
          <div className="dashboard-grid-main">
            <Panel>
              <div className="panel-heading">
                <div><div className="panel-kicker">CAPABILITY SNAPSHOT</div><h2>Assessment performance</h2></div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    className={`button ${trendMode === "overall" ? "button-primary" : "button-secondary"}`}
                    style={{ minHeight: 28, padding: "0 10px", fontSize: 11 }}
                    onClick={() => setTrendMode("overall")}
                  >
                    Overall
                  </button>
                  <button
                    type="button"
                    className={`button ${trendMode === "competencies" ? "button-primary" : "button-secondary"}`}
                    style={{ minHeight: 28, padding: "0 10px", fontSize: 11 }}
                    onClick={() => setTrendMode("competencies")}
                  >
                    Competencies
                  </button>
                </div>
              </div>
              {trendMode === "overall" ? (
                <div className="chart-legend"><span><i /> Weighted readiness score</span><small>{data.completed} completed {data.completed === 1 ? "attempt" : "attempts"} · Scale 0–100</small></div>
              ) : (
                <div className="chart-legend" style={{ gap: 12, flexWrap: "wrap" }}>
                  <span><i style={{ background: "#43c7bd" }} /> Evidence (30%)</span>
                  <span><i style={{ background: "#f5a524" }} /> Risk (40%)</span>
                  <span><i style={{ background: "#6ea8fe" }} /> Communication (30%)</span>
                </div>
              )}
              <ScoreTrend data={data.performanceTrend ?? []} mode={trendMode} />
              <div className="chart-caption">Chronological performance across your submitted assessments. Hover any point for scenario and competency details.</div>
            </Panel>
            <Panel>
              <div className="panel-heading"><div><div className="panel-kicker">HOW THE WORKSPACE CONNECTS</div><h2>Investigation flow</h2></div><span className="live-label"><i /> LIVE MODEL</span></div>
              <OperationsMap />
              <div className="map-footnote">Evidence informs triage. Decisions are recorded and evaluated in context.</div>
            </Panel>
          </div>
        ) : (
          <Panel>
            <div style={{ textAlign: "center", padding: "32px 24px" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🛡️</div>
              <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Start your first assessment</h2>
              <p style={{ margin: "0 0 20px", color: "var(--text-soft)", fontSize: 13 }}>
                Complete an assessment to see your competency performance, score trends and investigation history here.
              </p>
              <Link href="/assessments" className="button button-primary">Browse assessments</Link>
            </div>
          </Panel>
        )}
        <Panel>
          <div className="panel-heading"><div><div className="panel-kicker">RECENT ACTIVITY</div><h2>Your assessments</h2></div><Link href="/assessments" className="text-link">View all <ArrowRight size={14} /></Link></div>
          {data.recentAttempts.length === 0 ? <div className="empty-inline"><BookOpen size={20} /><div><strong>No assessment activity yet</strong><span>Choose a scenario to begin your first investigation.</span></div><Link href="/assessments" className="button button-secondary">Browse scenarios</Link></div> : <div className="recent-list">{data.recentAttempts.map((item) => <div className="recent-row" key={item.id}><span className="recent-icon"><ShieldCheck size={16} /></span><div className="recent-main"><strong>{item.title}</strong><small>{new Date(item.startedAt).toLocaleString()}</small></div><span className={`status-tag ${item.status}`}>{item.status === "completed" ? "Completed" : "In progress"}</span>{item.score !== null && <strong className="recent-score">{item.score}</strong>}{item.status !== "completed" && <Link href={`/attempts/${item.id}`} className="button button-secondary" style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}>Continue</Link>}<Link className="icon-link" href={item.status === "completed" ? `/results/${item.id}` : `/attempts/${item.id}`}><ArrowRight size={15} /></Link></div>)}</div>}
        </Panel>
        <div className="dashboard-foot-grid"><div className="foot-note"><Clock3 size={16} /><div><strong>Designed for deliberate judgement</strong><span>Each scenario rewards evidence-based reasoning, proportionate action and clear communication.</span></div></div><div className="foot-note"><ShieldCheck size={16} /><div><strong>Fictional, contained exercises</strong><span>No real systems, accounts or networks are accessed by these assessments.</span></div></div></div>
      </>}
    </motion.div>
  );
}

function Metric({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string | number; detail: string }) {
  return <Panel><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-label">{label}</span></div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></Panel>;
}
function ClipboardMark() { return <BookOpen size={17} />; }
