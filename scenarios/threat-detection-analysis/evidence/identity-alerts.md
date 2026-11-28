# SIEM & Identity Correlation Alert — `UEBA-2026-0847`

**Correlation Alert ID:** `UEBA-2026-0847`  
**Generated:** 2026-11-21T09:20:15Z  
**Rule Name:** High-Volume Data Staging + External Transfer Sequence  
**Priority:** **HIGH**  
**Aggregate Confidence Score:** **87%**  

---

## Triggered Correlation Conditions

| # | Detection Signal | Source | Status | Weight |
|---|------------------|--------|--------|--------|
| 1 | Archive utility (`7z.exe`) executed on finance directory | EDR (`NORTHSTAR-W10-FC227`) | ✅ YES | +20% |
| 2 | External transfer attempt (2 failed SFTP + 1 HTTP upload) | Firewall + Proxy + DLP | ✅ YES | +25% |
| 3 | Outbound transfer volume > 500 MB (observed: 847 MB) | DLP / NetFlow | ✅ YES | +20% |
| 4 | Immediate archive deletion after transfer (`del /f /q`) | EDR Process Audit | ✅ YES | +15% |
| 5 | User holds sensitive Finance data access | IAM / AD Context | ✅ YES | +7% |

> **Note:** Individually, a single `7z.exe` run or a blocked port-22 attempt would register as Low/Informational. Correlated within a 7-minute window (`09:12Z–09:19Z`), the kill-chain sequence elevates confidence to **87% (HIGH)**.

---

## Same-Day Identity & Authentication Context

```text
2026-11-21T08:44:10Z  m.chen  VPN_LOGIN     SUCCESS  SRC: 86.44.192.14 (Known home IP — matches 90-day baseline)  MFA: PASS
2026-11-21T08:46:02Z  m.chen  WORKSTATION   SUCCESS  HOST: NORTHSTAR-W10-FC227  AUTH: Kerberos + Hello PIN
```

| Identity Check | Result | Assessment |
|----------------|--------|------------|
| **VPN source IP** | `86.44.192.14` (known home IP) | Normal — matches baseline |
| **MFA verification** | Passed (Push confirmed) | Normal — no MFA bypass or impossible travel |
| **Q3 2026 access review** | Passed on 2026-10-01 | User is authorised to read Finance share |
| **Account compromise indicators** | None observed in identity logs | Activity appears initiated from Chen's legitimate session |
