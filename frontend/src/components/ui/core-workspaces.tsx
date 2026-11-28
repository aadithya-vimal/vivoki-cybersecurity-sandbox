"use client";

import Link from "next/link";
import { ArrowRight, Award, FileSearch, Inbox, ShieldAlert } from "lucide-react";
import { Panel } from "@/components/ui/panel";

type Props = {
  inProgressAttemptId?: string | null;
  completedAttemptId?: string | null;
};

export function CoreWorkspacesSection({ inProgressAttemptId, completedAttemptId }: Props) {
  const interfaces = [
    {
      name: "Evidence Vault",
      description: "A structured area where users can access and inspect provided files and evidence.",
      href: inProgressAttemptId ? `/attempts/${inProgressAttemptId}/evidence-vault` : "/assessments",
      cta: inProgressAttemptId ? "Open Evidence Vault" : "Start scenario to open",
      icon: FileSearch,
      color: "#3B82F6",
    },
    {
      name: "Interactive Triage Workspace",
      description: "A workspace where users classify findings, make decisions, and select appropriate actions.",
      href: inProgressAttemptId ? `/attempts/${inProgressAttemptId}/interactive-triage-workspace` : "/assessments",
      cta: inProgressAttemptId ? "Open Triage Workspace" : "Start scenario to open",
      icon: ShieldAlert,
      color: "#F97316",
    },
    {
      name: "Stakeholder Inbox",
      description: "A messaging interface where users review incoming communications and compose responses.",
      href: inProgressAttemptId ? `/attempts/${inProgressAttemptId}/stakeholder-inbox` : "/assessments",
      cta: inProgressAttemptId ? "Open Stakeholder Inbox" : "Start scenario to open",
      icon: Inbox,
      color: "#60A5FA",
    },
    {
      name: "Assessment Summary",
      description: "A final screen displaying the user's performance across the three skills.",
      href: completedAttemptId ? `/results/${completedAttemptId}/assessment-summary` : "/assessments",
      cta: completedAttemptId ? "View Assessment Summary" : "Complete scenario to view",
      icon: Award,
      color: "#34D399",
    },
  ];

  return (
    <Panel>
      <div className="panel-heading">
        <div>
          <div className="panel-kicker">ASSESSMENT ARCHITECTURE</div>
          <h2>Four Core Assessment Interfaces</h2>
        </div>
        <span className="workspace-count">SHARED ACROSS ALL 6 SCENARIOS</span>
      </div>
      <div className="landing-workspaces-grid">
        {interfaces.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className="landing-feature-card"
              style={{ borderTop: `2px solid ${item.color}`, display: "flex", flexDirection: "column", gap: 10 }}
            >
              <span
                className="metric-icon"
                style={{ color: item.color, background: `${item.color}20`, borderColor: `${item.color}44` }}
              >
                <Icon size={18} />
              </span>
              <h3 style={{ margin: 0 }}>{item.name}</h3>
              <p style={{ margin: 0, flex: 1 }}>{item.description}</p>
              <span className="text-link" style={{ marginTop: 4, color: item.color }}>
                {item.cta} <ArrowRight size={13} />
              </span>
            </Link>
          );
        })}
      </div>
    </Panel>
  );
}
