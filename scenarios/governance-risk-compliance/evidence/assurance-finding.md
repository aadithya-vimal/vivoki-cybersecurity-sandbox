# Internal Assurance Finding GRC-014

**Audit Engagement:** Q3 Customer Data Assurance Review | **Auditor:** Internal Audit (M. Thorne)  
**Finding Status:** OPEN (Overdue) | **Original Target Date:** 2026-11-15 | **Days Overdue:** 7

## Sample Testing Results
| Control | Sample Size | Passed | Failed | Evidence Gap Observed |
|---|---:|---:|---:|---|
| CD-01 Ownership | 1 | 0 | 1 | Control Register owner field is `[UNASSIGNED]` |
| CD-02 Q3 Access Review | 25 accounts | 0 | 25 | No Q3 sign-off sheet or IAM export supplied |
| CD-03 Retention Purge | 120 expired records | 0 | 120 | No purge job log or deletion certificate provided |
| CD-04 Supplier Assurance | 1 processor | 0 | 1 | Processor SOC 2 expired 2025-12-31 |

## Auditor Conclusion
Control design is documented in STD-SEC-014, but **operating effectiveness cannot be verified** for Q3 2026 due to missing execution logs and unassigned ownership.
