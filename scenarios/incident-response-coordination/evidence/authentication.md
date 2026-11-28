# Authentication & Access Timeline — Incident `IR-2026-0231`

**Incident reference:** `IR-2026-0231`  
**Date of activity:** 2026-11-22 (All timestamps UTC)  
**Subject account:** `r.hayes@northstar.internal` (Reece Hayes)  
**Sources:** Corporate VPN (`corp-vpn-01`), Windows Domain Auth, SAP-CRM Audit Log, SFTP Gateway, Physical Badge System  

---

## Employee Profile

| Attribute | Detail |
|-----------|--------|
| **Name / Username** | Reece Hayes (`r.hayes`) |
| **Role** | CRM Administrator |
| **Tenure** | 6 years |
| **Standard working hours** | 09:00 – 17:30 UTC (Monday–Friday) |
| **Assigned workstation** | `NORTHSTAR-W10-AD089` |
| **Authorised on-call / weekend maintenance** | None scheduled for 2026-11-22 |

---

## Chronological Event Timeline (UTC)

```text
2026-11-22T01:47:03Z  r.hayes  VPN          LOGIN      SRC: 92.168.44.17 (Residential UK — Hayes home IP)  MFA: PASS
2026-11-22T01:47:31Z  r.hayes  Workstation  LOGIN      HOST: NORTHSTAR-W10-AD089 (Remote RDP via VPN)
2026-11-22T01:48:15Z  r.hayes  SAP-CRM      LOGIN      MODULE: Customer Records Administration
2026-11-22T01:52:40Z  r.hayes  SAP-CRM      EXPORT     FILE: "customer_export_full_2026-11-22.csv" (127,443 records, 89 MB)
2026-11-22T01:53:19Z  r.hayes  SFTP         TRANSFER   DST: external-ftp.datacorp-services.net:21  SIZE: 89 MB  STATUS: SUCCESS
2026-11-22T01:54:02Z  r.hayes  SAP-CRM      LOGOUT     SESSION_DURATION: 5m 47s
2026-11-22T01:54:11Z  r.hayes  VPN          LOGOUT     SESSION_DURATION: 7m 08s
2026-11-22T09:15:00Z  r.hayes  BADGE_SWIPE  TURNSTILE  LOCATION: NORTHSTAR-HQ-TURNSTILE (Physical office arrival)
```

---

## Timeline Observations

- **Total remote session duration:** 7 minutes 8 seconds (`01:47:03Z` to `01:54:11Z`) in the middle of the night (01:47 AM local time).
- **Source attribution:** The VPN session originated from Hayes's registered UK residential IP (`92.168.44.17`) and passed MFA push authentication, followed by normal HQ turnstile badge-in at `09:15:00Z`.
- **Execution speed:** From SAP-CRM login (`01:48:15Z`) to full export (`01:52:40Z`) and SFTP exfiltration (`01:53:19Z`) took less than 5 minutes, indicating familiarity with the target query and destination setup.
