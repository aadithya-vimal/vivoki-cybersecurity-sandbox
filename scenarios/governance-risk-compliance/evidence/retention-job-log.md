# Retention Job Scheduler Execution Log (cust-purge-monthly)
```log
2026-07-01T02:00:00Z INFO  job=cust-purge-monthly status=SUCCESS deleted_rows=412
2026-08-01T02:00:00Z WARN  job=cust-purge-monthly status=SKIPPED reason="maintenance_lock_active"
2026-09-01T02:00:00Z ERROR job=cust-purge-monthly status=DISABLED reason="config_flag_false"
2026-10-01T02:00:00Z ERROR job=cust-purge-monthly status=DISABLED reason="config_flag_false"
2026-11-01T02:00:00Z ERROR job=cust-purge-monthly status=DISABLED reason="config_flag_false"
```
**Finding:** 1,340+ expired customer records remain retained beyond the 36-month contractual limit.