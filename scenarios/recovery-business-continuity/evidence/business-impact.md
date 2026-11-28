# Business Impact Assessment (BIA) — SAP CRM Outage

**Assessment date:** 2026-11-22 (Updated 2026-11-23)  
**Affected service:** SAP CRM (`crm-prod-01.northstar.int`)  
**Service owner:** Operations & Commercial Systems  

---

## Service Criticality & Recovery Objectives

| Metric | Target / Value | Current Status |
|--------|----------------|----------------|
| **Criticality tier** | **Tier 1 (Mission Critical — Highest)** | Revenue-generating core system |
| **Recovery Time Objective (RTO)** | **4 hours** | ⚠️ BREACHED (isolated since 2026-11-22T14:30Z; est. restore 4h 30m) |
| **Recovery Point Objective (RPO)** | **1 hour** | 🔴 BREACHED (~36 hours data loss from last clean backup) |
| **Direct financial impact** | **£12,000 / hour** | Billing runs blocked during outage |
| **SLA uptime obligation** | **99.5% monthly uptime** | Breached at T+2h; **financial penalty threshold at T+6h** |

---

## Dependent Services & Manual Workarounds

| Dependent Service | Outage Impact | Workaround & Capacity Limit |
|-------------------|---------------|-----------------------------|
| **Customer Self-Service Portal** | Offline | No automated workaround |
| **Automated Billing Runs** | Blocked (£12,000/hr impact) | Queued manually; backlog growing hourly |
| **Support Ticketing Queue** | Offline | Paper-based / spreadsheet support logging; **maximum 48-hour capacity** before systemic SLA defaults |

---

## Governance & Executive Sign-Off Thresholds

Per **Northstar Business Continuity Policy (BCP-02, Section 4)**:
- **Data loss > 4 hours:** Requires formal **CFO authorisation** (Nadia Patel) before restoration executes.
- **Outage > 24 hours:** Requires **CEO briefing** alongside CISO and CFO review.
- **Current situation:** Restoring from `2026-11-21T02:00Z` incurs ~36 hours of data loss, **requiring immediate CFO sign-off** before provisioning and go-live.
