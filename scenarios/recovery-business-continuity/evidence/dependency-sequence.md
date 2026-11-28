# Mandatory Restoration Sequence
1. **Stage 1:** Active Directory / Identity Provider & Secrets Vault (verify clean).
2. **Stage 2:** Billing Database (`prod-billing-db`) in isolated recovery VLAN + schema integrity check.
3. **Stage 3:** Billing Core API + Customer Portal API (smoke test + reconciliation).
4. **Stage 4:** Re-connect perimeter ingress only after CISO + Business Owner sign-off.