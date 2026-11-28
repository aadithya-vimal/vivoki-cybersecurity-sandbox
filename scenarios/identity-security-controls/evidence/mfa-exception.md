# MFA Exception Register — Ticket SRV-20214

**Register ID:** MFA-EX-2026-014  
**Ticket reference:** `SRV-20214`  
**Last updated:** 2026-09-01 (No subsequent audit entries)  

---

## Exception Record Details

| Field | Value |
|-------|-------|
| **Requestor** | Tracy Walker (`t.walker@northstar.internal`) — Contractor, IT Services |
| **Approver** | Liam Brook (IT Manager) |
| **Approval date** | 2026-09-01 |
| **Technical justification** | MFA push notifications incompatible with legacy VPN client v3.1 on Windows 7 VM |
| **Compensating controls listed** | "None — contractor has limited data access" |
| **Assessed risk at approval** | Low |
| **Approved duration** | 30 days |
| **Expiry date** | **2026-10-01** |
| **Review requirement** | Mandatory IT Manager sign-off for renewal or revocation on expiry |
| **Current status** | **EXPIRED** (50 days past expiry as of 2026-11-20; no renewal or revocation actioned) |

---

## Access Scope Comparison

| Scope Dimension | Documented in SRV-20214 | Actual Observed Access (2026-11-20) |
|-----------------|-------------------------|-------------------------------------|
| **VPN entry** | Legacy VPN client on Windows 7 VM | `corp-vpn-01` without MFA (`92.205.17.3`) |
| **Jump host** | `dev-jumpbox-01` RDP (Dev environment) | Confirmed RDP to `dev-jumpbox-01` |
| **File server** | "Limited dev documentation" | Read access to `\\fileserver\HR\Compensation\2026_salary_bands.xlsx` |
| **Ticketing / Wiki** | Jira read-write | Active |

---

## Control Policy Non-Compliance

Per **Northstar Identity & Access Standard (IAS-04, Section 3.2)**:
1. MFA is mandatory for all remote VPN and privileged connections, with zero standing exceptions for external contractors.
2. Temporary MFA waivers may not exceed 30 calendar days and must have an automated expiry enforced in the IdP.
3. Legacy operating systems (Windows 7) and unsupported VPN clients (v3.1) are prohibited from connecting to corporate VPN segments unless isolated in a dedicated quarantine VLAN.

> **Control Gap:** The exception was manually configured in the IdP without an automated expiration timer, and no calendar/ticket reminder was triggered on 2026-10-01.
