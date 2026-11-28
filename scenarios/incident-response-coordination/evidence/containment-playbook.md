# Playbook PB-IR-04: Compromised Privileged Account
1. **Revoke** active SSO/VPN sessions and disable `adm.kpatel` immediately.
2. **Network-isolate** `WKS-OPS-019` via EDR (do NOT power off or wipe before memory/log capture).
3. **Block** destination domain/IP at egress proxy and revoke any OAuth/API tokens.
4. **Preserve** immutable copies of DB audit, DLP, and Auth logs under legal hold.