# External Exposure Assessment

**Assessment date:** 2026-11-15  
**Performed by:** Vulnerability Management Team  
**Target:** `northstar-analytics-exports-prod` (S3 bucket, us-east-1)  

---

## Bucket Access Control Configuration

| Setting | Value | Risk |
|---------|-------|------|
| **Bucket ACL** | `AllUsers: READ` | 🔴 CRITICAL — publicly readable |
| **Block Public Access — Block public ACLs** | DISABLED | 🔴 |
| **Block Public Access — Ignore public ACLs** | DISABLED | 🔴 |
| **Block Public Access — Block public bucket policies** | DISABLED | 🔴 |
| **Block Public Access — Restrict public buckets** | DISABLED | 🔴 |
| **Bucket policy** | No explicit Deny | 🟠 No deny override |
| **Access logging** | DISABLED | 🔴 No audit trail |
| **Object versioning** | DISABLED | 🟠 No version recovery |
| **MFA Delete** | DISABLED | 🟠 No deletion protection |
| **Encryption at rest** | AES-256 SSE-S3 | 🟢 Encrypted (but ACL allows download) |

---

## Verification Test Results

The following curl HEAD requests were issued from an external IP address (no credentials) on 2026-11-15:

```
$ curl -I https://northstar-analytics-exports-prod.s3.amazonaws.com/customer_export_2026-10-31.csv
HTTP/1.1 200 OK
Content-Length: 2201483
Content-Type: text/csv
Last-Modified: Thu, 31 Oct 2026 11:04:17 GMT
x-amz-server-side-encryption: AES256

$ curl -I https://northstar-analytics-exports-prod.s3.amazonaws.com/customer_export_2026-09-30.csv
HTTP/1.1 200 OK
Content-Length: 1987241
Content-Type: text/csv

$ curl -I https://northstar-analytics-exports-prod.s3.amazonaws.com/analytics_raw_2026-11.json
HTTP/1.1 200 OK
Content-Length: 933642104
Content-Type: application/json
```

> **Result:** All three objects returned **HTTP 200 OK** without any authentication headers. Any internet user can download these files directly.

---

## S3 Bucket Listing

Unauthenticated bucket listing test:

```
$ curl https://northstar-analytics-exports-prod.s3.amazonaws.com/?list-type=2
HTTP/1.1 200 OK

<?xml version="1.0" encoding="UTF-8"?>
<ListBucketResult>
  <Name>northstar-analytics-exports-prod</Name>
  <KeyCount>847</KeyCount>
  <MaxKeys>1000</MaxKeys>
  <IsTruncated>false</IsTruncated>
  ... [847 object keys visible]
</ListBucketResult>
```

> **Result:** Bucket listing is publicly accessible. Full object inventory of 847 items is exposed.

---

## Missing Safeguards Summary

| Safeguard | Status | Impact if exploited |
|-----------|--------|---------------------|
| Block Public Access settings | ALL DISABLED | Public download of all 847 objects |
| Access logging | DISABLED | No record of who downloaded data or when |
| Bucket policy with explicit Deny | MISSING | No fallback access restriction |
| Versioning | DISABLED | Deleted objects are unrecoverable |
| MFA Delete | DISABLED | Objects can be deleted without MFA |

---

## Assessment Conclusion

> **Encryption does not protect this data.** AES-256 SSE-S3 encrypts data at rest on AWS infrastructure, but the encryption is transparent — when a user downloads an object via HTTPS, AWS decrypts it automatically. The public ACL grants download access to any unauthenticated user. The effective posture is equivalent to hosting the files on an open web server with no password.
