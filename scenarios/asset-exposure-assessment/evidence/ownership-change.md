# Asset Ownership Investigation Log

**Investigation date:** 2026-11-15  
**Performed by:** IAM Team + HR  
**Assets under investigation:** `northstar-analytics-exports-prod` (S3), `i-0a4b2f9c8d1e3f7a` (EC2)  

---

## CMDB Query Results

```sql
SELECT * FROM cmdb_assets
WHERE asset_id LIKE '%northstar-analytics-exports-prod%'
   OR asset_id LIKE '%i-0a4b2f9c8d1e3f7a%'
   OR tags LIKE '%analytics-exports%';

-- Result: 0 rows returned
```

> **Finding:** Neither asset appears in the Configuration Management Database (CMDB). No historical records, no decommission dates, no handover logs.

---

## IAM Audit Trail

| Event | Detail |
|-------|--------|
| **Bucket created** | 2026-08-14T09:31:04Z |
| **Created by** | IAM user `svc-analytics-pipeline` (service account) |
| **Last `s3:PutObject`** | 2026-11-14T23:47:12Z |
| **Source IP of last write** | 10.42.0.17 (internal analytics server) |
| **Last `s3:GetObject` (authenticated)** | 2026-11-10T14:22:00Z by `svc-analytics-pipeline` |
| **IAM user owner** | Formerly associated with Analytics team (Marcus Webb) |

**Service account `svc-analytics-pipeline` history:**

| Date | Action | Actor |
|------|--------|-------|
| 2026-08-14 | Created | Marcus Webb (Senior IAM action) |
| 2026-09-01 | Deprovisioning initiated for Webb | HR offboarding |
| 2026-09-01 | Webb's personal IAM user deprovisioned | IAM Team |
| 2026-09-15 | `svc-analytics-pipeline` NOT deprovisioned | ⚠️ Oversight — no offboarding checklist |
| 2026-11-14 | Last write to bucket | Automated pipeline (service account still active) |

---

## Personnel Records

### Marcus Webb — Former Analytics Lead

| Attribute | Detail |
|-----------|--------|
| **Last day** | 2026-09-01 |
| **Role** | Senior Analytics Lead |
| **Personal IAM account** | Deprovisioned 2026-09-01 ✅ |
| **Service accounts owned** | `svc-analytics-pipeline` — NOT reviewed ❌ |
| **Offboarding checklist completed** | ❌ No asset-transfer section completed |
| **Workload handover** | ❌ No formal handover document found |

### Priya Nair — Current Analytics Team Lead

| Attribute | Detail |
|-----------|--------|
| **Start date** | 2026-09-15 |
| **Aware of bucket** | ❌ No — first notified 2026-11-15 |
| **Aware of EC2 instance** | ❌ No |
| **Received handover from Webb** | ❌ No formal handover received |

---

## Risk Register Check

```
Query: Risk register entries related to 'analytics', 'pipeline', 'northstar-analytics-exports-prod'
Result: 0 entries found
```

> **Finding:** No risk register entry exists for this asset or the associated pipeline service account. The unmanaged service account and unregistered assets represent an orphan risk with no assigned treatment.

---

## HR Offboarding Process Assessment

**Offboarding checklist for Marcus Webb (retrieved from HR system):**

| Checklist item | Status |
|----------------|--------|
| Personal account deprovisioned | ✅ Complete |
| Laptop returned | ✅ Complete |
| Email forwarding set up | ✅ Complete |
| **Service accounts inventoried and transferred** | ❌ Not completed |
| **Cloud assets inventoried and assigned** | ❌ Not completed |
| **Data assets reviewed** | ❌ Not completed |

> **Root cause:** The HR offboarding checklist does not include a mandatory step for service account and cloud asset transfer. This gap allowed `svc-analytics-pipeline` and its associated cloud resources to operate without an accountable owner for 76 days after Webb's departure.
