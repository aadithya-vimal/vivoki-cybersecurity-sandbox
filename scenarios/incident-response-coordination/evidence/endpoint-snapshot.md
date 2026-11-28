# Endpoint Forensic Snapshot — `NORTHSTAR-W10-AD089`

**Snapshot taken:** 2026-11-22T10:30:00Z  
**Collected by:** Northstar Incident Response Team (Live triage + disk metadata capture)  
**Target host:** `NORTHSTAR-W10-AD089` (Assigned to Reece Hayes, `r.hayes`)  
**Incident reference:** `IR-2026-0231`  

---

## Forensic Artefacts Collected

| Artefact Category | Finding | Timestamp / Date | Significance |
|-------------------|---------|------------------|--------------|
| **File system / Recycle Bin** | `customer_export_full_2026-11-22.csv` created at `01:52:40Z`, deleted at `01:53:45Z`; Recycle Bin emptied at `01:53:46Z` | 2026-11-22 01:52–01:53Z | Deliberate post-exfiltration cleanup within 26 seconds of SFTP completion |
| **Browser history (Edge/Chrome)** | Visited `https://datacorp-services.net` (unknown unapproved site, domain registered 14 days ago) | **2026-11-19** (3 days prior) | Pre-incident reconnaissance / destination setup |
| **Installed software** | **WinSCP 6.1** installed under user profile (`%LOCALAPPDATA%\Programs\WinSCP`) — not part of standard corporate build | **2026-11-19** (3 days prior) | Non-standard file-transfer tool staged 3 days in advance |
| **USB device history (USBSTOR)** | SanDisk Ultra USB 3.0 drive (`S/N: 4C530001180912`) connected and removed | **2026-11-21T23:12Z – 23:14Z** (prior evening) | Additional staging/media activity hours before remote export |
| **Active/cached NETSTAT** | Outbound SFTP session established to `198.51.100.129` (`external-ftp.datacorp-services.net`) | 2026-11-22T01:53:19Z | Confirms external transfer target IP |
| **Clipboard at snapshot time** | Empty | 2026-11-22T10:30:00Z | No residual data in clipboard |

---

## Forensic Assessment

> The combination of browser visits to `datacorp-services.net` and local installation of non-standard `WinSCP 6.1` on **2026-11-19** (3 days prior), a SanDisk USB connection at **23:12Z on 2026-11-21**, and immediate Recycle Bin purging at **01:53:46Z** establishes strong indicators of **premeditation and deliberate anti-forensic cleanup**, rather than an accidental export or automated script misfire.
