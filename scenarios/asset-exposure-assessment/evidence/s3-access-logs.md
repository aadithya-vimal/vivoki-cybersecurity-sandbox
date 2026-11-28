# CloudTrail & S3 Access Log Sample
```json
[
  {"timestamp": "2026-11-14T21:14:08Z", "bucket": "northstar-analytics-exports-prod", "event": "GetObject", "key": "customer_export_2026-10-31.csv", "sourceIP": "185.220.101.44", "userAgent": "python-requests/2.31.0", "httpStatus": 200},
  {"timestamp": "2026-11-14T21:14:19Z", "bucket": "northstar-analytics-exports-prod", "event": "ListBucket", "sourceIP": "185.220.101.44", "userAgent": "aws-cli/2.15.0", "httpStatus": 200},
  {"timestamp": "2026-11-15T03:42:11Z", "bucket": "northstar-analytics-exports-prod", "event": "GetObject", "key": "analytics_raw_2026-11.json", "sourceIP": "91.214.124.77", "userAgent": "curl/8.4.0", "httpStatus": 200}
]
```
**Observation:** Unauthenticated external downloads (`httpStatus: 200`) occurred prior to discovery.