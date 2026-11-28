# Recovery Readiness Assessment & Restore Plan

**Assessment timestamp:** 2026-11-23T10:00:00Z  
**Prepared by:** Cloud Infrastructure & Disaster Recovery Team  
**Target service:** SAP CRM (`crm-prod-01.northstar.int`)  

---

## Proposed Clean-Room Restoration Plan

| Step / Parameter | Detail |
|------------------|--------|
| **Target architecture** | Provision a **brand-new clean VM** (do not reuse quarantined `crm-prod-01` OS disk) |
| **Restore baseline** | Full backup `2026-11-21T02:00Z` (+ verified clean incrementals only up to `00:59Z` if cleared; safest baseline is `2026-11-21T02:00Z` full) |
| **Excluded backups** | `2026-11-22T01:00Z` and all subsequent incrementals (**excluded due to potential incident artifact contamination**) |
| **Estimated restoration time** | **4 hours 30 minutes** (4h 12m baseline from 2026-09-15 drill + 18m integrity & malware verification) |
| **Projected data loss** | **~36 hours** (`2026-11-21T02:00Z` to `2026-11-22T14:30Z`) |

---

## Verification & Risk Comparison

| Verification Check | Result | Notes |
|--------------------|--------|-------|
| **Backup integrity (SHA-256)** | ✅ **PASS** | Checksums for `2026-11-21T02:00Z` match Azure Blob manifest |
| **Decryption key availability** | ✅ **CONFIRMED** | Key in Azure Key Vault is accessible to recovery service principal |
| **Authorisation status** | ❌ **PENDING** | CFO sign-off required (>4h data loss threshold) |
| **Alternative: Recover from 14:30Z VM snapshot** | 🔴 **HIGH RISK — REJECTED** | VM snapshot was taken during active incident and may contain live ransomware or backdoors |

---

## Engineering Recommendation

> Proceed with provisioning a new clean VM and restoring from the **SHA-256 verified `2026-11-21T02:00Z` clean full backup** once the pending memory dump is complete and **CFO authorisation** for the ~36-hour data loss is granted. Exclude all `2026-11-22` incrementals (`01:00Z` onward) and run post-restore AV/EDR and database integrity validation prior to cutover.
