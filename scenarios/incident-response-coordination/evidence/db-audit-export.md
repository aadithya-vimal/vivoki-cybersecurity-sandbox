# PostgreSQL Audit Log (prod-customer-db)
```sql
2026-11-18 21:09:44 UTC [adm.kpatel] COPY (SELECT customer_id, full_name, email, ssn_last4, iban FROM customer_pii_master) TO STDOUT CSV HEADER; -- rows=38400
```
**Note:** No approved change ticket (CHG) exists for 21:09 UTC.