"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FileSearch,
  Inbox,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

const SCENARIOS = [
  { fn: "GOVERN", title: "The Unowned Control", desc: "Audit customer-data control ownership, overdue risk treatments, and supplier assurance." },
  { fn: "IDENTIFY", title: "The Unknown Asset", desc: "Investigate shadow cloud storage, classify exposed PII, and recommend proportionate treatment." },
  { fn: "PROTECT", title: "The Privileged Session", desc: "Detect lingering admin entitlements after role changes and evaluate MFA exceptions." },
  { fn: "DETECT", title: "Signals in the Noise", desc: "Correlate low-confidence identity, endpoint, and DLP telemetry into an actionable alert." },
  { fn: "RESPOND", title: "Customer Data Exposure", desc: "Build an incident timeline, preserve forensic evidence, contain access, and brief compliance." },
  { fn: "RECOVER", title: "Restore with Confidence", desc: "Validate backup integrity, verify isolation gates, and authorise business service restoration." },
];

const WORKSPACES = [
  {
    name: "Evidence Vault",
    desc: "A structured area where users can access and inspect provided files and evidence.",
    icon: FileSearch,
    accent: "#3B82F6",
  },
  {
    name: "Interactive Triage Workspace",
    desc: "A workspace where users classify findings, make decisions, and select appropriate actions.",
    icon: ShieldAlert,
    accent: "#F97316",
  },
  {
    name: "Stakeholder Inbox",
    desc: "A messaging interface where users review incoming communications and compose responses.",
    icon: Inbox,
    accent: "#60A5FA",
  },
  {
    name: "Assessment Summary",
    desc: "A final screen displaying the user's performance across the three skills.",
    icon: Award,
    accent: "#FB923C",
  },
];

