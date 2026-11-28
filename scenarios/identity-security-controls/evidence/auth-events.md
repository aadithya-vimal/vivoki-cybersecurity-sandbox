# Authentication & Access Log Extract

**Collection window:** 2026-11-20 00:00:00Z – 2026-11-20 23:59:59Z  
**Sources:** Okta Identity Cloud, `corp-vpn-01`, Linux Bastion/SSH (`prod-db-01`, `prod-db-02`), `dev-jumpbox-01`, File Server Audit  
**Extracted by:** SOC / IAM Monitoring  

---

## Raw Event Stream (UTC)

```text
2026-11-20T02:14:33Z  d.morrison  SUCCESS  SSH          prod-db-01.northstar.int  SRC: 185.62.148.44 (Residential ISP, Romania)  AUTH: key+password (via sg-db-admin-prod)
2026-11-20T02:15:01Z  d.morrison  SUCCESS  SSH          prod-db-02.northstar.int  SRC: 185.62.148.44 (Residential ISP, Romania)  AUTH: key+password (via sg-db-admin-prod)
2026-11-20T02:15:49Z  d.morrison  DB_QUERY prod-db-01   "SELECT * FROM customer_records LIMIT 50000"  ROWS_RETURNED: 50000
2026-11-20T07:31:12Z  t.walker    SUCCESS  VPN          corp-vpn-01               SRC: 92.205.17.3 (UK Residential)  MFA: BYPASSED (exception SRV-20214)
2026-11-20T07:31:58Z  t.walker    SUCCESS  RDP          dev-jumpbox-01            SRC: 10.80.12.19 (via corp-vpn-01)
2026-11-20T07:45:00Z  t.walker    FILE_ACCESS dev-jumpbox-01 "\\\\fileserver\\HR\\Compensation\\2026_salary_bands.xlsx"  ACTION: READ
2026-11-20T09:00:00Z  d.morrison  SUCCESS  Office365    corp-tenant               SRC: 10.0.0.42 (London HQ Office)  MFA: PASS
2026-11-20T09:03:15Z  d.morrison  SUCCESS  SSH          prod-db-01.northstar.int  SRC: 10.0.0.42 (London HQ Office)  AUTH: key+password
```

---

## Behavioural & Geo-Velocity Context

| Account | Event Time (UTC) | Source IP / Geo | Context & Anomalies |
|---------|------------------|-----------------|---------------------|
| `d.morrison` | 02:14 – 02:15 | `185.62.148.44` (Romania, Residential ISP) | Outside normal hours (08:30–17:30 UK); no approved travel notice; `d.morrison` is UK-based and authenticated from London HQ (`10.0.0.42`) at 09:00Z (impossible/anomalous 6h45m travel window if unverified). |
| `d.morrison` | 02:15:49 | `prod-db-01` | Executed bulk `SELECT * FROM customer_records LIMIT 50000` using retained `sg-db-admin-prod` privileges. Business Analyst role does not require direct production DB SSH or raw table dumps. |
| `t.walker` | 07:31:12 | `92.205.17.3` | Connected to `corp-vpn-01` using single-factor password authentication; MFA skipped due to unrevoked `SRV-20214` policy tag. |
| `t.walker` | 07:45:00 | `dev-jumpbox-01` | Accessed sensitive HR file `2026_salary_bands.xlsx` on shared file server — exceeds stated contractor scope of dev environment and Jira. |
| `d.morrison` | 09:00 – 09:03 | `10.0.0.42` (HQ Office) | Routine morning office sign-in to Office365, followed by another direct SSH session to `prod-db-01`. |

---

## Alert Correlation Note

> Single-factor VPN login for `t.walker` did not trigger a SIEM alert because the IdP policy rule explicitly suppresses MFA alerts for accounts tagged `exception:SRV-20214`, regardless of the exception's expiry date. The `d.morrison` 02:14Z Romanian SSH session triggered a low-severity geo-anomaly notice that was queued for morning review.
