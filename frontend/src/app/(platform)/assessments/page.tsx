"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { apiFetch } from "@/lib/api";
import { AssessmentCard } from "@/features/assessment/components/assessment-card";
import { SignalLoader } from "@/components/ui/signal-loader";
import { CoreWorkspacesSection } from "@/components/ui/core-workspaces";

type Assessment = { slug: string; title: string; pillar: string; function: string; level: string; minutes: number; summary: string; taskCount: number; evidenceCount: number };

export default function AssessmentsPage() {
  const [items, setItems] = useState<Assessment[]>([]);
  const [attempts, setAttempts] = useState<{ id: string; status: string }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    apiFetch<{ items: Assessment[] }>("assessments").then((data) => setItems(data.items)).catch((caught) => setError(caught.message));
    apiFetch<{ recentAttempts: { id: string; status: string }[] }>("dashboard")
      .then((d) => setAttempts(d.recentAttempts || []))
      .catch(() => {});
  }, []);
  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading"><div><div className="eyebrow">SCENARIO LIBRARY / SIX SECURITY FUNCTIONS</div><h1>Assessment catalogue</h1><p>Six end-to-end scenarios. One consistent evaluation model. Each investigation is independently playable.</p></div><div className="catalogue-count"><strong>{items.length || "—"}</strong><span>SCENARIOS</span></div></div>
      <div className="catalogue-intro"><div><strong>One cohesive assessment experience</strong><span>Evidence, triage decisions and stakeholder communication contribute to the same three competency scores.</span></div><div className="skill-weight-strip"><span>Evidence <b>30%</b></span><span>Risk <b>40%</b></span><span>Communication <b>30%</b></span></div></div>
      <CoreWorkspacesSection
        inProgressAttemptId={attempts.find((a) => a.status !== "completed")?.id}
        completedAttemptId={attempts.find((a) => a.status === "completed")?.id}
      />
      {error && <div className="inline-error">{error}</div>}
      {items.length === 0 && !error ? <SignalLoader label="Loading scenario library" /> : <div id="scenario-catalogue" className="assessment-grid">{items.map((item, index) => <motion.div key={item.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.045 }}><AssessmentCard assessment={item} /></motion.div>)}</div>}
      <div className="catalogue-footnote">All scenarios are fictional. They are designed for skills assessment and do not connect to operational infrastructure.</div>
    </motion.div>
  );
}
