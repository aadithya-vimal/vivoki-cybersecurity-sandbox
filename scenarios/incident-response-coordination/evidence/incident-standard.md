# Northstar Incident Response Standard (`NIRS-2026-v3`)

**Document ID:** `NIRS-2026-v3` (Mandatory Operational Standard)  
**Owner:** Chief Information Security Officer (CISO) & Legal / DPO  
**Last reviewed:** 2026-09-01  

---

## 1. Incident Severity & Notification SLAs

| Classification | Trigger Criteria | Internal Notification SLA | External / Regulatory SLA |
|----------------|------------------|---------------------------|---------------------------|
| **Severity P1 (Major Data Breach)** | Confirmed or high-confidence unauthorised exposure/exfiltration affecting **> 10,000 individuals** | Notify **DPO within 1 hour** of confirmation; CISO & Executive Team immediately | Notify **ICO within 72 hours** under GDPR Article 33 (coordinated by DPO) |
| **Severity P2 (Suspected Insider Threat)** | Indicators of intentional policy bypass, staging, or data theft by an employee or contractor | Notify **HR, Legal, and CISO within 2 hours** | Preserve all evidence **before confronting employee** |

> *Note: Where an incident meets both P1 data-breach scale (>10,000 records) and P2 insider-threat criteria, **both notification and preservation tracks apply concurrently**.*

---

## 2. Containment Priority Order

All Incident Response leads must execute containment in strict priority order:

1. **Prevent further exfiltration** — Revoke compromised/suspect remote access (VPN, privileged application roles, API tokens) and block malicious egress domains/IPs.
2. **Preserve evidence** — **Do NOT power off** compromised workstations or servers; capture a volatile memory dump and full forensic disk image; lock and retain all logs for a **minimum of 2 years**.
3. **Identify scope** — Confirm exact records, data categories, and timelines affected.
4. **Notify** — Execute internal (DPO, CISO, HR, Legal) and regulatory (ICO 72-hour clock) notifications per Section 1.

---

## 3. Personnel & Account Suspension Governance

- **Authorisation for employee account suspension / administrative leave:** Requires **joint authorisation from CISO + HR Director** (with Legal review).
- **Confrontation rule:** Analysts and managers **must NOT confront or interview the employee** before forensic evidence is preserved and HR/Legal issue explicit clearance, to prevent evidence spoliation or legal prejudice.
