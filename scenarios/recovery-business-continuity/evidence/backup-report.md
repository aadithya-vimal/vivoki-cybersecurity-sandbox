# Backup Integrity Report — Post-Isolation Assessment

**Report date:** 2026-11-23  
**Target system:** `crm-prod-01.northstar.int` (SAP CRM, 2.1 TB data volume)  
**Network isolation timestamp:** 2026-11-22T14:30:00Z (automated VLAN isolation triggered)  
**Prepared by:** Infrastructure Recovery & Backup Engineering  

---

## Backup Inventory & Status

| Attribute | Value |
|-----------|-------|
| **Backup repository** | Azure Blob Storage (Geo-Redundant / GRS) — container `northstar-backups-prod` |
| **Backup schedule** | Daily Full at `02:00Z` + Hourly Incrementals (`:00Z`) |
| **Encryption** | AES-256; customer-managed keys stored in Azure Key Vault |
| **Last confirmed clean full backup** | **2026-11-21T02:00:00Z** |
| **Effective RPO from clean backup** | **~36 hours** of potential data loss (`2026-11-21T02:00Z` to `2026-11-22T14:30Z`) |
| **Last restore drill** | 2026-09-15 (68 days ago — compliant with 90-day policy maximum) |
| **Last restore test result** | **PASS** — 4h 12m full restoration time for 2.1 TB volume |

---

## Incremental Backup Anomaly Analysis

| Backup Snapshot | Status | Integrity / Security Note |
|-----------------|--------|---------------------------|
| `full-2026-11-21T0200Z` | ✅ Clean | SHA-256 verified against Azure manifest; predates ransomware encryption and `IR-2026-0231` |
| `incr-2026-11-21T0300Z` – `2026-11-22T0000Z` | ⚠️ Under review | Prior to `01:52Z` anomaly; safe window ends at `00:59Z` |
| **`incr-2026-11-22T0100Z`** | 🔴 **FLAGGED / EXCLUDED** | Contains files modified between `01:52Z–01:53Z` (coinciding with `IR-2026-0231` bulk export / early staging artifacts) |
| `incr-2026-11-22T0200Z` – `1400Z` | 🔴 **CONTAMINATED** | Overlaps active `.locked` ransomware encryption in `/var/sap/data/attachments/` |

---

## Key Recovery Constraint

> Although the `2026-11-21T02:00Z` full backup is verified clean and encrypted with accessible Key Vault keys, restoring to it incurs ~36 hours of data loss (exceeding the Tier 1 RPO of 1 hour). The `2026-11-22T01:00Z` incremental backup must NOT be included due to potential incident artifact contamination.
