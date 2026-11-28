"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Award, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { BadgeCard, type BadgeItem } from "@/components/ui/badge-card";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";

type BadgesResponse = {
  earnedCount: number;
  totalCount: number;
  badges: BadgeItem[];
};

export default function BadgesPage() {
  const [data, setData] = useState<BadgesResponse | null>(null);
  const [filter, setFilter] = useState<"all" | "earned" | "locked">("all");
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<BadgesResponse>("badges")
      .then(setData)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load badges."));
  }, []);

  if (!data && !error) return <SignalLoader label="Loading your credentials & badges" />;

  const visible = (data?.badges || []).filter((b) => {
    if (filter === "earned") return b.earned;
    if (filter === "locked") return !b.earned;
    return true;
  });

  const pct = data && data.totalCount > 0 ? Math.round((data.earnedCount / data.totalCount) * 100) : 0;

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CREDENTIALS &amp; MILESTONES</div>
          <h1>Your Badges</h1>
          <p>Earn verified cybersecurity badges by signing up, completing the foundational diagnostic, and mastering all six NIST CSF 2.0 assessments.</p>
        </div>
        {data && (
          <div className="catalogue-count">
            <strong>{data.earnedCount} / {data.totalCount}</strong>
            <span>BADGES EARNED</span>
          </div>
        )}
      </div>

      {error && <div className="inline-error">{error}</div>}

      {data && (
        <Panel>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="metric-icon"><Award size={17} /></span>
              <div>
                <strong style={{ fontSize: 13 }}>Credential Progress ({pct}%)</strong>
                <div style={{ fontSize: 11, color: "var(--text-soft)" }}>
                  {data.earnedCount} unlocked · {data.totalCount - data.earnedCount} remaining
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {(["all", "earned", "locked"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`button ${filter === tab ? "button-primary" : "button-secondary"}`}
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 11, textTransform: "capitalize" }}
                  onClick={() => setFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="progress-track"><i style={{ width: `${pct}%` }} /></div>
        </Panel>
      )}

      <div className="badges-grid">
        {visible.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} />
        ))}
      </div>

      {visible.length === 0 && (
        <Panel>
          <div className="empty-inline">
            <ShieldCheck size={20} />
            <div>
              <strong>No badges in this filter</strong>
              <span>Switch filters or complete an assessment to unlock more credentials.</span>
            </div>
          </div>
        </Panel>
      )}
    </motion.div>
  );
}
