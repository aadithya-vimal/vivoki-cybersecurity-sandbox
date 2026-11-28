"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Compass, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Brand } from "@/components/ui/brand";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";
import { BadgeCard, type BadgeItem } from "@/components/ui/badge-card";
import { WorkspaceTransition } from "@/components/ui/workspace-transition";

const WellRoundednessRadar = dynamic(
  () => import("@/components/visuals/well-roundedness-radar").then((m) => m.WellRoundednessRadar),
  { ssr: false, loading: () => <div style={{ height: 265 }} /> },
);

type BaselineQuestion = {
  id: string;
  skill: "evidence" | "risk" | "communication";
  domain: string;
  prompt: string;
  options: string[];
};

type BaselineResult = {
  overallScore: number;
  skills: Record<string, { name: string; weight: number; percentage: number; correct: number; total: number }>;
  domains: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  completedAt: string;
};

export default function OnboardingDiagnosticPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [questions, setQuestions] = useState<BaselineQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BaselineResult | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<BadgeItem[]>([]);
  const [transitioning, setTransitioning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    apiFetch<{ questions: BaselineQuestion[]; result: BaselineResult | null }>("users/baseline")
      .then((data) => {
        setQuestions(data.questions || []);
        if (data.result) setResult(data.result);
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load diagnostic."))
      .finally(() => setLoading(false));
  }, [session]);

  const radarData = useMemo(() => {
    if (!result) return [];
    return Object.entries(result.domains).map(([domain, score]) => ({
      domain,
      baseline: score,
      current: score,
    }));
  }, [result]);

  async function submitDiagnostic() {
    setSubmitting(true);
    setError("");
    try {
      const resp = await apiFetch<{ result: BaselineResult; earnedBadges: BadgeItem[] }>("users/baseline", {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setResult(resp.result);
      setEarnedBadges(resp.earnedBadges || []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to submit diagnostic.");
    } finally {
      setSubmitting(false);
    }
  }

  function enterWorkspace() {
    setTransitioning(true);
    setTimeout(() => {
      router.replace("/dashboard");
    }, 1350);
  }

  if (isPending || !session || loading) {
    return (
      <div className="full-screen-loader">
        <SignalLoader label="Loading foundational cybersecurity diagnostic" />
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const pct = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  return (
    <div className="onboarding-shell">
      <AnimatePresence>
        {transitioning && (
          <WorkspaceTransition
            title="Baseline Calibrated — Entering Workspace"
            subtitle="Loading your personalised capability radar, badges, and six NIST CSF 2.0 assessments…"
          />
        )}
      </AnimatePresence>

      <header className="onboarding-header">
        <Brand />
        <div className="environment-chip">
          <Compass size={13} /> FOUNDATIONAL DIAGNOSTIC ({questions.length} QUESTIONS)
        </div>
      </header>

      <main className="onboarding-main">
        {error && <div className="inline-error">{error}</div>}

        {result ? (
          <motion.div className="page-stack" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="page-heading">
              <div>
                <div className="eyebrow"><Sparkles size={13} /> DIAGNOSTIC COMPLETE</div>
                <h1>Your Foundational Capability Profile</h1>
                <p>These baseline scores calibrate your starting radar across all six NIST CSF 2.0 domains and three core competencies.</p>
              </div>
              <button className="button button-primary" onClick={enterWorkspace}>
                Enter main workspace <ArrowRight size={16} />
              </button>
            </div>

            <div className="metric-grid">
              <Panel>
                <div className="metric-top"><span className="metric-icon"><ShieldCheck size={17} /></span><span className="metric-label">Baseline Score</span></div>
                <div className="metric-value">{result.overallScore}</div>
                <div className="metric-detail">Weighted out of 100</div>
              </Panel>
              {["evidence", "risk", "communication"].map((k) => {
                const sk = result.skills[k];
                return (
                  <Panel key={k}>
                    <div className="metric-top"><span className="metric-icon"><Compass size={17} /></span><span className="metric-label">{sk.name}</span></div>
                    <div className="metric-value">{sk.percentage}%</div>
                    <div className="metric-detail">{sk.correct} / {sk.total} correct ({sk.weight}% weight)</div>
                  </Panel>
                );
              })}
            </div>

            <div className="dashboard-grid-main">
              <Panel>
                <div className="panel-heading">
                  <div><div className="panel-kicker">INTELLECTUAL WELL-ROUNDEDNESS</div><h2>6-Domain Capability Radar</h2></div>
                  <span className="panel-period">Foundational baseline</span>
                </div>
                <WellRoundednessRadar data={radarData} />
              </Panel>

              <Panel>
                <div className="panel-heading">
                  <div><div className="panel-kicker">DIAGNOSTIC INSIGHTS</div><h2>Strengths &amp; Growth Areas</h2></div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#56C99A", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                      <CheckCircle2 size={14} /> POINTS OF STRENGTH
                    </div>
                    <ul className="feedback-list positive">
                      {result.strengths.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#E9B45B", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                      <TriangleAlert size={14} /> POINTS OF WEAKNESS / GROWTH
                    </div>
                    {result.weaknesses.length > 0 ? (
                      <ul className="feedback-list">
                        {result.weaknesses.map((w) => <li key={w}>{w}</li>)}
                      </ul>
                    ) : (
                      <p className="muted-copy">Balanced foundational performance across all three core competencies.</p>
                    )}
                  </div>
                </div>
              </Panel>
            </div>

            {earnedBadges.length > 0 && (
              <Panel>
                <div className="panel-heading">
                  <div><div className="panel-kicker">CREDENTIALS UNLOCKED</div><h2>Earned Badges ({earnedBadges.length})</h2></div>
                  <Award size={18} style={{ color: "var(--accent)" }} />
                </div>
                <div className="badges-grid">
                  {earnedBadges.map((b) => <BadgeCard key={b.id} badge={b} />)}
                </div>
              </Panel>
            )}
          </motion.div>
        ) : currentQ ? (
          <motion.div className="page-stack" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Panel>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <div>
                  <div className="panel-kicker">QUESTION {currentIdx + 1} OF {questions.length} · {currentQ.domain}</div>
                  <h2 style={{ marginTop: 4 }}>Foundational Cybersecurity Diagnostic</h2>
                </div>
                <span className="workspace-count">{answeredCount} / {questions.length} ANSWERED ({pct}%)</span>
              </div>
              <div className="progress-track"><i style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} /></div>
            </Panel>

            <Panel>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span className={`function-tag ${currentQ.domain.toLowerCase()}`}>{currentQ.domain}</span>
                <span style={{ fontSize: 11, color: "var(--accent)" }}>
                  {currentQ.skill === "evidence" ? "Evidence Analysis & Validation" : currentQ.skill === "risk" ? "Security Risk Assessment & Triage" : "Compliance & Stakeholder Communication"}
                </span>
              </div>
              <h3 style={{ fontSize: 18, lineHeight: 1.45, margin: "0 0 18px", fontWeight: 560 }}>{currentQ.prompt}</h3>

              <div className="diagnostic-options">
                {currentQ.options.map((opt, idx) => {
                  const selected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`diagnostic-option ${selected ? "selected" : ""}`}
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                    >
                      <span className="diagnostic-letter">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={15} /> Previous
                </button>

                <div style={{ display: "flex", gap: 10 }}>
                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    >
                      Next question <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={submitting || answeredCount < questions.length}
                      onClick={() => void submitDiagnostic()}
                    >
                      {submitting ? "Scoring diagnostic…" : answeredCount < questions.length ? `Answer all ${questions.length} questions (${answeredCount}/${questions.length})` : "Complete diagnostic & view profile"}
                    </button>
                  )}
                </div>
              </div>
            </Panel>
          </motion.div>
        ) : null}
      </main>
    </div>
  );
}
