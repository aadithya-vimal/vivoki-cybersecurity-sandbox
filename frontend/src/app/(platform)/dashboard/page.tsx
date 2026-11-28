"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Award, BadgeCheck, BookOpen, CheckCircle2, CirclePlay, Clock3, Compass, RotateCcw, ShieldCheck, Target, TriangleAlert } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import type { ScoreTrendPoint } from "@/components/visuals/score-trend";
import type { WellRoundednessPoint } from "@/components/visuals/well-roundedness-radar";
import { SignalLoader } from "@/components/ui/signal-loader";
import { CoreWorkspacesSection } from "@/components/ui/core-workspaces";

const ScoreTrend = dynamic(
  () => import("@/components/visuals/score-trend").then((m) => m.ScoreTrend),
  { ssr: false, loading: () => <div className="chart-wrap" /> },
);
const WellRoundednessRadar = dynamic(
  () => import("@/components/visuals/well-roundedness-radar").then((m) => m.WellRoundednessRadar),
  { ssr: false, loading: () => <div style={{ height: 265 }} /> },
);
const OperationsMap = dynamic(
  () => import("@/components/visuals/operations-map").then((m) => m.OperationsMap),
  { ssr: false, loading: () => <div className="operations-map" /> },
);

type DashboardData = {
  totalAssessments: number;
  started: number;
  completed: number;
  averageScore: number | null;
  baseline: { overallScore: number; completedAt: string } | null;
  wellRoundedness: WellRoundednessPoint[];
  strengths: string[];
  weaknesses: string[];
  earnedBadgesCount: number;
  totalBadgesCount: number;
  performanceTrend: ScoreTrendPoint[];
  recentAttempts: { id: string; scenarioSlug?: string; attemptNumber?: number; title: string; status: string; startedAt: string; score: number | null }[];
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [trendMode, setTrendMode] = useState<"overall" | "competencies">("overall");
  const [retakingId, setRetakingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { apiFetch<DashboardData>("dashboard").then(setData).catch((caught) => setError(caught.message)); }, []);

  async function retakeScenario(attemptId: string, scenarioSlug?: string) {
    if (!scenarioSlug || retakingId) return;
    setRetakingId(attemptId);
    try {
      const created = await apiFetch<{ id: string }>("attempts", {
        method: "POST",
        body: JSON.stringify({ scenarioSlug }),
      });
      router.push(`/attempts/${created.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start retake.");
      setRetakingId(null);
    }
  }

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading">
        <div>
          <div className="eyebrow">OVERVIEW / LEARNER WORKSPACE</div>
          <h1>Good to have you here.</h1>
          <p>Your investigations, intellectual well-roundedness, credentials and capability progress in one place.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/badges" className="button button-secondary"><Award size={16} /> Badges ({data ? `${data.earnedBadgesCount}/${data.totalBadgesCount}` : "—"})</Link>
          <Link href="/assessments" className="button button-primary"><CirclePlay size={16} /> Explore assessments</Link>
        </div>
      </div>

      {error && <div className="inline-error">{error}</div>}
      {!data ? <SignalLoader label="Loading workspace metrics" /> : <>
        {!data.baseline && (
          <Panel>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="metric-icon"><Compass size={18} /></span>
                <div>
                  <strong style={{ fontSize: 14 }}>Calibrate your foundational capability profile</strong>
                  <div style={{ fontSize: 12, color: "var(--text-soft)", marginTop: 2 }}>
                    Complete the 18-question diagnostic to unlock your starting well-roundedness radar and earn the Baseline Calibrated badge.
                  </div>
                </div>
              </div>
              <Link href="/onboarding" className="button button-primary">Start 18-question diagnostic <ArrowRight size={15} /></Link>
            </div>
          </Panel>
        )}

        <div className="metric-grid">
          <Metric icon={<ShieldCheck size={17} />} label="Available assessments" value={data.totalAssessments} detail="Across six security functions" />
          <Metric icon={<ClipboardMark />} label="Assessments started" value={data.started} detail="Your investigation history" />
          <Metric icon={<BadgeCheck size={17} />} label="Completed" value={data.completed} detail="Submitted assessments" />
          <Metric icon={<Target size={17} />} label="Average score" value={data.averageScore === null ? (data.baseline ? `${data.baseline.overallScore}` : "—") : `${data.averageScore}`} detail={data.averageScore === null && data.baseline ? "Baseline diagnostic score" : "Weighted out of 100"} />
        </div>

        {(data.baseline || data.completed > 0) && (
          <div className="dashboard-grid-main">
            <Panel>
              <div className="panel-heading">
                <div><div className="panel-kicker">INTELLECTUAL WELL-ROUNDEDNESS</div><h2>6-Domain Capability Radar</h2></div>
                <span className="panel-period">Baseline vs Mastery</span>
              </div>
              <div className="chart-legend" style={{ gap: 14 }}>
                <span><i style={{ background: "#48A9F5" }} /> Foundational Baseline</span>
                <span><i style={{ background: "#35D5CD" }} /> Current Mastery</span>
              </div>
              <WellRoundednessRadar data={data.wellRoundedness} />
            </Panel>

            <Panel>
              <div className="panel-heading">
                <div><div className="panel-kicker">CAPABILITY INSIGHTS</div><h2>Strengths &amp; Growth Areas</h2></div>
                <Link href="/badges" className="text-link">{data.earnedBadgesCount} badges earned <ArrowRight size={14} /></Link>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#56C99A", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={14} /> POINTS OF STRENGTH
                  </div>
                  {data.strengths.length > 0 ? (
                    <ul className="feedback-list positive">
                      {data.strengths.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  ) : (
                    <p className="muted-copy">Complete scenarios above 75% to highlight domain strengths.</p>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#E9B45B", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                    <TriangleAlert size={14} /> POINTS OF WEAKNESS / GROWTH
                  </div>
                  {data.weaknesses.length > 0 ? (
                    <ul className="feedback-list">
                      {data.weaknesses.map((w) => <li key={w}>{w}</li>)}
                    </ul>
                  ) : (
                    <p className="muted-copy">No domain currently below threshold.</p>
                  )}
                </div>
              </div>
            </Panel>
          </div>
        )}

        {(data.completed > 0 || (data.performanceTrend && data.performanceTrend.length > 0)) ? (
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
                <div className="chart-legend"><span><i /> Weighted readiness score</span><small>{data.performanceTrend.length} {data.performanceTrend.length === 1 ? "milestone" : "milestones"} (baseline + scenarios) · Scale 0–100</small></div>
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
              <div style={{ fontSize: 44, marginBottom: 10 }}>🛡️</div>
              <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Start your first full scenario assessment</h2>
              <p style={{ margin: "0 0 20px", color: "var(--text-soft)", fontSize: 13 }}>
                Complete an assessment to plot your chronological score trend and unlock domain credentials.
              </p>
              <Link href="/assessments" className="button button-primary">Browse assessments</Link>
            </div>
          </Panel>
        )}

        <CoreWorkspacesSection
          inProgressAttemptId={data.recentAttempts.find((a) => a.status !== "completed")?.id}
          completedAttemptId={data.recentAttempts.find((a) => a.status === "completed")?.id}
        />

        <Panel>
          <div className="panel-heading"><div><div className="panel-kicker">RECENT ACTIVITY</div><h2>Your assessments</h2></div><Link href="/assessments" className="text-link">View all <ArrowRight size={14} /></Link></div>
          {data.recentAttempts.length === 0 ? <div className="empty-inline"><BookOpen size={20} /><div><strong>No assessment activity yet</strong><span>Choose a scenario to begin your first investigation.</span></div><Link href="/assessments" className="button button-secondary">Browse scenarios</Link></div> : <div className="recent-list">{data.recentAttempts.map((item) => <div className="recent-row" key={item.id}><span className="recent-icon"><ShieldCheck size={16} /></span><div className="recent-main"><strong>{item.title} <span style={{ marginLeft: 6, padding: "2px 6px", borderRadius: 6, background: "rgba(59,130,246,0.16)", color: "#93c5fd", fontSize: 10 }}>Attempt #{item.attemptNumber ?? 1}</span></strong><small>{new Date(item.startedAt).toLocaleString()}</small></div><span className={`status-tag ${item.status}`}>{item.status === "completed" ? "Completed" : "In progress"}</span>{item.score !== null && <strong className="recent-score">{item.score}</strong>}{item.status === "completed" && item.scenarioSlug ? <button type="button" className="button button-secondary" style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }} onClick={() => void retakeScenario(item.id, item.scenarioSlug)} disabled={retakingId === item.id}><RotateCcw size={12} /> {retakingId === item.id ? "Starting…" : "Retake"}</button> : <Link href={`/attempts/${item.id}`} className="button button-secondary" style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}>Continue</Link>}<Link className="icon-link" href={item.status === "completed" ? `/results/${item.id}/assessment-summary` : `/attempts/${item.id}`}><ArrowRight size={15} /></Link></div>)}</div>}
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
