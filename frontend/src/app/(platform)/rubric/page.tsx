"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Panel } from "@/components/ui/panel";

const COMPETENCIES = [
  {
    id: "evidence",
    name: "Evidence Analysis & Validation",
    weight: 30,
    points: 30,
    color: "#3B82F6",
    focus: "Correlate source records, distinguish control design from operating effectiveness, separate observed facts from assumptions, and cite verifiable evidence.",
    recommendation: "Triggered below 80%: Cite source records and separate observed facts from assumptions before drawing conclusions.",
  },
  {
    id: "risk",
    name: "Security Risk Assessment & Triage",
    weight: 40,
    points: 40,
    color: "#F97316",
    focus: "Classify finding severity proportionately, assess business and regulatory impact, prioritise treatment plans, and select reversible containment actions.",
    recommendation: "Triggered below 80%: Practise severity prioritisation and choose reversible, proportionate risk-reduction actions.",
  },
  {
    id: "communication",
    name: "Compliance & Stakeholder Communication",
    weight: 30,
    points: 30,
    color: "#34D399",
    focus: "Apply policy and escalation paths, communicate uncertainty transparently, assign accountable owners, and define time-bound next steps.",
    recommendation: "Triggered below 80%: Make updates more evidence-led, explicit about uncertainty, and clear about owners and next steps.",
  },
];

const TASK_MECHANICS = [
  {
    type: "Single choice",
    rule: "Exact match (100% or 0%)",
    color: "#60A5FA",
    detail: "Awards full task points when the selected option matches the server-side answer key, or 0 points otherwise.",
  },
  {
    type: "Multi-select",
    rule: "F1 partial credit",
    color: "#F97316",
    detail: "Computes Precision = TP / selected and Recall = TP / expected, then awards maxPoints × (2 × Precision × Recall) / (Precision + Recall). Penalises both missed correct choices and extra false positives.",
  },
  {
    type: "Classification",
    rule: "Per-item proportional credit",
    color: "#34D399",
    detail: "Scores each finding item independently against its expected severity/category and awards maxPoints × (correct_count / total_items).",
  },
  {
    type: "Written response",
    rule: "Rudimentary deterministic + Human review (No live AI)",
    color: "#A78BFA",
    detail: "Live AI is NOT used in this sandbox (reserved for production builds). Normalises text, matches rubric keywords at word boundaries, applies a response-depth check (12+ words for full depth credit), and always flags humanReviewRecommended = true.",
  },
];

const BANDS = [
  { range: "85 – 100", label: "Strong operational judgement", color: "#34D399", note: "Demonstrates consistent evidence-backed reasoning, proportionate risk triage, and clear stakeholder communication." },
  { range: "70 – 84.9", label: "Capable with targeted development", color: "#60A5FA", note: "Sound core decisions with specific opportunities to sharpen precision, prioritisation, or communication structure." },
  { range: "50 – 69.9", label: "Developing capability", color: "#FB923C", note: "Partial alignment with rubric expectations; review task rationales and practise correlating evidence before acting." },
  { range: "0 – 49.9", label: "Foundational development required", color: "#F87171", note: "Significant gaps in evidence validation, risk classification, or stakeholder escalation judgement." },
];

