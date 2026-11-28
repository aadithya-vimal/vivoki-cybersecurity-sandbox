# HR Role Change Notification & Provisioning Ticket

**HR Event ID:** `HRC-2026-0915-DM`  
**Service Desk Ticket:** `SRV-20198`  
**Notification date:** 2026-09-15  

---

## Employee Transfer Record

| Field | Value |
|-------|-------|
| **Employee** | David Morrison (`d.morrison@northstar.internal`) |
| **Previous department / role** | Infrastructure & Operations — Senior Systems Administrator |
| **New department / role** | Commercial Analytics — Business Analyst |
| **Effective date** | 2026-09-15 |
| **Transfer type** | Permanent internal role transfer |
| **HR confirmation** | Confirmed permanent by Sandra Voss (HR Director) on 2026-09-15 |

---

## IT Provisioning & Deprovisioning Ticket (`SRV-20198`)

| Field | Value |
|-------|-------|
| **Ticket raised** | 2026-09-15T09:12:00Z |
| **Assigned queue** | IAM Operations Team |
| **Ticket status** | **OPEN — Unassigned / No action taken** |
| **Requested changes** | Remove `sg-sysadmin-prod`, `sg-db-admin-prod`, `sg-network-ops`; add `sg-reporting-read`, `sg-analytics-read` |
| **SLA target (7 days)** | 2026-09-22 |
| **SLA status** | **BREACHED by 59+ days** (as of 2026-11-20; 60+ days overall) |

---

## Ticket Activity Log

```text
2026-09-15T09:12:00Z  SYSTEM        Ticket SRV-20198 created from HR Workday transfer feed.
2026-09-15T09:12:05Z  SYSTEM        Assigned to queue: IAM Operations. Priority: Standard (SLA 7 days).
2026-09-22T09:12:00Z  SYSTEM        SLA WARNING: Target resolution date 2026-09-22 reached.
2026-10-01T14:00:00Z  IAM-REVIEW    Linked to Q3 Access Review finding for d.morrison (no remediation recorded).
2026-11-20T08:00:00Z  SYSTEM        Status remains OPEN. Privileged groups still active.
```

---

## Process Gap Notes

- **Mover / Role-Change Workflow:** Northstar's automated offboarding script only runs for *leavers* (employment termination). Internal *movers* generate a manual service desk ticket (`SRV-*`) with Standard priority and no automated escalation if the 7-day SLA is breached.
- **Line Manager Sign-Off:** Neither the outgoing Infrastructure Manager nor the incoming Analytics Manager verified that Morrison's administrative SSH keys and database roles were revoked after 2026-09-15.
