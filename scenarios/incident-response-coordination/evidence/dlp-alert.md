# DLP Incident Report — `IR-2026-0231`

**Alert ID:** `DLP-2026-5109` (Linked to `IR-2026-0231`)  
**Alert triggered:** 2026-11-22T01:53:22Z  
**Policy matched:** `Bulk Customer PII Export > 10,000 records`  
**Severity:** **CRITICAL**  

---

## Exfiltration & Control Summary

| Field | Value |
|-------|-------|
| **Account** | `r.hayes@northstar.internal` |
| **Source application** | SAP-CRM (`crm-prod-01.northstar.int`) → `NORTHSTAR-W10-AD089` |
| **Exported filename** | `customer_export_full_2026-11-22.csv` |
| **Record count** | **127,443 customer accounts** |
| **File size** | 89 MB |
| **Destination** | `external-ftp.datacorp-services.net` (IP `198.51.100.129`, unapproved external domain) |
| **Configured policy action** | **BLOCK** |
| **Actual enforcement result** | **FAILED TO BLOCK** — DLP agent is deployed only on endpoints, NOT on the CRM server; transfer completed via `NORTHSTAR-W10-AD089` SFTP egress before alert action completed |
| **Alert routing & monitoring gap** | Forwarded to shared SOC mailbox (`soc-alerts@northstar.internal`), which is **unmonitored 00:00–06:00 UTC**; first triaged at 06:18 UTC |
| **User 90-day export baseline** | 0 bulk exports (normal CRM Admin activity: individual record lookups & schema maintenance) |

---

## Exposed Data Schema (`customer_export_full_2026-11-22.csv`)

| Field | Data Category | Sensitivity |
|-------|---------------|-------------|
| `full_name` | Personal identity | PII (GDPR Art. 4) |
| `email` | Contact PII | PII (GDPR Art. 4) |
| `phone` | Contact PII | PII (GDPR Art. 4) |
| `address` | Residential address | PII (GDPR Art. 4) |
| `account_number` | Banking / account identifier | Financial PII |
| `sort_code` | UK banking routing code | Financial PII |
| `transaction_history` (12 months) | Detailed financial & behavioural history | **GDPR Special / High-Risk Financial Data** |

---

## Regulatory & Control Implications

> 127,443 individuals' personal and 12-month financial transaction data left Northstar's environment to an unapproved external server (`datacorp-services.net`). Because the CRM server lacked a DLP enforcement agent and the overnight SOC mailbox was unmonitored between 00:00 and 06:00 UTC, containment was delayed by over 4.5 hours.
