# Data Classification Findings

**Classification scan date:** 2026-11-15  
**Performed by:** Data Governance Team — automated DLP + manual sampling  
**Bucket:** `northstar-analytics-exports-prod` (us-east-1)  

---

## File 1: customer_export_2026-10-31.csv

| Attribute | Value |
|-----------|-------|
| **File size** | 2.1 MB |
| **Row count** | 14,847 rows |
| **Encoding** | UTF-8 |
| **Classification result** | **CONFIDENTIAL — Personal Financial Information** |

**Column schema detected:**

| Column name | Data type | Sensitivity |
|-------------|-----------|-------------|
| `customer_id` | Integer | Internal identifier |
| `full_name` | String | PII — Personal name |
| `email` | String | PII — Contact identifier |
| `phone` | String | PII — Contact identifier |
| `address` | String | PII — Postal address |
| `account_balance` | Decimal | Financial data |
| `credit_score` | Integer | Financial data (sensitive) |
| `last_transaction_date` | Date | Financial data |

**PII detection summary:**
- 14,847 unique email addresses detected
- 14,847 unique phone numbers detected
- 14,847 postal addresses detected
- 14,847 account balance figures
- 14,847 credit score values

---

## File 2: analytics_raw_2026-11.json

| Attribute | Value |
|-----------|-------|
| **File size** | 890 MB |
| **Record count** | ~2.4 million event records |
| **Format** | NDJSON (newline-delimited JSON) |
| **Classification result** | **SENSITIVE — Behavioural and Identity Data** |

**Sample record fields (extracted from first 1000 records):**

| Field | Example value | Sensitivity |
|-------|---------------|-------------|
| `session_token` | `eyJhbGc...` | Identity — active session |
| `user_id` | `USR-449231` | Identifier |
| `device_fingerprint` | `a1b2c3d4e5f6...` | Device identity |
| `ip_address` | `86.44.192.14` | PII (GDPR) |
| `page_path` | `/account/settings` | Behavioural |
| `timestamp` | `2026-11-01T09:14:22Z` | — |

---

## Regulatory Relevance

| Regulation | Applicability | Basis |
|------------|---------------|-------|
| **GDPR Article 4** | ✅ Applies | Names, emails, phone numbers, IP addresses = personal data |
| **GDPR Article 9** | ⚠️ Under review | Financial data may qualify as economic profiling |
| **PCI DSS Req. 3** | ✅ Applies | Account balances and transaction history constitute financial data |
| **UK Data Protection Act 2018** | ✅ Applies | Mirrors GDPR for UK persons |

---

## Classification Conclusion

> The bucket contains **CONFIDENTIAL** and **SENSITIVE** data as defined by the Northstar Data Classification Standard. The public ACL on this bucket means that all 14,847 customer records and ~2.4 million behavioural events are readable by any internet user. This meets the threshold for a **notifiable personal data breach** under GDPR Article 33 if the exposure cannot be bounded to an earlier date.
