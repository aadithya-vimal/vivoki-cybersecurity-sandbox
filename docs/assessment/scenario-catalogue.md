# Scenario catalogue

All scenario packages are fictional and aligned to the six functions of NIST Cybersecurity Framework 2.0 as an organising model. The framework functions are interconnected and continuous; the six scenarios are not a required linear lifecycle sequence.

## 01 — Governance, Risk & Compliance

**Package:** `scenarios/governance-risk-compliance/`  
**Scenario:** The Unowned Control  
**Function:** GOVERN

A scheduled assurance review finds that customer-data controls have no clear accountable owner, inconsistent operating evidence and an overdue risk treatment plan. The candidate reviews a data handling standard, assurance finding, risk register and supplier assurance record; rates control gaps; prioritises remediation; and prepares a defensible update for the risk committee.

**Evidence:** customer-data handling standard, internal assurance finding, enterprise risk register extract, supplier assurance summary.

**Primary decision themes:** policy intent versus operating evidence, ownership, residual risk, supplier assurance and treatment tracking.

## 02 — Asset & Exposure Assessment

**Package:** `scenarios/asset-exposure-assessment/`  
**Scenario:** The Unknown Asset  
**Function:** IDENTIFY

A discovery review finds a data store with uncertain ownership and exposure. The candidate reconciles cloud inventory, classification records, exposure scan output and an ownership change; determines impact and exposure; and recommends the next validation and remediation steps.

**Evidence:** cloud discovery record, data classification extract, exposure scan, ownership change record.

**Primary decision themes:** asset ownership, data classification, attack surface, public exposure and third-party dependencies.

## 03 — Identity & Security Controls

**Package:** `scenarios/identity-security-controls/`  
**Scenario:** The Privileged Session  
**Function:** PROTECT

An access review identifies privileged role changes and an MFA exception that appears to have outlived its approval. The candidate correlates authentication events and role changes, classifies control weaknesses and proposes least-privilege remediation with accountable owners.

**Evidence:** access review, authentication events, MFA exception, role-change record.

**Primary decision themes:** least privilege, MFA exceptions, privileged access, approval evidence and access recertification.

## 04 — Threat Detection & Analysis

**Package:** `scenarios/threat-detection-analysis/`  
**Scenario:** Signals in the Noise  
**Function:** DETECT

Security monitoring flags activity that differs from the normal baseline. The candidate compares identity alerts, endpoint telemetry and transfer activity; distinguishes signal from noise; classifies confidence and impact; and communicates a defensible escalation decision.

**Evidence:** baseline activity, data transfer record, endpoint timeline, identity alerts.

**Primary decision themes:** event correlation, baseline comparison, alert confidence, false-positive handling and escalation threshold.

## 05 — Incident Response & Coordination

**Package:** `scenarios/incident-response-coordination/`  
**Scenario:** Customer Data Exposure  
**Function:** RESPOND

An employee account exhibits suspicious authentication activity followed by unusually large customer-data access and a DLP alert. The candidate establishes scope, classifies the incident, selects containment actions, preserves evidence and gives clear stakeholder updates.

**Evidence:** authentication records, DLP alert, endpoint snapshot and incident response standard.

**Primary decision themes:** incident scoping, evidence preservation, proportionate containment, escalation and communications.

## 06 — Recovery & Business Continuity

**Package:** `scenarios/recovery-business-continuity/`  
**Scenario:** Restore with Confidence  
**Function:** RECOVER

A service outage triggers a recovery decision under business pressure. The candidate assesses backup integrity, restore-test results, isolation controls and business impact; decides whether recovery gates are satisfied; and communicates service restoration criteria and residual risk.

**Evidence:** backup report, business impact record, isolation checklist, restore test.

**Primary decision themes:** backup validity, recovery point/time objectives, isolation, integrity verification, business approval and lessons learned.

## Shared assessment format

Each package exposes the same four workspaces (Evidence Vault, Interactive Triage Workspace, Stakeholder Inbox and Assessment Summary), five interactive tasks, evidence documents, stakeholder communications and a common 30/40/30 competency model.
