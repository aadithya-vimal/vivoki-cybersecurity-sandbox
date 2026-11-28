# Data Loss Prevention (DLP) Alert Summary

**Alert ID:** `DLP-2026-4821`  
**Timestamp:** 2026-11-21T09:17:58Z  
**Severity:** **HIGH**  
**Status:** Open — Pending Analyst Review  

---

## Alert Details

| Field | Value |
|-------|-------|
| **User** | `m.chen@northstar.internal` (Marcus Chen) |
| **Endpoint** | `NORTHSTAR-W10-FC227` |
| **Process** | `curl.exe` (invoked via `cmd.exe`) |
| **Action** | HTTP `POST` upload to external file-sharing service (`https://file.io`) |
| **Filename** | `Q3_finance_archive.7z` |
| **Transfer volume** | **847 MB** (888,143,872 bytes) |
| **Destination category** | Uncategorized / Ephemeral File Sharing (`file.io` — auto-deletes after first download) |
| **DLP rule matched** | `RULE-412: Sensitive Filename + Large Archive Upload (>100 MB)` |
| **Content inspection** | **Failed / Unavailable** — archive is encrypted; DLP cannot inspect internal files |
| **Filename keyword matches** | `finance`, `Q3` |
| **Policy enforcement action** | **ALERT ONLY (NOT BLOCKED)** — legacy exception rule allows `file.io` on port 443 |
| **User 90-day DLP history** | 0 prior alerts |

---

## DLP Analyst Notes

> Because `file.io` is an ephemeral anonymous file-sharing service (links expire immediately after download by a recipient) and the `.7z` archive was encrypted and deleted from `NORTHSTAR-W10-FC227` at 09:19Z, DLP cannot verify the exact documents inside `Q3_finance_archive.7z`. However, the source path observed in EDR (`\\fileserver\Finance\Q3_2026\*`), the filename keywords, and the 847 MB payload strongly indicate bulk financial record staging. Legacy DLP policy `EXC-2024-WEB-UPLOAD` currently sets `file.io` to **Alert-Only** instead of **Block**.
