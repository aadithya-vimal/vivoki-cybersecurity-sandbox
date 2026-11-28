# User & Entity Behaviour Baseline — `m.chen@northstar.internal`

**Subject:** Marcus Chen (`m.chen@northstar.internal`)  
**Department / Role:** Corporate Finance — Finance Analyst  
**Peer Group:** Finance Analysts (12 users)  
**Baseline Window:** 90-day rolling profile (2026-08-23 to 2026-11-20)  
**Primary Workstation:** `NORTHSTAR-W10-FC227` (Windows 10 Enterprise, managed, BitLocker enabled)  

---

## Normal Operating Profile

| Dimension | Established 90-Day Baseline | Notes |
|-----------|-----------------------------|-------|
| **Login hours** | 08:30 – 18:00 Monday–Friday (UTC+0) | No weekend or late-night activity in 90 days |
| **Login locations** | Office LAN (`10.0.0.0/8`) or corporate VPN from home IP `86.44.192.x` | Consistent ISP (BT Residential UK) |
| **Approved applications** | SAP GUI, Excel, Chrome, SharePoint/OneDrive, Confluence | Never executed `7z.exe`, `winscp.exe`, or `curl.exe` |
| **Normal data access** | Finance shared drive (`\\fileserver\Finance`), SAP read-only, Confluence read | Standard quarterly reporting queries |
| **Daily external / cloud volume** | 50 – 200 MB/day via corporate SharePoint | Peer group median: **87 MB/day** (max observed: 215 MB) |
| **Anomaly detection threshold** | > 3 standard deviations from 90-day mean | 847 MB single-session upload is **> 6σ** above baseline |

---

## Peer Group Comparison (Finance Analysts, n = 12)

| Metric | Peer Median | Peer 95th Percentile | `m.chen` (2026-11-21) | Deviation |
|--------|-------------|----------------------|-----------------------|-----------|
| **Daily transfer volume** | 87 MB | 195 MB | 847 MB (single HTTP POST) | **9.7× peer median** |
| **CLI / scripting tools used** | 0 / day | 0 / day | `7z.exe`, `cmd.exe`, `curl.exe` | Unprecedented |
| **External file-sharing sites** | 0 | 0 | `file.io` + SFTP `198.51.100.44` | Unapproved channels |
| **DLP alerts (90 days)** | 0 | 0 | 1 HIGH (`DLP-2026-4821`) | First alert ever |
