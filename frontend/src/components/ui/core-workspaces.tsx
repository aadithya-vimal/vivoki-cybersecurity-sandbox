"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Award, FileSearch, Inbox, ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";

type Props = {
  inProgressAttemptId?: string | null;
  completedAttemptId?: string | null;
};

export function CoreWorkspacesSection({ inProgressAttemptId, completedAttemptId }: Props) {
  const router = useRouter();
  const [launching, setLaunching] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function handleOpen(
    key: "evidence-vault" | "interactive-triage-workspace" | "stakeholder-inbox" | "assessment-summary",
  ) {
    setNotice("");
    if (key === "assessment-summary") {
      if (completedAttemptId) {
        router.push(`/results/${completedAttemptId}/assessment-summary`);
        return;
      }
      if (inProgressAttemptId) {
        router.push(`/attempts/${inProgressAttemptId}`);
        return;
      }
      const grid = document.getElementById("scenario-catalogue");
      if (grid) {
        grid.scrollIntoView({ behavior: "smooth" });
        setNotice("Complete a scenario below to generate your Assessment Summary.");
      } else {
        router.push("/assessments#scenario-catalogue");
      }
      return;
    }

    if (inProgressAttemptId) {
      router.push(`/attempts/${inProgressAttemptId}/${key}`);
      return;
    }

    setLaunching(key);
    try {
      const created = await apiFetch<{ id: string }>("attempts", {
        method: "POST",
        body: JSON.stringify({ scenarioSlug: "governance-risk-compliance" }),
      });
      router.push(`/attempts/${created.id}/${key}`);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Unable to start scenario.");
      setLaunching(null);
    }
  }

  const interfaces = [
    {
      key: "evidence-vault" as const,
      name: "Evidence Vault",
      description: "A structured area where users can access and inspect provided files and evidence.",
      cta: launching === "evidence-vault" ? "Opening Evidence Vault…" : inProgressAttemptId ? "Open Evidence Vault" : "Start & open Evidence Vault",
      icon: FileSearch,
      color: "#3B82F6",
    },
    {
      key: "interactive-triage-workspace" as const,
      name: "Interactive Triage Workspace",
      description: "A workspace where users classify findings, make decisions, and select appropriate actions.",
      cta: launching === "interactive-triage-workspace" ? "Opening Triage…" : inProgressAttemptId ? "Open Triage Workspace" : "Start & open Triage Workspace",
      icon: ShieldAlert,
      color: "#F97316",
    },
    {
      key: "stakeholder-inbox" as const,
      name: "Stakeholder Inbox",
      description: "A messaging interface where users review incoming communications and compose responses.",
      cta: launching === "stakeholder-inbox" ? "Opening Inbox…" : inProgressAttemptId ? "Open Stakeholder Inbox" : "Start & open Stakeholder Inbox",
      icon: Inbox,
      color: "#60A5FA",
    },
    {
      key: "assessment-summary" as const,
      name: "Assessment Summary",
      description: "A final screen displaying the user's performance across the three skills.",
      cta: completedAttemptId ? "View Assessment Summary" : inProgressAttemptId ? "Resume active scenario" : "Choose scenario below",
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
      {notice && (
        <div style={{ marginBottom: 12, padding: "8px 12px", borderRadius: 8, background: "rgba(59, 130, 246, 0.12)", border: "1px solid rgba(59, 130, 246, 0.3)", fontSize: 12, color: "#bfdbfe" }}>
          {notice}
        </div>
      )}
      <div className="landing-workspaces-grid">
        {interfaces.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => void handleOpen(item.key)}
              disabled={launching !== null}
              className="landing-feature-card"
              style={{
                borderTop: `2px solid ${item.color}`,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
              }}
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
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
