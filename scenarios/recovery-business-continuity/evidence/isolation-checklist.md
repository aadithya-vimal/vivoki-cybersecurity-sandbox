# Incident Isolation & Pre-Recovery Checklist

**Incident:** Ransomware encryption alert on `crm-prod-01.northstar.int`  
**Isolation completed:** 2026-11-22T14:35:00Z  
**Incident Commander:** Security Operations / Infrastructure  

---

## Containment & Forensic Readiness Checklist

- [x] **Network isolation applied** — VLAN moved to quarantine segment at `14:30Z`
- [x] **VPN access to CRM segment revoked** — all administrative tunnels terminated
- [x] **Snapshot of running VM taken before isolation** — preserved at `14:30Z` for forensic inspection only
- [x] **Logs forwarded to SIEM** — immutable retention enabled
- [ ] **Memory dump taken** — **PENDING** (forensic specialist unavailable; scheduled for `15:00Z`)
- [ ] **Malware sample extracted** — **NOT STARTED** (dependent on VM snapshot / memory analysis)
- [ ] **Clean backup verified** — **IN PROGRESS** (full backup verified; incremental boundary under review)
- [x] **Business impact assessment completed** — see `evidence/business-impact.md`
- [ ] **Recovery authorisation obtained** — **PENDING CFO sign-off** (required for >4h data loss)
- [ ] **Communication to affected teams sent** — **PENDING** (Support and Billing awaiting restoration ETA)

---

## Technical Scope Note

> Encrypted file extensions (`.locked`) were detected on **847 files** located exclusively within `/var/sap/data/attachments/`. Core SAP database tables appear unaffected by encryption; however, active ransomware persistence on the OS cannot be ruled out until memory and malware analysis complete. **Do NOT rebuild or overwrite the original VM before memory dump capture.**
