# IAM Policy: svc-analytics-pipeline-inline
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:*", "ec2:RunInstances", "ec2:Describe*"],
    "Resource": "*"
  }]
}
```
**Risk:** Wildcard `s3:*` allowed bucket creation and ACL modification (`PutBucketAcl`) without SCP guardrails.