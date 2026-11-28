"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FileSearch,
  Inbox,
  Layers,
  Lock,
  Radar,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Brand } from "@/components/ui/brand";

const SCENARIOS = [
  { fn: "GOVERN", title: "The Unowned Control", desc: "Audit customer-data control ownership, overdue risk treatments, and supplier assurance.", color: "#35D5CD" },
  { fn: "IDENTIFY", title: "The Unknown Asset", desc: "Investigate shadow cloud storage, classify exposed PII, and recommend proportionate treatment.", color: "#56C99A" },
  { fn: "PROTECT", title: "The Privileged Session", desc: "Detect lingering admin entitlements after role changes and evaluate MFA exceptions.", color: "#48A9F5" },
  { fn: "DETECT", title: "Signals in the Noise", desc: "Correlate low-confidence identity, endpoint, and DLP telemetry into an actionable alert.", color: "#E9B45B" },
  { fn: "RESPOND", title: "Customer Data Exposure", desc: "Build an incident timeline, preserve forensic evidence, contain access, and brief compliance.", color: "#EF716D" },
  { fn: "RECOVER", title: "Restore with Confidence", desc: "Validate backup integrity, verify isolation gates, and authorise business service restoration.", color: "#A78BFA" },
];

const WORKSPACES = [
  {
    name: "Evidence Vault",
    desc: "A structured area where users can access and inspect provided files and evidence.",
    icon: FileSearch,
    color: "#35D5CD",
  },
  {
    name: "Interactive Triage Workspace",
    desc: "A workspace where users classify findings, make decisions, and select appropriate actions.",
    icon: ShieldAlert,
    color: "#E9B45B",
  },
  {
    name: "Stakeholder Inbox",
    desc: "A messaging interface where users review incoming communications and compose responses.",
    icon: Inbox,
    color: "#48A9F5",
  },
  {
    name: "Assessment Summary",
    desc: "A final screen displaying the user's performance across the three skills.",
    icon: Award,
    color: "#A78BFA",
  },
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Brand />
        <div className="landing-nav-actions">
          <Link href="/login" className="button button-secondary">Sign in</Link>
          <Link href="/register" className="button button-primary">
            Start diagnostic <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <motion.div
            className="landing-hero-copy"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="environment-chip" style={{ width: "fit-content", marginBottom: 18 }}>
              <Activity size={13} /> VIVOKI CYBERSECURITY &amp; COMPLIANCE SANDBOX
            </div>
            <h1>
              Prove operational judgement across <span>six live security scenarios.</span>
            </h1>
            <p>
              Go beyond multiple-choice trivia. Inspect real-world style logs and policies, triage risk proportionately,
              communicate with executives, and map your intellectual well-roundedness from your 18-question baseline diagnostic through mastery.
            </p>
            <div className="landing-hero-ctas">
              <Link href="/register" className="button button-primary" style={{ minHeight: 46, padding: "0 22px", fontSize: 13 }}>
                <Sparkles size={16} /> Create account &amp; take baseline test
              </Link>
              <Link href="/login" className="button button-secondary" style={{ minHeight: 46, padding: "0 20px", fontSize: 13 }}>
                Sign in to workspace
              </Link>
            </div>
            <div className="landing-stats-strip">
              <div><strong>6</strong><span>NIST CSF 2.0 Scenarios</span></div>
              <div><strong>18</strong><span>Baseline Diagnostic Qs</span></div>
              <div><strong>12</strong><span>Unlockable Badges</span></div>
              <div><strong>100%</strong><span>Deterministic Rubric</span></div>
            </div>
          </motion.div>

          <motion.div
            className="landing-hero-visual"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <div className="hero-preview-card">
              <div className="hero-preview-head">
                <span>CAPABILITY CALIBRATION</span>
                <span className="badge-status-pill earned">LIVE TELEMETRY</span>
              </div>
              <div className="hero-competency-bars">
                <div>
                  <div className="hero-bar-label"><span>Evidence Analysis &amp; Validation</span><strong>30%</strong></div>
                  <div className="progress-track"><i style={{ width: "86%", background: "linear-gradient(90deg, #35D5CD, #48A9F5)" }} /></div>
                </div>
                <div>
                  <div className="hero-bar-label"><span>Security Risk Assessment &amp; Triage</span><strong>40%</strong></div>
                  <div className="progress-track"><i style={{ width: "92%", background: "linear-gradient(90deg, #E9B45B, #EF716D)" }} /></div>
                </div>
                <div>
                  <div className="hero-bar-label"><span>Compliance &amp; Stakeholder Communication</span><strong>30%</strong></div>
                  <div className="progress-track"><i style={{ width: "81%", background: "linear-gradient(90deg, #56C99A, #35D5CD)" }} /></div>
                </div>
              </div>
              <div className="hero-preview-badges">
                <span><ShieldCheck size={14} style={{ color: "#35D5CD" }} /> Cybersecurity Pioneer</span>
                <span><Compass size={14} style={{ color: "#48A9F5" }} /> Baseline Calibrated</span>
                <span><Radar size={14} style={{ color: "#A78BFA" }} /> Full-Spectrum Defender</span>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="landing-section">
          <div className="landing-section-head">
            <div className="eyebrow"><Layers size={13} /> FOUR INTEGRATED WORKSPACES</div>
            <h2>Built for authentic cybersecurity investigation</h2>
            <p>Every scenario connects evidence inspection, risk triage, stakeholder communication, and deterministic scoring.</p>
          </div>
          <div className="landing-workspaces-grid">
            {WORKSPACES.map((ws) => {
              const Icon = ws.icon;
              return (
                <div key={ws.name} className="landing-feature-card" style={{ borderTop: `2px solid ${ws.color}` }}>
                  <span className="metric-icon" style={{ color: ws.color, background: `${ws.color}1e`, borderColor: `${ws.color}44` }}>
                    <Icon size={18} />
                  </span>
                  <h3>{ws.name}</h3>
                  <p>{ws.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="landing-section">
          <div className="landing-section-head">
            <div className="eyebrow"><Scale size={13} /> NIST CSF 2.0 SCENARIO SUITE</div>
            <h2>Six end-to-end operational simulations</h2>
            <p>Each scenario ships with realistic logs, policies, stakeholder emails, and deterministic rubric evaluation.</p>
          </div>
          <div className="landing-scenarios-grid">
            {SCENARIOS.map((sc) => (
              <div key={sc.fn} className="landing-scenario-card">
                <span className={`function-tag ${sc.fn.toLowerCase()}`}>{sc.fn}</span>
                <h3>{sc.title}</h3>
                <p>{sc.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-cta-banner">
          <div>
            <div className="eyebrow"><CheckCircle2 size={13} /> READY TO BEGIN</div>
            <h2>Calibrate your baseline in 18 questions</h2>
            <p>Sign up to earn your Cybersecurity Pioneer badge, map your strengths and growth areas, and unlock all six scenarios.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/register" className="button button-primary" style={{ minHeight: 44, padding: "0 20px" }}>
              Create account <ArrowRight size={15} />
            </Link>
            <Link href="/login" className="button button-secondary" style={{ minHeight: 44, padding: "0 18px" }}>
              <Lock size={14} /> Sign in
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>VIVOKI CYBERSECURITY SANDBOX · SIMULATED ASSESSMENT ENVIRONMENT</span>
        <span>All scenarios, organisations, and evidence records are fictional.</span>
      </footer>
    </div>
  );
}
