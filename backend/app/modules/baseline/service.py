"""Foundational 18-question cybersecurity diagnostic and well-roundedness scoring."""
import json
from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from app.modules.users.service import get_or_create_profile


BASELINE_QUESTIONS: list[dict[str, Any]] = [
    # --- Evidence Analysis & Validation (6 questions) ---
    {
        "id": "b-ev-1",
        "skill": "evidence",
        "domain": "GOVERN",
        "prompt": "During a control review, a team provides a policy PDF written 14 months ago as proof that access reviews occur quarterly. What does this artefact demonstrate?",
        "options": [
            "Control design intent only — operating effectiveness requires timestamped review logs",
            "Full compliance because a documented policy satisfies quarterly audit requirements",
            "Technical enforcement of least privilege across cloud IAM roles",
            "Automatic closure of any open risk register items for access management",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-ev-2",
        "skill": "evidence",
        "domain": "IDENTIFY",
        "prompt": "An S3 bucket has SSE-S3 encryption enabled, but its bucket ACL grants `AllUsers: READ` and Block Public Access is disabled. Which statement is factually accurate?",
        "options": [
            "Encryption at rest prevents unauthenticated internet users from reading objects",
            "Objects are encrypted on disk, yet any unauthenticated caller can still download plaintext over HTTPS",
            "SSE-S3 automatically overrides bucket ACLs to block anonymous requests",
            "The bucket is only exposed if MFA Delete is also enabled",
        ],
        "correctIndex": 1,
    },
    {
        "id": "b-ev-3",
        "skill": "evidence",
        "domain": "PROTECT",
        "prompt": "An employee transferred from Platform Engineering to Finance 45 days ago, but IAM logs still show `AdministratorAccess` attached to their user. Which evidence pair best proves a least-privilege gap?",
        "options": [
            "HR role-change record + current IAM policy attachment export",
            "Annual security awareness completion certificate + VPN login banner",
            "Firewall allowlist + DNS query cache",
            "Endpoint antivirus version + OS patch date",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-ev-4",
        "skill": "evidence",
        "domain": "DETECT",
        "prompt": "You observe a successful SSO login from an unusual country at 02:14 UTC, followed 4 minutes later by an endpoint archive creation of 4.2 GB and an outbound transfer spike. How should these signals be treated?",
        "options": [
            "As three unrelated low-severity informational alerts",
            "As correlated indicators forming a high-confidence data exfiltration sequence",
            "As a false positive because the SSO login succeeded",
            "As proof of a ransomware encryption event",
        ],
        "correctIndex": 1,
    },
    {
        "id": "b-ev-5",
        "skill": "evidence",
        "domain": "RESPOND",
        "prompt": "While investigating suspected unauthorised access by a privileged account, why must volatile logs and session tokens be preserved before terminating or wiping the host?",
        "options": [
            "Because wiping destroys forensic timelines needed to establish scope and regulatory notification duties",
            "Because antivirus cannot scan a host while logs exist",
            "Because SIEM tools automatically delete alerts after 10 minutes",
            "Because legal hold only applies after a public press release",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-ev-6",
        "skill": "evidence",
        "domain": "RECOVER",
        "prompt": "A backup dashboard shows 'Last Backup: Success' for a critical database, but no restore verification has been run in 9 months. What is the key evidence gap?",
        "options": [
            "Backup job completion proves storage write, not data integrity or RPO/RTO recoverability",
            "Backups should never be tested because restoring overwrites production",
            "Successful backup status guarantees zero ransomware persistence in snapshots",
            "RPO only applies to cold archival tape systems",
        ],
        "correctIndex": 0,
    },
    # --- Security Risk Assessment & Triage (6 questions) ---
    {
        "id": "b-rk-1",
        "skill": "risk",
        "domain": "GOVERN",
        "prompt": "A critical customer-data control has no named owner, an overdue risk treatment plan (120 days past due), and a missing supplier SOC 2 report. How should this be classified?",
        "options": [
            "Low — paperwork only with no technical impact",
            "High/Critical governance and assurance gap requiring immediate owner assignment and treatment",
            "Informational — defer until next annual audit cycle",
            "Not a finding because the control exists on paper",
        ],
        "correctIndex": 1,
    },
    {
        "id": "b-rk-2",
        "skill": "risk",
        "domain": "IDENTIFY",
        "prompt": "An undocumented cloud workload contains 14,800 customer PII and financial records and is reachable from the public internet. What is the highest-priority immediate risk action?",
        "options": [
            "Schedule a quarterly CMDB tagging workshop next month",
            "Restrict public access immediately, verify access logs for exposure, and assign an asset owner",
            "Delete the bucket without preserving access logs or notifying stakeholders",
            "Wait for the external vendor to update their contract",
        ],
        "correctIndex": 1,
    },
    {
        "id": "b-rk-3",
        "skill": "risk",
        "domain": "PROTECT",
        "prompt": "A legacy service account has an indefinite MFA exemption and broad production write permissions. Which risk treatment is most proportionate?",
        "options": [
            "Time-bound the exception, scope permissions to least privilege, and enforce workload identity or MFA",
            "Leave the indefinite exemption in place to avoid engineering tickets",
            "Disable all authentication logging to reduce SIEM volume",
            "Share the service account password with the entire on-call rotation",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-rk-4",
        "skill": "risk",
        "domain": "DETECT",
        "prompt": "Your queue has 400 low-confidence port scan alerts and 2 correlated alerts showing impossible travel + bulk S3 downloads by a finance admin. Which do you triage first?",
        "options": [
            "The 400 port scan alerts in chronological order",
            "The correlated impossible travel + bulk S3 download sequence",
            "Neither — wait 24 hours to see if more alerts arrive",
            "Close both because S3 downloads are normal for finance",
        ],
        "correctIndex": 1,
    },
    {
        "id": "b-rk-5",
        "skill": "risk",
        "domain": "RESPOND",
        "prompt": "During an active customer data exposure incident involving a compromised privileged account, what containment step balances risk reduction and forensic preservation?",
        "options": [
            "Revoke active sessions and rotate credentials while preserving audit logs and snapshotting affected hosts",
            "Immediately reformat all workstations and purge IAM logs",
            "Send an unverified company-wide email before confirming scope",
            "Monitor the attacker for two weeks without revoking access",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-rk-6",
        "skill": "risk",
        "domain": "RECOVER",
        "prompt": "Following a simulated ransomware containment, management asks to restore the billing service immediately from yesterday's snapshot. What gate must pass first?",
        "options": [
            "Verify snapshot integrity/cleanliness, confirm lateral-movement isolation, and validate dependencies",
            "Restore directly into the unisolated network to minimise downtime",
            "Skip malware scanning on backups to save 20 minutes",
            "Restore only the UI tier without checking database consistency",
        ],
        "correctIndex": 0,
    },
    # --- Compliance & Stakeholder Communication (6 questions) ---
    {
        "id": "b-cm-1",
        "skill": "communication",
        "domain": "GOVERN",
        "prompt": "When briefing a Risk Committee on an overdue risk treatment plan, what makes the communication defensible?",
        "options": [
            "Clear statement of control gap, business impact, named accountable owner, and time-bound remediation milestones",
            "Assuring the committee everything is compliant despite missing evidence",
            "Blaming external auditors for unclear expectations",
            "Presenting raw firewall logs without an executive summary",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-cm-2",
        "skill": "communication",
        "domain": "IDENTIFY",
        "prompt": "After discovering an unowned shadow-cloud dataset with customer PII, which stakeholders must be engaged promptly?",
        "options": [
            "Data Protection / Legal, Security Operations, and the Engineering/Business unit responsible for the pipeline",
            "Only the marketing team",
            "External social media channels first",
            "Nobody until the next annual penetration test",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-cm-3",
        "skill": "communication",
        "domain": "PROTECT",
        "prompt": "An engineering lead pushes back against revoking an excessive privileged role because 'it might break a script'. How should you respond?",
        "options": [
            "Acknowledge operational continuity, propose a scoped least-privilege role + brief transition window, and document residual risk",
            "Grant permanent domain admin to avoid conflict",
            "Silently delete the account without notifying engineering",
            "Ignore the policy requirement entirely",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-cm-4",
        "skill": "communication",
        "domain": "DETECT",
        "prompt": "When escalating a high-confidence detection to the Incident Commander before root cause is 100% confirmed, how should uncertainty be communicated?",
        "options": [
            "Separate confirmed telemetry facts from working hypotheses and state recommended immediate verification steps",
            "Present unverified guesses as confirmed breach facts",
            "Wait until complete certainty even if exfiltration continues",
            "Omit timestamps and affected identities to keep the message short",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-cm-5",
        "skill": "communication",
        "domain": "RESPOND",
        "prompt": "Compliance asks whether GDPR/regulatory notification is triggered 30 minutes into an investigation. What is the most accurate response?",
        "options": [
            "Provide confirmed scope so far, state what data classification/exfiltration checks are underway, and commit to a concrete update SLA",
            "Declare zero regulatory impact immediately without checking DLP logs",
            "Refuse to share any details with Compliance until the incident closes",
            "Tell Compliance to ask the helpdesk",
        ],
        "correctIndex": 0,
    },
    {
        "id": "b-cm-6",
        "skill": "communication",
        "domain": "RECOVER",
        "prompt": "Before declaring a recovered service open to customers, what should your restoration readiness communication include?",
        "options": [
            "Integrity verification results, RPO/RTO achieved, known residual constraints, and formal business-owner sign-off",
            "A one-word 'Fixed' message in chat",
            "Only the server hostname without test results",
            "An estimate from before the incident occurred",
        ],
        "correctIndex": 0,
    },
]


def get_public_baseline_questions() -> list[dict[str, Any]]:
    return [
        {
            "id": q["id"],
            "skill": q["skill"],
            "domain": q["domain"],
            "prompt": q["prompt"],
            "options": q["options"],
        }
        for q in BASELINE_QUESTIONS
    ]


def score_and_save_baseline(db: Session, user_id: str, answers: dict[str, int]) -> dict[str, Any]:
    skill_totals: dict[str, list[int]] = {
        "evidence": [0, 0],
        "risk": [0, 0],
        "communication": [0, 0],
    }
    domain_totals: dict[str, list[int]] = {
        d: [0, 0] for d in ("GOVERN", "IDENTIFY", "PROTECT", "DETECT", "RESPOND", "RECOVER")
    }

    for q in BASELINE_QUESTIONS:
        skill = q["skill"]
        domain = q["domain"]
        skill_totals[skill][1] += 1
        domain_totals[domain][1] += 1
        if answers.get(q["id"]) == q["correctIndex"]:
            skill_totals[skill][0] += 1
            domain_totals[domain][0] += 1

    ev_pct = round((skill_totals["evidence"][0] / skill_totals["evidence"][1]) * 100, 1)
    rk_pct = round((skill_totals["risk"][0] / skill_totals["risk"][1]) * 100, 1)
    cm_pct = round((skill_totals["communication"][0] / skill_totals["communication"][1]) * 100, 1)
    overall = round(ev_pct * 0.30 + rk_pct * 0.40 + cm_pct * 0.30, 1)

    domains = {
        dom: round((vals[0] / vals[1]) * 100, 1) if vals[1] else 0.0
        for dom, vals in domain_totals.items()
    }

    skill_labels = {
        "evidence": "Evidence Analysis & Validation",
        "risk": "Security Risk Assessment & Triage",
        "communication": "Compliance & Stakeholder Communication",
    }
    skill_scores = {"evidence": ev_pct, "risk": rk_pct, "communication": cm_pct}
    sorted_skills = sorted(skill_scores.items(), key=lambda kv: kv[1], reverse=True)
    strengths = [
        f"{skill_labels[k]} ({v}%)" for k, v in sorted_skills if v >= 66.0
    ] or [f"Strongest baseline area: {skill_labels[sorted_skills[0][0]]} ({sorted_skills[0][1]}%)"]
    weaknesses = [
        f"{skill_labels[k]} ({v}%)" for k, v in sorted_skills if v < 66.0
    ]

    result = {
        "overallScore": overall,
        "skills": {
            "evidence": {"name": skill_labels["evidence"], "weight": 30, "percentage": ev_pct, "correct": skill_totals["evidence"][0], "total": skill_totals["evidence"][1]},
            "risk": {"name": skill_labels["risk"], "weight": 40, "percentage": rk_pct, "correct": skill_totals["risk"][0], "total": skill_totals["risk"][1]},
            "communication": {"name": skill_labels["communication"], "weight": 30, "percentage": cm_pct, "correct": skill_totals["communication"][0], "total": skill_totals["communication"][1]},
        },
        "domains": domains,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "completedAt": datetime.now(timezone.utc).isoformat(),
    }

    profile = get_or_create_profile(db, user_id)
    stored = json.loads(profile.preferences_json or "{}")
    stored["baseline"] = result
    profile.preferences_json = json.dumps(stored)
    profile.updated_at = datetime.now(timezone.utc)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return result


def get_saved_baseline(db: Session, user_id: str) -> dict[str, Any] | None:
    profile = get_or_create_profile(db, user_id)
    stored = json.loads(profile.preferences_json or "{}")
    return stored.get("baseline")
