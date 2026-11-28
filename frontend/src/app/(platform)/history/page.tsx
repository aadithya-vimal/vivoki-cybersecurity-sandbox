"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, BookOpen, Clock3, History, RotateCcw, ShieldCheck, Target } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";

type AttemptHistoryItem = {
  id: string;
  scenarioSlug: string;
  attemptNumber: number;
  title: string;
  pillar: string;
  status: "in_progress" | "completed" | string;
  startedAt: string;
  submittedAt: string | null;
  overallScore: number | null;
};

export default function HistoryPage() {
  const router = useRouter();
  const [items, setItems] = useState<AttemptHistoryItem[] | null>(null);
  const [filter, setFilter] = useState<"all" | "in_progress" | "completed">("all");
  const [retakingId, setRetakingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ items: AttemptHistoryItem[] }>("attempts")
      .then((data) => setItems(data.items || []))
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load attempt history."));
  }, []);

  const stats = useMemo(() => {
    const list = items || [];
    const inProgress = list.filter((i) => i.status !== "completed");
    const completed = list.filter((i) => i.status === "completed");
    const scores = completed.map((i) => i.overallScore).filter((s): s is number => s !== null);
    const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "—";
    return { total: list.length, inProgressCount: inProgress.length, completedCount: completed.length, avg };
  }, [items]);

  const filtered = useMemo(() => {
    const list = items || [];
    if (filter === "in_progress") return list.filter((i) => i.status !== "completed");
    if (filter === "completed") return list.filter((i) => i.status === "completed");
    return list;
  }, [items, filter]);

  async function retake(item: AttemptHistoryItem) {
    if (retakingId) return;
    setRetakingId(item.id);
    try {
      const created = await apiFetch<{ id: string }>("attempts", {
        method: "POST",
        body: JSON.stringify({ scenarioSlug: item.scenarioSlug }),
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
          <div className="eyebrow"><History size={13} /> PERSONAL ATTEMPT LOG</div>
          <h1>Assessment History</h1>
          <p>View all started and completed assessments for your account, resume active investigations, review summaries, or retake scenarios.</p>
        </div>
        <Link href="/assessments" className="button button-primary">
          Browse scenarios <ArrowRight size={15} />
        </Link>
      </div>

      {error && <div className="inline-error">{error}</div>}

      {!items ? (
        <SignalLoader label="Loading your assessment history" />
      ) : (
        <>
          <div className="metric-grid">
            <Panel>
              <div className="metric-top"><span className="metric-icon"><History size={17} /></span><span className="metric-label">Total attempts</span></div>
              <div className="metric-value">{stats.total}</div>
              <div className="metric-detail">All started &amp; submitted runs</div>
            </Panel>
            <Panel>
              <div className="metric-top"><span className="metric-icon"><Clock3 size={17} /></span><span className="metric-label">In progress</span></div>
              <div className="metric-value">{stats.inProgressCount}</div>
              <div className="metric-detail">Ready to resume</div>
            </Panel>
            <Panel>
              <div className="metric-top"><span className="metric-icon"><BadgeCheck size={17} /></span><span className="metric-label">Completed</span></div>
              <div className="metric-value">{stats.completedCount}</div>
              <div className="metric-detail">Scored &amp; archived</div>
            </Panel>
            <Panel>
              <div className="metric-top"><span className="metric-icon"><Target size={17} /></span><span className="metric-label">Average score</span></div>
              <div className="metric-value">{stats.avg}</div>
              <div className="metric-detail">Across completed attempts</div>
            </Panel>
          </div>

          <Panel>
            <div className="panel-heading" style={{ alignItems: "center", flexWrap: "wrap" }}>
              <div>
                <div className="panel-kicker">YOUR ATTEMPTS</div>
                <h2>Started &amp; completed assessments</h2>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`button ${filter === "all" ? "button-primary" : "button-secondary"}`}
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                  onClick={() => setFilter("all")}
                >
                  All ({stats.total})
                </button>
                <button
                  type="button"
                  className={`button ${filter === "in_progress" ? "button-primary" : "button-secondary"}`}
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                  onClick={() => setFilter("in_progress")}
                >
                  In progress ({stats.inProgressCount})
                </button>
                <button
                  type="button"
                  className={`button ${filter === "completed" ? "button-primary" : "button-secondary"}`}
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                  onClick={() => setFilter("completed")}
                >
                  Completed ({stats.completedCount})
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="empty-inline">
                <BookOpen size={20} />
                <div>
                  <strong>No {filter === "all" ? "" : filter === "in_progress" ? "in-progress " : "completed "}assessments found</strong>
                  <span>Start a scenario from the assessment catalogue to track your attempts here.</span>
                </div>
                <Link href="/assessments" className="button button-secondary">Explore scenarios</Link>
              </div>
            ) : (
              <div className="recent-list">
                {filtered.map((item) => (
                  <div className="recent-row" key={item.id} style={{ padding: "12px 0", flexWrap: "wrap" }}>
                    <span className="recent-icon"><ShieldCheck size={16} /></span>
                    <div className="recent-main">
                      <strong>
                        {item.title}
                        <span style={{ marginLeft: 8, padding: "2px 7px", borderRadius: 6, background: "rgba(59,130,246,0.16)", color: "#93c5fd", fontSize: 10 }}>
                          Attempt #{item.attemptNumber}
                        </span>
                      </strong>
                      <small>
                        {item.pillar} · Started {new Date(item.startedAt).toLocaleString()}
                        {item.submittedAt ? ` · Submitted ${new Date(item.submittedAt).toLocaleString()}` : ""}
                      </small>
                    </div>
                    <span className={`status-tag ${item.status}`}>
                      {item.status === "completed" ? "Completed" : "In progress"}
                    </span>
                    {item.overallScore !== null && <strong className="recent-score">{item.overallScore}</strong>}
                    {item.status === "completed" ? (
                      <div style={{ display: "flex", gap: 8 }}>
                        <Link
                          href={`/results/${item.id}/assessment-summary`}
                          className="button button-primary"
                          style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                        >
                          Summary <ArrowRight size={13} />
                        </Link>
                        <button
                          type="button"
                          className="button button-secondary"
                          style={{ minHeight: 32, padding: "0 11px", fontSize: 11 }}
                          onClick={() => void retake(item)}
                          disabled={retakingId === item.id}
                        >
                          <RotateCcw size={12} /> {retakingId === item.id ? "Starting…" : "Retake"}
                        </button>
                      </div>
                    ) : (
                      <Link
                        href={`/attempts/${item.id}`}
                        className="button button-primary"
                        style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                      >
                        Resume <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </>
      )}
    </motion.div>
  );
}
