"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export function WorkspaceTransition({
  title = "Entering Vivoki Sandbox",
  subtitle = "Calibrating your cybersecurity workspace and competency profile…",
  steps = [
    "Identity & session verified",
    "Capability profile & badges synchronised",
    "Evidence Vault & Interactive Triage Workspace ready",
  ],
}: {
  title?: string;
  subtitle?: string;
  steps?: string[];
}) {
  return (
    <motion.div
      className="workspace-transition-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="transition-bg-glow" aria-hidden="true" />
      <motion.div
        className="transition-card"
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="transition-emblem">
          <motion.div
            className="transition-ring-1"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 7, ease: "linear" }}
          />
          <motion.div
            className="transition-ring-2"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
          />
          <Image
            src="/brand/logo.png"
            alt="Vivoki"
            width={56}
            height={56}
            style={{ borderRadius: 14, objectFit: "contain", position: "relative", zIndex: 2 }}
          />
        </div>

        <div className="eyebrow" style={{ justifyContent: "center", marginTop: 18 }}>
          <ShieldCheck size={14} /> SECURE WORKSPACE HANDOFF
        </div>
        <h2>{title}</h2>
        <p>{subtitle}</p>

        <div className="transition-steps">
          {steps.map((step, idx) => (
            <motion.div
              key={step}
              className="transition-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + idx * 0.22, duration: 0.32 }}
            >
              <CheckCircle2 size={15} style={{ color: "#56C99A", flexShrink: 0 }} />
              <span>{step}</span>
            </motion.div>
          ))}
        </div>

        <div className="transition-bar-track">
          <motion.div
            className="transition-bar-fill"
            initial={{ width: "8%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.25, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
