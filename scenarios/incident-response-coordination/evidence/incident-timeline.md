# Incident Timeline — INC-2026-118 (Customer Data Exposure)
| Time (UTC) | Actor / Host | Action | Evidence Source |
|---|---|---|---|
| 21:04:11 | `adm.kpatel` | Privileged VPN login from unrecognised residential ASN | Auth Log |
| 21:09:44 | `adm.kpatel` | Exported `customer_pii_master` (38,400 rows) | DB Audit |
| 21:14:02 | `WKS-OPS-019` | Staged encrypted archive `export_nov18.zip` | EDR Snapshot |
| 21:19:50 | `WKS-OPS-019` | Uploaded 1.8 GB to external personal cloud storage | DLP Alert |