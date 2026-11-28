# Quarterly Privileged & User Access Review — Q3 2026

**Review cycle:** Q3 2026  
**Review date:** 2026-10-01  
**Reviewer:** IAM Team (Automated Entitlement Export + Manual Attestation)  
**Scope:** Production administrative groups, database roles, and active MFA exceptions  

---

## Finding 1: Unremediated Role Transition (Over-Privileged Account)

| Field | Value |
|-------|-------|
| **User principal** | `d.morrison@northstar.internal` (David Morrison) |
| **Previous role** | Senior Systems Administrator (ended 2026-09-15) |
| **Current role** | Business Analyst (effective 2026-09-15) |
| **Linked HR ticket** | `SRV-20198` (raised 2026-09-15, SLA 7 days) |
| **Assigned groups (current)** | `sg-sysadmin-prod`, `sg-db-admin-prod`, `sg-network-ops`, `sg-reporting-read` |
| **Expected groups for role** | `sg-reporting-read`, `sg-analytics-read` |
| **Excessive entitlements** | `sg-sysadmin-prod`, `sg-db-admin-prod`, `sg-network-ops` |
| **Review status** | **NOT REMEDIATED** — open 47 days as of 2026-11-17 (50+ days at audit) |

**Entitlement matrix comparison:**

| Security Group | Access Granted | Required for Business Analyst? | Current Status |
|----------------|----------------|-------------------------------|----------------|
| `sg-sysadmin-prod` | Root / sudo SSH to production Linux servers | ❌ No | Active (Residual) |
| `sg-db-admin-prod` | Direct SSH + DBA read/write on `prod-db-01`, `prod-db-02` | ❌ No | Active (Residual) |
| `sg-network-ops` | Firewall & core switch management console | ❌ No | Active (Residual) |
| `sg-reporting-read` | Read-only BI dashboards & reporting datasets | ✅ Yes | Active |
| `sg-analytics-read` | Read-only analytics warehouse views | ✅ Yes | ❌ Not yet provisioned |

---

## Finding 2: Expired MFA Exception Remaining Active

| Field | Value |
|-------|-------|
| **User principal** | `t.walker@northstar.internal` (Tracy Walker, Contractor) |
| **Exception ticket** | `SRV-20214` |
| **Approval date** | 2026-09-01 (Approved by Liam Brook, IT Manager) |
| **Stated justification** | Device compatibility issue with legacy VPN client v3.1 on Windows 7 VM |
| **Exception expiry** | 2026-10-01 (30-day temporary waiver) |
| **Renewal / revocation action** | None recorded |
| **Current enforcement status** | **EXPIRED — User still authenticates without MFA** |

---

## Reviewer Notes

> Both findings were flagged in the Q3 2026 attestation report on 2026-10-01 and assigned to the IAM Operations queue. As of 2026-11-20, neither `d.morrison` group memberships nor `t.walker` MFA bypass policies have been modified. No automated deprovisioning webhook exists between Workday (HR) and Active Directory / Okta for internal role transfers.
