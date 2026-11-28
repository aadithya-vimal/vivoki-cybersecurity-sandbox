# Cloud Asset Discovery Report

**Tool:** CloudMapper v2.3  
**Scan date:** 2026-11-15  
**Scan scope:** AWS us-east-1, us-west-2, eu-west-1  
**Conducted by:** Infrastructure Security Team  

---

## Discovered Assets — Not in CMDB

### Asset 1: S3 Bucket

| Field | Value |
|-------|-------|
| **Resource ID** | `northstar-analytics-exports-prod` |
| **Region** | us-east-1 |
| **Resource type** | Amazon S3 Bucket |
| **Created** | 2026-08-14 |
| **Last modified** | 2026-11-14 |
| **Object count** | 847 objects |
| **Total size** | 12.3 GB |
| **ACL** | `AllUsers: READ` (PUBLIC) |
| **Tag: Environment** | `undefined` |
| **Tag: Owner** | `undefined` |
| **Tag: Classification** | `undefined` |
| **CMDB match** | ❌ No matching record |

**File pattern analysis (sampled 50 objects):**

| Pattern | Count | Example filename |
|---------|-------|-----------------|
| `customer_*.csv` | 31 | `customer_export_2026-10-31.csv` |
| `export_2026*.json` | 14 | `analytics_raw_2026-11.json` |
| `config_*.yaml` | 3 | `config_pipeline_v2.yaml` |
| Other | 2 | `README_internal.txt` |

---

### Asset 2: EC2 Instance

| Field | Value |
|-------|-------|
| **Instance ID** | `i-0a4b2f9c8d1e3f7a` |
| **Region** | us-east-1 |
| **State** | Running |
| **Instance type** | t3.medium |
| **AMI** | ami-0abc123def456789 (Amazon Linux 2) |
| **Launch date** | 2026-08-14 |
| **Security group inbound** | ❌ No rules documented in CMDB |
| **Tag: Environment** | `undefined` |
| **Tag: Owner** | `undefined` |
| **Tag: Classification** | `undefined` |
| **CMDB match** | ❌ No matching record |

---

## Discovery Tool Notes

> CloudMapper v2.3 performs continuous enumeration of AWS resources and cross-references against the official CMDB. Assets with no CMDB entry are flagged as **UNMANAGED**. Neither `northstar-analytics-exports-prod` nor `i-0a4b2f9c8d1e3f7a` appears in the official Configuration Management Database.

---

## Summary of Gaps

| Gap | Detail |
|-----|--------|
| No CMDB record | Neither asset registered in asset inventory |
| No owner tags | Environment, Owner, Classification tags all undefined |
| Public bucket ACL | S3 bucket is publicly readable without authentication |
| Unreviewed EC2 | Instance has no documented security group rules |