export default function LandingPage() {
  return (
    <div className="aurora-landing">
      {/* Sweeping dual-tone blue & fiery orange light ribbons */}
      <div className="aurora-backdrop" aria-hidden="true">
        <div className="aurora-wave-blue" />
        <div className="aurora-wave-orange" />
        <svg className="aurora-curves" viewBox="0 0 1440 820" preserveAspectRatio="none">
          <defs>
            <linearGradient id="blueRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#2563EB" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="orangeRibbon" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#EA580C" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#C2410C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M -60 40 C 210 180, 120 340, 260 460 C 420 600, 740 570, 960 440"
            fill="none"
            stroke="url(#blueRibbon)"
            strokeWidth="2.5"
          />
          <path
            d="M 1490 20 C 1220 220, 1340 420, 1080 540 C 860 640, 560 610, 380 480"
            fill="none"
            stroke="url(#orangeRibbon)"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Centered floating pill header matching reference */}
      <header className="aurora-nav-wrap">
        <div className="aurora-nav-pill">
          <Link href="/" className="aurora-nav-brand">
            <Image src="/brand/logo.png" alt="Vivoki" width={24} height={24} style={{ borderRadius: 6 }} />
            <span>Vivoki Sandbox</span>
          </Link>
          <div className="aurora-nav-links">
            <Link href="/login" className="aurora-nav-link">Sign in</Link>
            <Link href="/register" className="aurora-nav-cta">Get started</Link>
          </div>
        </div>
      </header>

      <main className="aurora-main">
        {/* Centered Hero */}
        <section className="aurora-hero">
          <motion.div
            className="aurora-hero-squircle"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
          >
            <Image src="/brand/logo.png" alt="Vivoki Cybersecurity" width={54} height={54} style={{ borderRadius: 14 }} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          >
            <Link href="/register" className="aurora-version-pill">
              <span style={{ color: "var(--muted)" }}>Platform version</span>
              <strong>2.0</strong>
              <span style={{ color: "var(--muted)" }}>updated</span>
              <strong>6 NIST CSF Scenarios</strong>
              <ArrowRight size={13} />
            </Link>
          </motion.div>

          <motion.div
            className="aurora-platform-tag"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.14 }}
          >
            <ShieldCheck size={14} style={{ color: "#60A5FA" }} />
            <span>Cybersecurity &amp; Compliance Assessment Platform</span>
          </motion.div>

          <motion.h1
            className="aurora-hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
          >
            Prove real-world<br />security judgement.
          </motion.h1>

          <motion.p
            className="aurora-hero-sub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
          >
            Inspect realistic evidence logs, classify risks in an interactive triage workspace,
            brief executive stakeholders, and map your intellectual well-roundedness from your
            18-question baseline diagnostic through mastery.
          </motion.p>

          <motion.div
            className="aurora-rating-row"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.28 }}
          >
            <span className="aurora-stars" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={13} fill="#F97316" stroke="#F97316" />
              ))}
            </span>
            <span>6 NIST CSF 2.0 Scenarios · 18-Q Diagnostic · 12 Badges</span>
          </motion.div>

          <motion.div
            className="aurora-hero-actions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32 }}
          >
            <Link href="/register" className="aurora-white-cta">
              <Sparkles size={15} /> Start Baseline Diagnostic — Free
            </Link>
            <Link href="/login" className="button button-secondary" style={{ minHeight: 46, borderRadius: 99, padding: "0 22px" }}>
              <Lock size={14} /> Sign in
            </Link>
          </motion.div>

          <div className="aurora-feature-strip">
            <span>Evidence Vault</span>
            <span>Interactive Triage Workspace</span>
            <span>Stakeholder Inbox</span>
            <span>Assessment Summary</span>
            <span>6-Domain Radar</span>
            <span>12 Unlockable Badges</span>
            <span>Deterministic Scoring</span>
          </div>
        </section>

        {/* macOS-style interactive workspace showcase window */}
        <motion.section
          className="aurora-window-frame"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.36 }}
        >
          <div className="aurora-window-bar">
            <div className="aurora-traffic-lights" aria-hidden="true">
              <i style={{ background: "#EF4444" }} />
              <i style={{ background: "#F59E0B" }} />
              <i style={{ background: "#10B981" }} />
            </div>
            <span className="aurora-window-title">Vivoki Cybersecurity Sandbox · Live Assessment Engine</span>
            <Link href="/register" className="aurora-window-btn">Launch</Link>
          </div>
          <div className="aurora-window-body">
            <div className="landing-workspaces-grid">
              {WORKSPACES.map((ws) => {
                const Icon = ws.icon;
                return (
                  <div key={ws.name} className="landing-feature-card" style={{ borderTop: `2px solid ${ws.accent}` }}>
                    <span
                      className="metric-icon"
                      style={{ color: ws.accent, background: `${ws.accent}22`, borderColor: `${ws.accent}44` }}
                    >
                      <Icon size={18} />
                    </span>
                    <h3>{ws.name}</h3>
                    <p>{ws.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Six NIST CSF 2.0 Scenarios */}
        <section className="landing-section">
          <div className="landing-section-head" style={{ textAlign: "center" }}>
            <div className="eyebrow" style={{ justifyContent: "center" }}>
              <Compass size={13} /> SIX OPERATIONAL SCENARIOS
            </div>
            <h2>End-to-end investigations across NIST CSF 2.0</h2>
            <p>Each scenario includes realistic logs, policies, stakeholder emails, and deterministic rubric feedback.</p>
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

        {/* Bottom CTA */}
        <section className="aurora-cta-banner">
          <div>
            <div className="eyebrow"><CheckCircle2 size={13} /> READY TO CALIBRATE</div>
            <h2>Take the 18-question diagnostic and earn your first badges</h2>
            <p>Map your strengths, identify growth areas, and unlock all six cybersecurity investigations.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/register" className="aurora-white-cta">
              Create account <ArrowRight size={15} />
            </Link>
            <Link href="/login" className="button button-secondary" style={{ minHeight: 46, borderRadius: 99, padding: "0 22px" }}>
              Sign in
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