export default function RubricPage() {
  const [evPct, setEvPct] = useState(85);
  const [rkPct, setRkPct] = useState(78);
  const [cmPct, setCmPct] = useState(80);

  const simulated = useMemo(() => {
    const overall = Number((evPct * 0.3 + rkPct * 0.4 + cmPct * 0.3).toFixed(1));
    let band = "Foundational development required";
    let bandColor = "#F87171";
    if (overall >= 85) { band = "Strong operational judgement"; bandColor = "#34D399"; }
    else if (overall >= 70) { band = "Capable with targeted development"; bandColor = "#60A5FA"; }
    else if (overall >= 50) { band = "Developing capability"; bandColor = "#FB923C"; }
    return { overall, band, bandColor };
  }, [evPct, rkPct, cmPct]);

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading">
        <div>
          <div className="eyebrow"><Scale size={13} /> AUTHORITATIVE SCORING SPECIFICATION</div>
          <h1>Assessment Rubric</h1>
          <p>
            Every scenario in the Vivoki Cybersecurity Sandbox is scored server-side using a deterministic,
            transparent rubric across three weighted competencies.
          </p>
        </div>
        <Link href="/assessments" className="button button-primary">
          Explore assessments <ArrowRight size={15} />
        </Link>
      </div>

      {/* Competency Weighting Model */}
      <Panel>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">30 / 40 / 30 WEIGHTED MODEL</div>
            <h2>Three core competencies across every scenario (100 points)</h2>
          </div>
          <span className="workspace-count">SERVER-SIDE ONLY</span>
        </div>
        <div className="competency-doc-grid">
          {COMPETENCIES.map((c) => (
            <div
              key={c.id}
              style={{
                padding: 16,
                borderRadius: 12,
                border: "1px solid var(--line)",
                borderTop: `2px solid ${c.color}`,
                background: "rgba(255,255,255,0.02)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{c.name}</strong>
                <span style={{ color: c.color, fontWeight: 700, fontSize: 14 }}>{c.weight}%</span>
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 12, color: "var(--text-soft)", lineHeight: 1.55 }}>{c.focus}</p>
              <div className="progress-track">
                <i style={{ width: `${(c.weight / 40) * 100}%`, background: c.color }} />
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: "var(--muted)" }}>{c.points} task points per scenario · {c.recommendation}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 16,
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid var(--line)",
            background: "rgba(59, 130, 246, 0.08)",
            fontSize: 12,
            fontFamily: '"Geist Mono", monospace',
            color: "#dbeafe",
          }}
        >
          Overall Score = (Evidence % × 0.30) + (Risk % × 0.40) + (Communication % × 0.30)
        </div>
      </Panel>

      {/* Task-Type Scoring Mechanics */}
      <Panel>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">TASK EVALUATION RULES</div>
            <h2>Deterministic scoring by interaction type</h2>
          </div>
          <ClipboardCheck size={18} style={{ color: "#60A5FA" }} />
        </div>
        <div className="scoring-method-grid">
          {TASK_MECHANICS.map((m) => (
            <div key={m.type} style={{ borderLeft: `3px solid ${m.color}`, paddingLeft: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <strong style={{ fontSize: 13 }}>{m.type}</strong>
                <span style={{ fontSize: 10, color: m.color, fontWeight: 700 }}>{m.rule}</span>
              </div>
              <span style={{ fontSize: 12, color: "var(--text-soft)", lineHeight: 1.55 }}>{m.detail}</span>
            </div>
          ))}
        </div>
      </Panel>

      {/* Performance Bands + Interactive Score Simulator */}
      <div className="dashboard-grid-main">
        <Panel>
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">CLASSIFICATION THRESHOLDS</div>
              <h2>Performance bands &amp; competency triggers</h2>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {BANDS.map((b) => (
              <div
                key={b.label}
                style={{
                  padding: "11px 13px",
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                  borderLeft: `3px solid ${b.color}`,
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{b.label}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: b.color }}>{b.range}</span>
                </div>
                <div style={{ fontSize: 11, color: "var(--text-soft)", lineHeight: 1.5 }}>{b.note}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, display: "grid", gap: 6, fontSize: 11, color: "var(--text-soft)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <CheckCircle2 size={14} style={{ color: "#34D399" }} />
              <span><strong>Strengths &amp; Competency Badges:</strong> Awarded at <code>≥ 80%</code> in a competency.</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <TriangleAlert size={14} style={{ color: "#FB923C" }} />
              <span><strong>Development Areas:</strong> Flagged when a competency scores <code>&lt; 65%</code>.</span>
            </div>
          </div>
        </Panel>

        <Panel>
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">INTERACTIVE RUBRIC SIMULATOR</div>
              <h2>Preview weighted score &amp; band</h2>
            </div>
            <Calculator size={18} style={{ color: "#FB923C" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ display: "grid", gap: 6, fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Evidence Analysis &amp; Validation (30%)</span>
                <strong>{evPct}%</strong>
              </div>
              <input type="range" min={0} max={100} value={evPct} onChange={(e) => setEvPct(Number(e.target.value))} />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Security Risk Assessment &amp; Triage (40%)</span>
                <strong>{rkPct}%</strong>
              </div>
              <input type="range" min={0} max={100} value={rkPct} onChange={(e) => setRkPct(Number(e.target.value))} />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Compliance &amp; Stakeholder Communication (30%)</span>
                <strong>{cmPct}%</strong>
              </div>
              <input type="range" min={0} max={100} value={cmPct} onChange={(e) => setCmPct(Number(e.target.value))} />
            </label>

            <div
              style={{
                marginTop: 6,
                padding: 16,
                borderRadius: 12,
                border: `1px solid ${simulated.bandColor}55`,
                background: "rgba(255,255,255,0.03)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: "0.1em" }}>RESULTING BAND</div>
                <strong style={{ fontSize: 15, color: simulated.bandColor }}>{simulated.band}</strong>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 10, color: "var(--muted)" }}>WEIGHTED</div>
                <strong style={{ fontSize: 28 }}>{simulated.overall}</strong>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      {/* Integrity & Human Review */}
      <Panel>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">HUMAN ACCOUNTABILITY &amp; INTEGRITY</div>
            <h2>Written-response review &amp; answer-key protection</h2>
          </div>
          <ShieldCheck size={18} style={{ color: "#34D399" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, fontSize: 12, color: "var(--text-soft)", lineHeight: 1.6 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <FileSearch size={17} style={{ color: "#60A5FA", flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: "var(--text)", display: "block", marginBottom: 4 }}>Server-side answer keys</strong>
              All <code>answerKey</code>, <code>criteria</code>, and <code>rationale</code> fields are stripped from candidate scenario API responses and only evaluated authoritatively on submission.
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <ShieldAlert size={17} style={{ color: "#FB923C", flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: "var(--text)", display: "block", marginBottom: 4 }}>No live AI in sandbox (rudimentary eval)</strong>
              Live AI semantic grading is disabled in this sandbox environment and would only be enabled in a production build. Written responses undergo a rudimentary deterministic evaluation and are always flagged for human evaluator inspection.
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Award size={17} style={{ color: "#34D399", flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: "var(--text)", display: "block", marginBottom: 4 }}>18-question diagnostic alignment</strong>
              The onboarding diagnostic uses the exact same 30% / 40% / 30% competency weights to establish your starting baseline and unlock initial credentials.
            </div>
          </div>
        </div>
      </Panel>
    </motion.div>
  );
}
