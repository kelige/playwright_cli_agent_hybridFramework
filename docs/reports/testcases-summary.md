# Test Cases Run Summary

- Date: 2026-12-16T05:52:42.853Z
- Command: npm run testcases
- Roles run: platform-admin, admin, user-manager, chairman, chief, scanner-operator, evaluator
- Roles passed: 1/7
- Tests: 736 passed, 24 failed, 0 skipped
- Defects this run: 24 (new bug records: 1)
- Total duration: 13m 21s
- Cases covered: 1073/1073 (100%)
- Automated: 919, Live/HITL: 21, Pending: 133

| Role | Status | Duration | Defects | HTML report | Dashboard | Log |
| --- | --- | --- | --- | --- | --- | --- |
| platform-admin | FAIL | 2m 24s | 6 | [open](../../reports/testcases/platform-admin/index.html) | [open](../../custom-report/testcases/platform-admin/index.html) | [log](./logs/platform-admin.log) |
| admin | FAIL | 1m 35s | 4 | [open](../../reports/testcases/admin/index.html) | [open](../../custom-report/testcases/admin/index.html) | [log](./logs/admin.log) |
| user-manager | FAIL | 4m 46s | 6 | [open](../../reports/testcases/user-manager/index.html) | [open](../../custom-report/testcases/user-manager/index.html) | [log](./logs/user-manager.log) |
| chairman | FAIL | 1m 29s | 3 | [open](../../reports/testcases/chairman/index.html) | [open](../../custom-report/testcases/chairman/index.html) | [log](./logs/chairman.log) |
| chief | FAIL | 1m 08s | 1 | [open](../../reports/testcases/chief/index.html) | [open](../../custom-report/testcases/chief/index.html) | [log](./logs/chief.log) |
| scanner-operator | FAIL | 1m 04s | 4 | [open](../../reports/testcases/scanner-operator/index.html) | [open](../../custom-report/testcases/scanner-operator/index.html) | [log](./logs/scanner-operator.log) |
| evaluator | PASS | 56s | 0 | [open](../../reports/testcases/evaluator/index.html) | [open](../../custom-report/testcases/evaluator/index.html) | [log](./logs/evaluator.log) |

## Defects by role

### platform-admin: 6 defects

- [S2] DVS-MXPPAUZO-QIGB — Tenant details cannot be updated
- [S2] DVS-MXPPBMZ9-QU91 — Tenant list contains duplicate ids or codes
- [S3] DVS-MXPPCR8J-Y6NI — Back and forward navigation breaks the platform console
- [S4] DVS-MXPPCUBB-I4Q0 — Platform console title does not identify the control plane
- [S3] DVS-MXPPD1WZ-6WHK — University list cannot be narrowed at scale
- [S2] DVS-MXPPDB1P-INLA — A provisioned university appears exactly once in the tenant list

### admin: 4 defects

- [S2] DVS-MXPPEIOG-AN0F — Unknown-account and wrong-password alerts reveal no account state
- [S1] DVS-MXPPEQY2-CDLI — Paper creation or the pass-marks validation fails
- [S1] DVS-MXPPETN4-7Z2R — The paper cannot be configured, uploaded and submitted
- [S1] DVS-MXPPEW91-YRTK — The marking scheme cannot be created and frozen

### user-manager: 6 defects

- [S2] DVS-MXPPGIUE-AA5B — Scanner operator module access offers digitization only
- [S3] DVS-MXPPGJJ6-MPL3 — Role selector offers Exam invigilator as an optional role
- [S2] DVS-MXPPGZKY-UI76 — Role and module defaults are visible before Create user
- [S2] DVS-MXPPILRB-X8AU — Email local-part boundary accepts 64 characters and rejects 65
- [S2] DVS-MXPPIMBN-N3HO — Full email boundary accepts 254 characters and rejects 255
- [S2] DVS-MXPPLL79-3NEX — No operational centre creates an exam invigilator without a centre

### chairman: 3 defects

- [S1] DVS-MXPPM7ZS-LGI3 — An evaluator can create Chairman nominations
- [S2] DVS-MXPPMDJI-P3J5 — Duplicate email with case or whitespace creates a second chief
- [S2] DVS-MXPPMJCE-20BH — Can_nominate does not flip to false after a nomination

### chief: 1 defect

- [S1] DVS-MXPPP0MP-9S3W — The moderation and report chain cannot complete

### scanner-operator: 4 defects

- [S1] DVS-MXPPQ1PV-D6PG — Scanner operating centre does not match its assignment
- [S1] DVS-MXPPQ9HP-WC8G — Submitted paper is missing or its settings differ
- [S2] DVS-MXPPQCG3-DDYZ — Subject-script list omits the workflow packet
- [S1] DVS-MXPPQG32-6B8O — The workflow paper is not selectable for script creation

## Locations

- Bugs: docs/BUG_DVS.md
- Coverage: docs/reports/testcase-coverage.md / .json
- Pending cases: docs/reports/testcase-pending.csv
- Test cases: docs/testcases/DVS-TESTCASES.xlsx
- Playwright reports: reports/testcases/<role>/index.html
- Custom dashboards: custom-report/testcases/<role>/index.html
- JUnit: reports/testcases/<role>/results.xml
- Failure media: test-results/testcases/<role>/
