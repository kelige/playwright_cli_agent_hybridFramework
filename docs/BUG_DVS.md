# BUG_DVS — Defect Log

Every defect observed by the automated role suites is appended here by `utils/defectLog.ts`.
Run all role test cases with one command:

```bash
npm run testcases
```

A run never stops on a defect: the finding is recorded, the test continues, and the final
summary reports how many records were added.

**Severity**

| Level | Meaning |
| --- | --- |
| S1 | Blocks the workflow (a role cannot finish its business outcome) |
| S2 | Blocks one outcome (a step or validation is wrong) |
| S3 | Degraded behaviour with a workaround |
| S4 | Cosmetic / text |

**Status:** `Open` · `Confirmed` · `Fixed` · `Won't fix`

---

## Notes

- A missing step-up answers `428` (precondition required), not `401/403`; an unknown login answers
  `422`, not `401`. Test-side expectation errors must be corrected and removed so this log stays
  trustworthy.
- Test case IDs come from `docs/testcases/*.csv` and `docs/testcases/DVS-TESTCASES.xlsx`.

---

## Index

| ID | Date | Role | Area | Severity | Title | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DVS-MWN647X2-KME7 | 2026-11-19 | platform-admin | authorization | S1 | A tenant session can read the control plane | Open |
| DVS-MWN6C9DS-02NO | 2026-11-19 | admin | papers | S1 | Paper creation or the pass-marks validation fails | Open |
| DVS-MWN6C9LK-P7KE | 2026-11-19 | admin | papers | S1 | The paper cannot be configured, uploaded and submitted | Open |
| DVS-MWN6C9PQ-6QEJ | 2026-11-19 | admin | marking schemes | S1 | The marking scheme cannot be created and frozen | Open |
| DVS-MWN6CVR0-IJ0R | 2026-11-19 | chief | nomination | S1 | Nomination acceptance does not unlock the Chief scope | Open |
| DVS-MWN6D3X3-CH2U | 2026-11-19 | chief | allocation | S1 | Allocation does not enforce attendance or does not assign the packet | Open |
| DVS-MWN6D73D-T9FB | 2026-11-19 | chief | moderation | S1 | The moderation and report chain cannot complete | Open |
| DVS-MWN6CYCA-C1WY | 2026-11-19 | user-manager | workspace | S1 | The User Manager sidebar is wrong | Open |
| DVS-MWN6D53F-KL52 | 2026-11-19 | scanner-operator | packet | S1 | Packet submission or its guards fail | Open |
| DVS-MWN6DCEO-U1R2 | 2026-11-19 | evaluator | queue | S1 | The assignment catalog does not list this evaluator's work | Open |
| DVS-MWN6DCMQ-EMO6 | 2026-11-19 | evaluator | authorization | S1 | An anonymous or foreign assignment request is accepted | Open |
| DVS-MWN6I49M-10O5 | 2026-11-19 | evaluator | secure check | S1 | The secure evaluation check does not open the workspace | Open |
| DVS-MWN72J5Z-G846 | 2026-11-19 | evaluator | marking | S1 | Marks cannot be entered or the totals are wrong | Open |
| DVS-MWN76INL-OAOH | 2026-11-19 | evaluator | marking | S2 | Out-of-range marks are stored | Open |
| DVS-MWN76JOY-RGMT | 2026-11-19 | evaluator | performance | S3 | The evaluator catalog is slow | Open |
| DVS-MWN7FETQ-TAWQ | 2026-11-19 | platform-admin | authentication | S3 | Empty-credential login request is reset by the server | Open |
| DVS-MWN7XMIJ-CCVY | 2026-11-19 | platform-admin | Tenant isolation | S1 | Institution estate list is readable from a tenant session | Open |
| DVS-MWYLXR0R-UVH0 | 2026-11-27 | admin | academic configuration | S2 | A semester outside Sem 1 to Sem 8 is accepted | Open |
| DVS-MWYLYBO2-ZAEA | 2026-11-27 | chairman | chief master | S2 | Chief registration accepts invalid profiles | Open |
| DVS-MWYMCJO8-KITK | 2026-11-27 | admin | tenant isolation | S1 | A Chairman sees subjects from another programme | Open |
| DVS-MX32KJ5M-W176 | 2026-11-30 | platform-admin | Console navigation | S3 | Back and forward navigation breaks the platform console | Open |
| DVS-MX32KJ5W-DDMG | 2026-11-30 | platform-admin | Console navigation | S4 | Platform console title does not identify the control plane | Open |
| DVS-MX338ZA0-8GNO | 2026-11-30 | scanner-operator | Centre Scope | S1 | Scanner operating centre does not match its assignment | Open |
| DVS-MX3393QG-AOWG | 2026-11-30 | scanner-operator | Paper Selection | S1 | Submitted paper is missing or its settings differ | Open |
| DVS-MX3393QL-H7LP | 2026-11-30 | scanner-operator | Paper Selection | S2 | Subject-script list omits the workflow packet | Open |
| DVS-MX33959T-8LGB | 2026-11-30 | scanner-operator | Script Registration | S1 | The workflow paper is not selectable for script creation | Open |
| DVS-MX33JL1B-SHJ6 | 2026-11-30 | platform-admin | Platform authentication | S3 | Type-confused login payload is accepted | Open |
| DVS-MX33JLQ0-6OMI | 2026-11-30 | platform-admin | Tenant activation | S1 | Permanent password does not grant the administrator role | Open |
| DVS-MX33JRTB-4FWA | 2026-11-30 | platform-admin | authentication | S1 | The platform administrator cannot sign in | Open |
| DVS-MX33JRTT-KX2B | 2026-11-30 | platform-admin | tenants | S1 | The tenant list is not readable | Open |
| DVS-MX33JRUX-GUGU | 2026-11-30 | platform-admin | authentication | S1 | A wrong platform password is accepted | Open |
| DVS-MX33JRVC-D1CX | 2026-11-30 | platform-admin | authentication | S2 | An unknown platform account is disclosed or accepted | Open |
| DVS-MX33JRVV-A57N | 2026-11-30 | platform-admin | authentication | S2 | Empty credentials reach the authentication layer | Open |
| DVS-MX33JRY4-AFDE | 2026-11-30 | platform-admin | authorization | S1 | A university can be provisioned without a session | Open |
| DVS-MX33JS2N-4QT0 | 2026-11-30 | platform-admin | authorization | S1 | A tenant session can read another tenant from the control plane | Open |
| DVS-MX33JS49-P1NM | 2026-11-30 | platform-admin | resilience | S3 | Malformed JSON returns a server error | Open |
| DVS-MX33JTLB-E2F7 | 2026-11-30 | admin | Authentication | S1 | A wrong password is not refused | Open |
| DVS-MX33JYKY-ID6M | 2026-11-30 | admin | authentication | S1 | Admin cannot sign in with the permanent password | Open |
| DVS-MX33JYLC-JDS3 | 2026-11-30 | admin | authentication | S1 | A wrong password is not rejected | Open |
| DVS-MX33JYLN-RTQX | 2026-11-30 | admin | authentication | S2 | An unknown account does not get the same refusal | Open |
| DVS-MX33JYN8-DKID | 2026-11-30 | admin | authorization | S1 | The configuration catalog is readable without a session | Open |
| DVS-MX33K4RL-V91R | 2026-11-30 | user-manager | workspace | S1 | User Manager signs in and reaches the User management workspace | Open |
| DVS-MX33KCIG-9C32 | 2026-11-30 | user-manager | access and workspace | S1 | Sidebar exposes User management only and no foreign role module | Open |
| DVS-MX33KD62-7772 | 2026-11-30 | user-manager | identity | S2 | Identity endpoint reports the User Manager role | Open |
| DVS-MX33KD6G-9RN9 | 2026-11-30 | user-manager | authorization | S1 | User Manager cannot read the exam configuration catalog | Open |
| DVS-MX33KD7D-LW22 | 2026-11-30 | user-manager | access and workspace | S1 | Sign out revokes access to the user management API | Open |
| DVS-MX33KD8C-JO1C | 2026-11-30 | user-manager | access and workspace | S1 | Security catalog is readable by the User Manager with members, centres and role rules | Open |
| DVS-MX33KD9C-DX11 | 2026-11-30 | user-manager | authorization and RBAC | S2 | User Manager cannot read the scanning and receiving catalogs | Open |
| DVS-MX33KDB3-GH0T | 2026-11-30 | user-manager | authorization and RBAC | S2 | Catalog reports no policy-management capability for the User Manager | Open |
| DVS-MX33KHYF-B6EY | 2026-11-30 | chairman | identity | S2 | The Chairman identity or subject scope is wrong | Open |
| DVS-MX33KHZW-JKDD | 2026-11-30 | chairman | authorization | S1 | The Chairman catalog is readable without a session | Open |
| DVS-MX33KI08-YQ9S | 2026-11-30 | chairman | authorization | S1 | The Chairman can read admin-only governance data | Open |
| DVS-MX33KL3X-IKK6 | 2026-11-30 | chief | identity | S2 | The Chief grade is not reported | Open |
| DVS-MX33KL59-EDPA | 2026-11-30 | chief | authorization | S1 | The chief summary is readable without a session | Open |
| DVS-MX33ZMSS-JLAH | 2026-11-30 | platform-admin | University list | S2 | Tenant list contains duplicate ids or codes | Open |
| DVS-MX34FD2J-7AF7 | 2026-11-30 | chief | evaluator master | S1 | Evaluator registration, nomination or team listing fails | Open |
| DVS-MX34FTAI-8KHA | 2026-11-30 | scanner-operator | Script Registration | S2 | A page upload intent is missing | Open |
| DVS-MX34NGO6-JOWB | 2026-11-30 | admin | Academic configuration | S3 | A duplicate regulation code is accepted | Open |
| DVS-MX36BFEN-U4D4 | 2026-11-30 | admin | configuration | S1 | Created configuration records are missing from the catalog | Open |
| DVS-MX3C2VV6-EMO6 | 2026-11-30 | user-manager | input validation | S2 | Email local-part boundary accepts 64 characters and rejects 65 | Confirmed |
| DVS-MX3C2W5W-2GCO | 2026-11-30 | user-manager | input validation | S2 | Full email boundary accepts 254 characters and rejects 255 | Confirmed |
| DVS-MX3DKB8V-NCOE | 2026-11-30 | platform-admin | University list | S3 | University list cannot be narrowed at scale | Open |
| DVS-MX3DKFLV-JMUP | 2026-11-30 | platform-admin | university list | S2 | A provisioned university appears exactly once in the tenant list | Open |
| DVS-MX62OWJ9-7O8H | 2026-12-02 | user-manager | user provisioning | S2 | No operational centre creates an exam invigilator without a centre | Confirmed |
| DVS-MX63HUSJ-8S08 | 2026-12-02 | user-manager | role and module defaults | S2 | Scanner operator module access offers digitization only | Confirmed |
| DVS-MX63NA80-PH5B | 2026-12-02 | user-manager | role and module defaults | S3 | Role selector offers Exam invigilator as an optional role | Confirmed |
| DVS-MX8OQRPS-TTTP | 2026-12-04 | admin | authentication | S2 | Unknown-account and wrong-password alerts reveal no account state | Open |
| DVS-MX8OQWLH-OT81 | 2026-12-04 | admin | papers | S1 | The paper cannot be configured, uploaded and submitted | Open |
| DVS-MX8OQWP1-UEXV | 2026-12-04 | admin | marking schemes | S1 | The marking scheme cannot be created and frozen | Open |
| DVS-MXAIANN0-6Y7C | 2026-12-05 | Demo | Sign-in page | S3 | [DEMO] Sign-in button label differs from the documented wording | Open |
| DVS-MXPLO3PD-D0RU | 2026-12-16 | user-manager | user provisioning | S2 | Role and module defaults are visible before Create user | Open |
| DVS-MXPMTWEX-A1WA | 2026-12-16 | chairman | Chief master | S2 | Duplicate email with case or whitespace creates a second chief | Open |
| DVS-MXPMTZZN-SDZY | 2026-12-16 | chairman | Nomination integrity | S2 | Can_nominate does not flip to false after a nomination | Open |
| DVS-MXPMV0J5-TPAE | 2026-12-16 | platform-admin | Tenant lifecycle | S2 | Tenant details cannot be updated | Open |
| DVS-MXPPM7ZS-LGI3 | 2026-12-16 | chairman | Nomination integrity | S1 | An evaluator can create Chairman nominations | Open |

---
## Defect records

A record is appended below in this shape:

```text
### <DEFECT-ID> — <title>

- Date: <ISO timestamp>
- Role: <role under test>
- Area: <test case area>
- Severity: <S1-S4>
- Test case: <ID from docs/testcases/*.csv>
- Environment: <tenant URL, no credentials>
- Reproduce: <test title and file>
- Expected: <expected behaviour>
- Actual: <observed behaviour>
- Evidence: <screenshot or trace path, when captured>
- Status: Open
```

### DVS-MWN647X2-KME7 — A tenant session can read the control plane

- Date: 2026-11-19T06:27:21.494Z
- Role: platform-admin
- Area: authorization
- Severity: S1
- Test case: PAC-17
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: `npx playwright test --project=testcases --grep @platform-admin` (PAC-17, `tests/web/testcases/platform-admin.spec.ts`)
- Expected: the tenant administrator is refused (401/403/404) on `GET /api/v1/enterprise/tenants`
- Actual: the tenant administrator received HTTP 200 from the control-plane tenants route
- Evidence: `docs/reports/logs/platform-admin.log`; `reports/testcases/platform-admin/index.html`
- Status: Open

### DVS-MWN6C9DS-02NO — Paper creation or the pass-marks validation fails

- Date: 2026-11-19T06:33:36.640Z
- Role: admin
- Area: papers
- Severity: S1
- Test case: ADM-30/31
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: draft paper created; pass above max rejected
- Actual: create paper: expected 200, got 422 - {"detail": "Selected subject does not belong to the exam session programme"}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6C9LK-P7KE — The paper cannot be configured, uploaded and submitted

- Date: 2026-11-19T06:33:36.920Z
- Role: admin
- Area: papers
- Severity: S1
- Test case: ADM-32/33/34/35/36
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: sections ready, both PDFs uploaded, paper submitted
- Actual: paper content: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6C9PQ-6QEJ — The marking scheme cannot be created and frozen

- Date: 2026-11-19T06:33:37.070Z
- Role: admin
- Area: marking schemes
- Severity: S1
- Test case: ADM-37/38
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: scheme created and persisted as frozen
- Actual: create scheme: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6CVR0-IJ0R — Nomination acceptance does not unlock the Chief scope

- Date: 2026-11-19T06:34:05.628Z
- Role: chief
- Area: nomination
- Severity: S1
- Test case: CHF-10/11/12/13
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: pending, accepted once, scope unlocked, second accept refused
- Actual: accept nomination: expected 200, got 409 - {"detail": "This nomination has already been accepted"}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6D3X3-CH2U — Allocation does not enforce attendance or does not assign the packet

- Date: 2026-11-19T06:34:16.215Z
- Role: chief
- Area: allocation
- Severity: S1
- Test case: CHF-30/31/32/33/34
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: ready packet, attendance gate, single-evaluator assignment
- Actual: subject groups in the batch

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
- Evidence: (none captured)
- Status: Open

### DVS-MWN6D73D-T9FB — The moderation and report chain cannot complete

- Date: 2026-11-19T06:34:20.329Z
- Role: chief
- Area: moderation
- Severity: S1
- Test case: CHF-40/41/42/43
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: source -> operation -> approve -> moderation report submitted
- Actual: moderation selection: expected 200, got 404 - {"detail": "Batch not found"}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6CYCA-C1WY — The User Manager sidebar is wrong

- Date: 2026-11-19T06:34:08.986Z
- Role: user-manager
- Area: workspace
- Severity: S1
- Test case: USM-02
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: User management present; no admin or evaluator modules
- Actual: expect(locator).toBeVisible() failed

Locator: getByRole('navigation', { name: 'Primary navigation' }).getByRole('button', { name: 'User management', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('navigation', { name: 'Primary navigation' }).getByRole('button', { name: 'User management', exact: true }) with timeout 10000ms
  - waiting for getByRole('navigation', { name: 'Primary navigation' }).getByRole('button', { name: 'User management', exact: true })

- Evidence: (none captured)
- Status: Open

### DVS-MWN6D53F-KL52 — Packet submission or its guards fail

- Date: 2026-11-19T06:34:17.739Z
- Role: scanner-operator
- Area: packet
- Severity: S1
- Test case: SCN-30/31/32/33/34
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: complete packet submits once and becomes ready; incomplete/double submit refused
- Actual: submit packet: expected 200, got 409 - {"detail": "0/1 scripts stored. Processing, masking and secure storage must finish for every available script before submitting this packet."}
- Evidence: (none captured)
- Status: Open

### DVS-MWN6DCEO-U1R2 — The assignment catalog does not list this evaluator's work

- Date: 2026-11-19T06:34:27.216Z
- Role: evaluator
- Area: queue
- Severity: S1
- Test case: EVL-06
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 with the evaluator's assignments only
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 428
- Evidence: (none captured)
- Status: Open

### DVS-MWN6DCMQ-EMO6 — An anonymous or foreign assignment request is accepted

- Date: 2026-11-19T06:34:27.506Z
- Role: evaluator
- Area: authorization
- Severity: S1
- Test case: EVL-04/07
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: anonymous 401; a foreign assignment refused
- Actual: expect(received).toContain(expected) // indexOf

Expected value: 428
Received array: [400, 403, 404]
- Evidence: (none captured)
- Status: Open

### DVS-MWN6I49M-10O5 — The secure evaluation check does not open the workspace

- Date: 2026-11-19T06:38:09.946Z
- Role: evaluator
- Area: secure check
- Severity: S1
- Test case: EVL-20/21/22/23
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: acknowledgement required; begin enabled after checks; workspace opens
- Actual: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: (none captured)
- Status: Open

### DVS-MWN72J5Z-G846 — Marks cannot be entered or the totals are wrong

- Date: 2026-11-19T06:54:02.375Z
- Role: evaluator
- Area: marking
- Severity: S1
- Test case: EVL-30/31/32/33/34/35
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: anonymous pages, references, marks saved, totals equal the captured sum
- Actual: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: (none captured)
- Status: Open

### DVS-MWN76INL-OAOH — Out-of-range marks are stored

- Date: 2026-11-19T06:57:08.337Z
- Role: evaluator
- Area: marking
- Severity: S2
- Test case: EVL-36/37/38
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: negative, above-maximum and malformed marks are blocked
- Actual: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: (none captured)
- Status: Open

### DVS-MWN76JOY-RGMT — The evaluator catalog is slow

- Date: 2026-11-19T06:57:09.682Z
- Role: evaluator
- Area: performance
- Severity: S3
- Test case: EVL-60
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: responds inside the configured timeout
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 428
- Evidence: (none captured)
- Status: Open

### DVS-MWN7FETQ-TAWQ — Empty-credential login request is reset by the server

- Date: 2026-11-19T07:04:03.278Z
- Role: platform-admin
- Area: authentication
- Severity: S3
- Test case: PAC-04
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: `npx playwright test --project=testcases --grep @platform-admin` (PAC-04)
- Expected: 400/401/422 without creating a session
- Actual: the connection was reset (ECONNRESET) before a response was returned
- Evidence: `docs/reports/logs/platform-admin.log`; `reports/testcases/platform-admin/index.html`
- Status: Open

### DVS-MWN7XMIJ-CCVY — Institution estate list is readable from a tenant session

- Date: 2026-11-19T07:18:13.051Z
- Role: platform-admin
- Area: Tenant isolation
- Severity: S1
- Test case: PAC-118
- Environment: https://automation-testing-9.35-200-205-253.sslip.io
- Reproduce: `npx playwright test --project=testcases-api --grep @platform-admin` (PAC-118)
- Expected: the tenant administrator is refused (401/403/404) on `GET /api/v1/enterprise/institutions`
- Actual: the tenant administrator received HTTP 200 from the institution estate list
- Evidence: `tests/api/testcases/platform-admin.spec.ts` (PAC-118)
- Status: Open


### DVS-MWYLXR0R-UVH0 — A semester outside Sem 1 to Sem 8 is accepted

- Date: 2026-11-27T06:35:41.451Z
- Role: admin
- Area: academic configuration
- Severity: S2
- Test case: ADM-030
- Environment: https://automation-testing-213.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: semester 0 and semester 9 are both refused
- Actual: semesters accepted outside 1..8

expect(received).toHaveLength(expected)

Expected length: 0
Received length: 2
Received array:  [0, 9]
- Evidence: (none captured)
- Status: Open

### DVS-MWYLYBO2-ZAEA — Chief registration accepts invalid profiles

- Date: 2026-11-27T06:36:08.210Z
- Role: chairman
- Area: chief master
- Severity: S2
- Test case: CHM-13/14/15/17
- Environment: https://automation-testing-213.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: duplicate email, empty name, empty institution and empty subjects all refused
- Actual: invalid chief profiles accepted

expect(received).toHaveLength(expected)

Expected length: 0
Received length: 3
Received array:  [200, 200, 200]
- Evidence: (none captured)
- Status: Open


### DVS-MWYMCJO8-KITK — A Chairman sees subjects from another programme

- Date: 2026-11-27T06:47:11.768Z
- Role: admin
- Area: tenant isolation
- Severity: S1
- Test case: ADM-106
- Environment: https://automation-testing-213.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: each Chairman's catalog holds only its own programme's subject
- Actual: Chairmen with cross-programme visibility

expect(received).toHaveLength(expected)

Expected length: 0
Received length: 1
Received array:  ["scale.chair1.ymbvzf@example.com: 2 subject(s) outside its programme"]
- Evidence: (none captured)
- Status: Open

### DVS-MX32KJ5M-W176 — Back and forward navigation breaks the platform console

- Date: 2026-11-30T09:32:22.906Z
- Role: platform-admin
- Area: Console navigation
- Severity: S3
- Test case: PAC-022
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: the console returns to University management after Back and Forward
- Actual: expect(locator).toBeVisible() failed

Locator: getByText('University management', { exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('University management', { exact: true }) with timeout 10000ms
  - waiting for getByText('University management', { exact: true })

- Evidence: test-results/evidence/PAC-022/defect.txt
- AI triage: [product-defect, low confidence, in-session evidence review] The Back/Forward sequence failed to restore University management, but URL and authentication state were not captured after each action. Next step: rerun PAC-022 and record URL, page state, and session state after each history action.
- Status: Open

### DVS-MX32KJ5W-DDMG — Platform console title does not identify the control plane

- Date: 2026-11-30T09:32:22.916Z
- Role: platform-admin
- Area: Console navigation
- Severity: S4
- Test case: PAC-023
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: a non-empty product title distinct from the tenant workspace title
- Actual: expect(received).not.toBe(expected) // Object.is equality

Expected: not "ADMIEZO | Evaluation Operations"
- Evidence: test-results/evidence/PAC-023/defect.txt
- AI triage: [product-defect, medium confidence, in-session evidence review] The platform document title matches the tenant workspace title, contrary to PAC-023's stated requirement. Next step: confirm the control-plane branding requirement and assign it a distinct document title.
- Status: Open

### DVS-MX338ZA0-8GNO — Scanner operating centre does not match its assignment

- Date: 2026-11-30T09:51:23.544Z
- Role: scanner-operator
- Area: Centre Scope
- Severity: S1
- Test case: SCN-003
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: catalog centre id matches the provisioned centre
- Actual: provisioned centre id

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-003/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX3393QG-AOWG — Submitted paper is missing or its settings differ

- Date: 2026-11-30T09:51:29.320Z
- Role: scanner-operator
- Area: Paper Selection
- Severity: S1
- Test case: SCN-032
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: run paper lists configured code, title, packet size and page count
- Actual: workflow paper

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-032/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX3393QL-H7LP — Subject-script list omits the workflow packet

- Date: 2026-11-30T09:51:29.325Z
- Role: scanner-operator
- Area: Paper Selection
- Severity: S2
- Test case: SCN-033
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: paper groups include workflow group and script
- Actual: workflow paper id

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/SCN-033/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX33959T-8LGB — The workflow paper is not selectable for script creation

- Date: 2026-11-30T09:51:31.313Z
- Role: scanner-operator
- Area: Script Registration
- Severity: S1
- Test case: SCN-043
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: the submitted workflow paper is listed
- Actual: The receiving catalog did not return the workflow paper.
- Evidence: test-results/evidence/SCN-043/defect.txt
- AI triage: [unknown, low confidence, local-rules] The captured text does not point clearly to one failure class. Next step: Review the screenshot, DOM snapshot and test output together.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX33JL1B-SHJ6 — Type-confused login payload is accepted

- Date: 2026-11-30T09:59:38.303Z
- Role: platform-admin
- Area: Platform authentication
- Severity: S3
- Test case: PAC-055
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 4xx validation refusal; no authenticated session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 46

- Evidence: test-results/evidence/PAC-055/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JLQ0-6OMI — Permanent password does not grant the administrator role

- Date: 2026-11-30T09:59:39.192Z
- Role: platform-admin
- Area: Tenant activation
- Severity: S1
- Test case: PAC-086
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 and an administrator role from auth/me
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 208

- Evidence: test-results/evidence/PAC-086/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRTB-4FWA — The platform administrator cannot sign in

- Date: 2026-11-30T09:59:47.087Z
- Role: platform-admin
- Area: authentication
- Severity: S1
- Test case: PAC-01
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 and an authenticated platform session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 217

- Evidence: test-results/evidence/PAC-01/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRTT-KX2B — The tenant list is not readable

- Date: 2026-11-30T09:59:47.105Z
- Role: platform-admin
- Area: tenants
- Severity: S1
- Test case: PAC-05
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 with an array of universities
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 217

- Evidence: test-results/evidence/PAC-05/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRUX-GUGU — A wrong platform password is accepted

- Date: 2026-11-30T09:59:47.145Z
- Role: platform-admin
- Area: authentication
- Severity: S1
- Test case: PAC-02
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401 and no session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 223

- Evidence: test-results/evidence/PAC-02/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRVC-D1CX — An unknown platform account is disclosed or accepted

- Date: 2026-11-30T09:59:47.160Z
- Role: platform-admin
- Area: authentication
- Severity: S2
- Test case: PAC-03
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401 without revealing account existence
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 226

- Evidence: test-results/evidence/PAC-03/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRVV-A57N — Empty credentials reach the authentication layer

- Date: 2026-11-30T09:59:47.179Z
- Role: platform-admin
- Area: authentication
- Severity: S2
- Test case: PAC-04
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 400/401 without creating a session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 183

- Evidence: test-results/evidence/PAC-04/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JRY4-AFDE — A university can be provisioned without a session

- Date: 2026-11-30T09:59:47.260Z
- Role: platform-admin
- Area: authorization
- Severity: S1
- Test case: PAC-16
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401/403 and no tenant created
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/enterprise/tenants
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: */*
    - accept-encoding: gzip,deflate,br
    - content-type: application/json
    - content-length: 94

- Evidence: test-results/evidence/PAC-16/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JS2N-4QT0 — A tenant session can read another tenant from the control plane

- Date: 2026-11-30T09:59:47.423Z
- Role: platform-admin
- Area: authorization
- Severity: S1
- Test case: PAC-17
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: the response is scoped to the caller's own tenant only
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 208

- Evidence: test-results/evidence/PAC-17/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JS49-P1NM — Malformed JSON returns a server error

- Date: 2026-11-30T09:59:47.481Z
- Role: platform-admin
- Area: resilience
- Severity: S3
- Test case: PAC-29
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 400, not 500, and the service stays healthy
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://platform.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://platform.35-200-205-253.sslip.io
    - Referer: https://platform.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 217

- Evidence: test-results/evidence/PAC-29/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JTLB-E2F7 — A wrong password is not refused

- Date: 2026-11-30T09:59:49.391Z
- Role: admin
- Area: Authentication
- Severity: S1
- Test case: ADM-008
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401/422 refusal and no authenticated surface
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 214

- Evidence: test-results/evidence/ADM-008/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JYKY-ID6M — Admin cannot sign in with the permanent password

- Date: 2026-11-30T09:59:55.858Z
- Role: admin
- Area: authentication
- Severity: S1
- Test case: ADM-01
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 with an administrator session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 208

- Evidence: test-results/evidence/ADM-01/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JYLC-JDS3 — A wrong password is not rejected

- Date: 2026-11-30T09:59:55.872Z
- Role: admin
- Area: authentication
- Severity: S1
- Test case: ADM-03
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401 and no session
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 214

- Evidence: test-results/evidence/ADM-03/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JYLN-RTQX — An unknown account does not get the same refusal

- Date: 2026-11-30T09:59:55.883Z
- Role: admin
- Area: authentication
- Severity: S2
- Test case: ADM-04
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401 without disclosing account existence
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 209

- Evidence: test-results/evidence/ADM-04/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33JYN8-DKID — The configuration catalog is readable without a session

- Date: 2026-11-30T09:59:55.940Z
- Role: admin
- Area: authorization
- Severity: S1
- Test case: ADM-06
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401/403 for an anonymous request
- Actual: apiRequestContext.get: connect EACCES 35.200.205.253:443
Call log:
  - → GET https://automation-testing-224.35-200-205-253.sslip.io/api/v1/configuration/catalog
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: */*
    - accept-encoding: gzip,deflate,br

- Evidence: test-results/evidence/ADM-06/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33K4RL-V91R — User Manager signs in and reaches the User management workspace

- Date: 2026-11-30T10:00:03.873Z
- Role: user-manager
- Area: workspace
- Severity: S1
- Test case: USM-001
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: the authenticated shell renders without a first-login prompt
- Actual: page.goto: net::ERR_NETWORK_ACCESS_DENIED at https://automation-testing-224.35-200-205-253.sslip.io/
Call log:
  - navigating to "https://automation-testing-224.35-200-205-253.sslip.io/", waiting until "load"

- Evidence: test-results/evidence/USM-001/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KCIG-9C32 — Sidebar exposes User management only and no foreign role module

- Date: 2026-11-30T10:00:13.912Z
- Role: user-manager
- Area: access and workspace
- Severity: S1
- Test case: USM-002
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: User management appears without foreign role modules
- Actual: expect(locator).toBeVisible() failed

Locator: getByRole('navigation', { name: 'Primary navigation' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('navigation', { name: 'Primary navigation' }) with timeout 10000ms
  - waiting for getByRole('navigation', { name: 'Primary navigation' })

- Evidence: test-results/evidence/USM-002/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KD62-7772 — Identity endpoint reports the User Manager role

- Date: 2026-11-30T10:00:14.762Z
- Role: user-manager
- Area: identity
- Severity: S2
- Test case: USM-003
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: role = user_manager
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-003/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KD6G-9RN9 — User Manager cannot read the exam configuration catalog

- Date: 2026-11-30T10:00:14.776Z
- Role: user-manager
- Area: authorization
- Severity: S1
- Test case: USM-083
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401 or 403
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-083/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KD7D-LW22 — Sign out revokes access to the user management API

- Date: 2026-11-30T10:00:14.809Z
- Role: user-manager
- Area: access and workspace
- Severity: S1
- Test case: USM-004
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: logout succeeds and the old session cannot read the security catalog
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-004/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KD8C-JO1C — Security catalog is readable by the User Manager with members, centres and role rules

- Date: 2026-11-30T10:00:14.844Z
- Role: user-manager
- Area: access and workspace
- Severity: S1
- Test case: USM-010
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 200 response matches the security catalog schema and identifies user_manager
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-010/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KD9C-DX11 — User Manager cannot read the scanning and receiving catalogs

- Date: 2026-11-30T10:00:14.880Z
- Role: user-manager
- Area: authorization and RBAC
- Severity: S2
- Test case: USM-084
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: both catalog requests return 401 or 403
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-084/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KDB3-GH0T — Catalog reports no policy-management capability for the User Manager

- Date: 2026-11-30T10:00:14.943Z
- Role: user-manager
- Area: authorization and RBAC
- Severity: S2
- Test case: USM-088
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: manage_users is true and manage_security_policy is false
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 199

- Evidence: test-results/evidence/USM-088/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KHYF-B6EY — The Chairman identity or subject scope is wrong

- Date: 2026-11-30T10:00:20.967Z
- Role: chairman
- Area: identity
- Severity: S2
- Test case: CHM-04/05
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: role chairman and a scoped subject list
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 206

- Evidence: test-results/evidence/CHM-04-05/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KHZW-JKDD — The Chairman catalog is readable without a session

- Date: 2026-11-30T10:00:21.020Z
- Role: chairman
- Area: authorization
- Severity: S1
- Test case: CHM-07
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401/403
- Actual: apiRequestContext.get: connect EACCES 35.200.205.253:443
Call log:
  - → GET https://automation-testing-224.35-200-205-253.sslip.io/api/v1/chairman/catalog
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: */*
    - accept-encoding: gzip,deflate,br

- Evidence: test-results/evidence/CHM-07/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KI08-YQ9S — The Chairman can read admin-only governance data

- Date: 2026-11-30T10:00:21.032Z
- Role: chairman
- Area: authorization
- Severity: S1
- Test case: CHM-08
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: refused
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 206

- Evidence: test-results/evidence/CHM-08/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KL3X-IKK6 — The Chief grade is not reported

- Date: 2026-11-30T10:00:25.053Z
- Role: chief
- Area: identity
- Severity: S2
- Test case: CHF-04
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: evaluator_grade = chief
- Actual: apiRequestContext.post: connect EACCES 35.200.205.253:443
Call log:
  - → POST https://automation-testing-224.35-200-205-253.sslip.io/api/v1/auth/login
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: application/json
    - accept-encoding: gzip,deflate,br
    - Origin: https://automation-testing-224.35-200-205-253.sslip.io
    - Referer: https://automation-testing-224.35-200-205-253.sslip.io/
    - content-type: application/json
    - content-length: 203

- Evidence: test-results/evidence/CHF-04/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33KL59-EDPA — The chief summary is readable without a session

- Date: 2026-11-30T10:00:25.101Z
- Role: chief
- Area: authorization
- Severity: S1
- Test case: CHF-05
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 401
- Actual: apiRequestContext.get: connect EACCES 35.200.205.253:443
Call log:
  - → GET https://automation-testing-224.35-200-205-253.sslip.io/api/v1/chief/summary
    - user-agent: Playwright/1.64.1 (x64; windows 10.0) node/24.21
    - accept: */*
    - accept-encoding: gzip,deflate,br

- Evidence: test-results/evidence/CHF-05/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX33ZMSS-JLAH — Tenant list contains duplicate ids or codes

- Date: 2026-11-30T10:12:07.084Z
- Role: platform-admin
- Area: University list
- Severity: S2
- Test case: PAC-025
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: every tenant has a unique id and code
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: 317
Received: 316
- Evidence: test-results/evidence/PAC-025/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX34FD2J-7AF7 — Evaluator registration, nomination or team listing fails

- Date: 2026-11-30T10:24:20.971Z
- Role: chief
- Area: evaluator master
- Severity: S1
- Test case: CHF-20/21/22/23
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: registered -> nominated -> listed in the team
- Actual: The Chief's accepted subject does not match the workflow's subject.
- Evidence: test-results/evidence/CHF-20-21-22-23/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX34FTAI-8KHA — A page upload intent is missing

- Date: 2026-11-30T10:24:41.994Z
- Role: scanner-operator
- Area: Script Registration
- Severity: S2
- Test case: SCN-049
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: one distinct intent for every configured page
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1
- Evidence: test-results/evidence/SCN-049/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX34NGO6-JOWB — A duplicate regulation code is accepted

- Date: 2026-11-30T10:30:38.886Z
- Role: admin
- Area: Academic configuration
- Severity: S3
- Test case: ADM-026
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 4xx and no second regulation row
- Actual: expect(received).toContain(expected) // indexOf

Expected value: 502
Received array: [400, 409, 422]
- Evidence: test-results/evidence/ADM-026/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX36BFEN-U4D4 — Created configuration records are missing from the catalog

- Date: 2026-11-30T11:17:16.607Z
- Role: admin
- Area: configuration
- Severity: S1
- Test case: ADM-19
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: every created id appears in the catalog
- Actual: expect(received).toContain(expected) // indexOf

Matcher error: received value must not be null nor undefined

Received has value: undefined
- Evidence: test-results/evidence/ADM-19/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX3C2VV6-EMO6 — Email local-part boundary accepts 64 characters and rejects 65

- Date: 2026-11-30T13:58:35.730Z
- Role: user-manager
- Area: input validation
- Severity: S2
- Test case: USM-056
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 64-character local part is stored; 65-character local part is rejected
- Actual: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 400
Received:    200
- Evidence: test-results/evidence/USM-056/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Confirmed

### DVS-MX3C2W5W-2GCO — Full email boundary accepts 254 characters and rejects 255

- Date: 2026-11-30T13:58:36.116Z
- Role: user-manager
- Area: input validation
- Severity: S2
- Test case: USM-057
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: 254-character email is stored; 255-character email is rejected
- Actual: expect(received).toBeLessThan(expected)

Expected: < 300
Received:   500
- Evidence: test-results/evidence/USM-057/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Confirmed



### DVS-MX3DKB8V-NCOE — University list cannot be narrowed at scale

- Date: 2026-11-30T14:40:08.431Z
- Role: platform-admin
- Area: University list
- Severity: S3
- Test case: PAC-030
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: a search control can filter the university list by visible name or code
- Actual: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Universities', exact: true }).or(getByRole('link', { name: 'Universities', exact: true })).first()

- Evidence: test-results/evidence/PAC-030/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX3DKFLV-JMUP — A provisioned university appears exactly once in the tenant list

- Date: 2026-11-30T14:40:14.083Z
- Role: platform-admin
- Area: university list
- Severity: S2
- Test case: PAC-026
- Environment: https://automation-testing-224.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: each university id appears exactly once in the returned list
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: 317
Received: 316
- Evidence: test-results/evidence/PAC-026/defect.txt
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MX62OWJ9-7O8H — No operational centre creates an exam invigilator without a centre

- Date: 2026-12-02T11:59:05.397Z
- Role: user-manager
- Area: user provisioning
- Severity: S2
- Test case: USM-065
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: member is created with operational_centre_id null
- Actual: create centre-free exam invigilator: expected 200, got 422 - {"detail": "Select an active centre for this operational role"}
- Evidence: test-results/evidence/USM-065/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Confirmed

### DVS-MX63HUSJ-8S08 — Scanner operator module access offers digitization only

- Date: 2026-12-02T12:21:36.163Z
- Role: user-manager
- Area: role and module defaults
- Severity: S2
- Test case: USM-039
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: Digitization is selected and Evaluation, Configuration and Security are absent
- Actual: expect(locator).toBeChecked() failed

Locator: getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })
Expected: checked
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeChecked" getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })

- Evidence: test-results/evidence/USM-039/defect.txt
- AI triage: [timing, low confidence, local-rules] The operation did not complete before its timeout. Next step: Check the captured page state to see whether the expected action completed late or never started.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Confirmed

### DVS-MX63NA80-PH5B — Role selector offers Exam invigilator as an optional role

- Date: 2026-12-02T12:25:49.440Z
- Role: user-manager
- Area: role and module defaults
- Severity: S3
- Test case: USM-041
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: Exam invigilator appears in the role options
- Actual: expect(received).toMatch(expected)

Expected pattern: /Exam invigilator/i
Received string:  "- dialog:
  - heading \"Add university user\" [level=2]
  - paragraph: Create sign-in credentials and select the modules this person can access.
  - button \"Close\"
  - text: First name
  - textbox \"First name\"
  - text: Last name
  - textbox \"Last name\"
  - text: Institutional email
  - textbox \"Institutional email\"
  - text: Role
  - button \"Scanner operator\" [expanded]
  - listbox \"Role\":
    - option \"Scanner operator\"
    - option \"Auditor\"
  - text: Operational centre
  - button \"No operational centre\"
  - group \"Module access\":
    - text: Module access
    - checkbox \"Evaluation\" [checked] [disabled]
    - text: Evaluation
  - button \"Cancel\"
  - button \"Create user\" [disabled]"
- Evidence: test-results/evidence/USM-041/defect.txt
- AI triage: [test-defect, low confidence, local-rules] The locator evidence suggests the test may target a missing or ambiguous element. Next step: Compare the locator with the captured DOM and confirm the intended control.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Confirmed




### DVS-MX8OQRPS-TTTP — Unknown-account and wrong-password alerts reveal no account state

- Date: 2026-12-04T07:51:56.368Z
- Role: admin
- Area: authentication
- Severity: S2
- Test case: ADM-009
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: both failures use the generic sign-in alert and remain on the login route
- Actual: expect(received).toContain(expected) // indexOf

Expected substring: "Unable to sign in. Check your email and password, or contact your administrator."
Received string:    "A
Automation testing -225·
Dedicated, isolated university evaluation workspace·
🔒 Secure Institutional Workspace · Audited Environment
Welcome back·
Sign in to the evaluation control room.·
Email address
Password
Enter a valid lowercase email address
Sign in
Use a passkey"
- Evidence: test-results/evidence/ADM-009/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX8OQWLH-OT81 — The paper cannot be configured, uploaded and submitted

- Date: 2026-12-04T07:52:02.693Z
- Role: admin
- Area: papers
- Severity: S1
- Test case: ADM-32/33/34/35/36/044/045/047
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: sections ready, both PDFs uploaded, paper submitted
- Actual: paper content: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: test-results/evidence/ADM-32-33-34-35-36-044-045-047/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MX8OQWP1-UEXV — The marking scheme cannot be created and frozen

- Date: 2026-12-04T07:52:02.821Z
- Role: admin
- Area: marking schemes
- Severity: S1
- Test case: ADM-37/38/056
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: (see suite output)
- Expected: scheme created and persisted as frozen
- Actual: create scheme: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: test-results/evidence/ADM-37-38-056/defect.txt
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXAIANN0-6Y7C — [DEMO] Sign-in button label differs from the documented wording

- Date: 2026-12-05T14:26:59.244Z
- Role: Demo
- Area: Sign-in page
- Severity: S3
- Test case: DEMO-001
- Environment: https://automation-testing-225.35-200-205-253.sslip.io
- Reproduce: tests/web/smoke/login-smoke.spec.ts > [DEMO] recorded defect shows the screen recording
- Expected: The primary button is labelled "Log in"
- Actual: expect(locator).toHaveText(expected) failed

Locator:  getByRole('button', { name: 'Sign in' })
Expected: "Log in"
Received: "Sign in"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" getByRole('button', { name: 'Sign in' }) with timeout 10000ms
  - waiting for getByRole('button', { name: 'Sign in' })
    23 × locator resolved to <button class="primary-button login-submit">…</button>
       - unexpected value "Sign in"

- Evidence: test-results/evidence/DEMO-001/defect.txt, test-results/evidence/DEMO-001/screenshot.png, test-results/evidence/DEMO-001/page.html, test-results/evidence/DEMO-001/trace.zip
- AI triage: [timing, low confidence, local-rules] The operation did not complete before its timeout. Next step: Check the captured page state to see whether the expected action completed late or never started.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPLO3PD-D0RU — Role and module defaults are visible before Create user

- Date: 2026-12-16T03:57:58.081Z
- Role: user-manager
- Area: user provisioning
- Severity: S2
- Test case: USM-118
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: the default role and its module selection are visible before submission
- Actual: expect(locator).toBeChecked() failed

Locator: getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })
Expected: checked
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeChecked" getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('group', { name: 'Module access' }).getByRole('checkbox', { name: 'Digitization', exact: true })

- Evidence: test-results/evidence/USM-118/defect.txt, test-results/evidence/USM-118/screenshot.png, test-results/evidence/USM-118/page.html, test-results/evidence/USM-118/video.webm, test-results/evidence/USM-118/trace.zip
- AI triage status: DVS_AI_TRIAGE is false
- Status: Open

### DVS-MXPMTWEX-A1WA — Duplicate email with case or whitespace creates a second chief

- Date: 2026-12-16T04:30:28.185Z
- Role: chairman
- Area: Chief master
- Severity: S2
- Test case: CHM-059
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: Either refused as duplicate or normalised, with only one profile
- Actual: expect(received).toHaveLength(expected)

Expected length: 1
Received length: 2
Received array:  [{"availability": [], "available_from": null, "available_to": null, "chief_id": null, "chief_name": null, "custom_fields": {}, "daily_capacity": 20, "department": "CSE", "designation": "", "display_name": "Pending Chief mxpmtm2b", "email": "pending.dup.mxpmtm2b@example.com", "employee_id": "", "employment_details": {}, "employment_type": "permanent", "evaluator_code": "EV-39887E5C", "expertise": [{"id": "84566851-e0ac-4859-8801-67f6b615bf12", "level": 3, "subject_code": "DVSOQ0SXMS1", "subject_id": "799040d2-0726-4e82-9b69-fa0ea74e9016", "subject_name": "Scale Subject 1 OQ0SXM", "verified": false, "years_experience": 10}], "face_enrolled": false, "face_enrolled_at": null, "face_model_version": "", "face_status": "not_enrolled", "grade": "chief", "id": "934caa28-ef84-46a9-8d03-600d842d4019", "institution_name": "DVS Automation Institute", "is_system_ai": false, "last_identity_verified_at": null, "login_enabled": false, "mobile": "", "qualification": "", "status": "active", "team_count": 0, "user_id": null, "version": 1, "years_experience": 10}, {"availability": [], "available_from": null, "available_to": null, "chief_id": null, "chief_name": null, "custom_fields": {}, "daily_capacity": 20, "department": "CSE", "designation": "", "display_name": "Pending Chief mxpmtm2b", "email": "pending.dup.mxpmtm2b@example.com", "employee_id": "", "employment_details": {}, "employment_type": "permanent", "evaluator_code": "EV-D84DC3C1", "expertise": [{"id": "b1a070ce-956a-4fd3-91f7-a4b334f0b50e", "level": 3, "subject_code": "DVSOQ0SXMS1", "subject_id": "799040d2-0726-4e82-9b69-fa0ea74e9016", "subject_name": "Scale Subject 1 OQ0SXM", "verified": false, "years_experience": 10}], "face_enrolled": false, "face_enrolled_at": null, "face_model_version": "", "face_status": "not_enrolled", "grade": "chief", "id": "bdd1a201-7fe8-4139-9cef-f3c7f024c188", "institution_name": "DVS Automation Institute", "is_system_ai": false, "last_identity_verified_at": null, "login_enabled": false, "mobile": "", "qualification": "", "status": "active", "team_count": 0, "user_id": null, "version": 1, "years_experience": 10}]
- Evidence: test-results/evidence/CHM-059/defect.txt, test-results/evidence/CHM-059/response.html, test-results/evidence/CHM-059/screenshot.png, test-results/evidence/CHM-059/video.webm
- AI triage: [data, medium confidence, local-rules] The error text points to missing, duplicate or invalid test data. Next step: Verify the case data and target record before rerunning.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPMTZZN-SDZY — Can_nominate does not flip to false after a nomination

- Date: 2026-12-16T04:30:32.819Z
- Role: chairman
- Area: Nomination integrity
- Severity: S2
- Test case: CHM-106
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: The row keeps nomination_id and reports can_nominate false
- Actual: expect(received).toBe(expected) // Object.is equality

Expected: "false"
Received: "true"
- Evidence: test-results/evidence/CHM-106/defect.txt, test-results/evidence/CHM-106/response.html, test-results/evidence/CHM-106/screenshot.png, test-results/evidence/CHM-106/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPMV0J5-TPAE — Tenant details cannot be updated

- Date: 2026-12-16T04:31:20.177Z
- Role: platform-admin
- Area: Tenant lifecycle
- Severity: S2
- Test case: PAC-089
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 2xx and the list shows the new value exactly once
- Actual: expect(received).toBeLessThan(expected)

Expected: < 300
Received:   422
- Evidence: test-results/evidence/PAC-089/defect.txt, test-results/evidence/PAC-089/response.html, test-results/evidence/PAC-089/screenshot.png, test-results/evidence/PAC-089/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXPPM7ZS-LGI3 — An evaluator can create Chairman nominations

- Date: 2026-12-16T05:48:28.792Z
- Role: chairman
- Area: Nomination integrity
- Severity: S1
- Test case: CHM-102
- Environment: https://automation-testing-245.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 401 or 403; no nomination is created
- Actual: expect(received).toContain(expected) // indexOf

Expected value: 428
Received array: [401, 403, 404, 422]
- Evidence: test-results/evidence/CHM-102/defect.txt, test-results/evidence/CHM-102/response.html, test-results/evidence/CHM-102/screenshot.png, test-results/evidence/CHM-102/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXR6M7HB-PD01 — Chairman cannot see moderation reports addressed to it

- Date: 2026-12-17T06:32:07.775Z
- Role: chairman
- Area: Report forwarding
- Severity: S1
- Test case: CHM-109
- Environment: https://automation-testing-246.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: A moderation report with destination chairman for the run group is listed
- Actual: chairman moderation report

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/CHM-109/defect.txt, test-results/evidence/CHM-109/response.html, test-results/evidence/CHM-109/screenshot.png, test-results/evidence/CHM-109/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXR6M9JJ-LMG6 — Moderation report cannot be forwarded to Admin

- Date: 2026-12-17T06:32:10.447Z
- Role: chairman
- Area: Report forwarding
- Severity: S1
- Test case: CHM-110
- Environment: https://automation-testing-246.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: 200; the report records forwarded_at and reaches the Admin destination
- Actual: No moderation report is available to forward.
- Evidence: test-results/evidence/CHM-110/defect.txt, test-results/evidence/CHM-110/response.html, test-results/evidence/CHM-110/screenshot.png, test-results/evidence/CHM-110/video.webm
- AI triage: [unknown, low confidence, local-rules] The captured text does not point clearly to one failure class. Next step: Review the screenshot, DOM snapshot and test output together.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open

### DVS-MXR6MBPD-D1YL — Admin does not receive the forwarded report

- Date: 2026-12-17T06:32:13.249Z
- Role: chairman
- Area: Report forwarding
- Severity: S1
- Test case: CHM-111
- Environment: https://automation-testing-246.35-200-214-115.sslip.io
- Reproduce: (see suite output)
- Expected: The report is listed for Admin with destination admin or forwarded_at set
- Actual: report delivered to admin

expect(received).toBeTruthy()

Received: undefined
- Evidence: test-results/evidence/CHM-111/defect.txt, test-results/evidence/CHM-111/response.html, test-results/evidence/CHM-111/screenshot.png, test-results/evidence/CHM-111/video.webm
- AI triage: [product-defect, low confidence, local-rules] An assertion mismatch was captured; the observed behavior may differ from the documented expectation. Next step: Verify the expected and actual values against the screenshot and case steps.
- AI triage status: DVS_AI_API_KEY is not set; local evidence rules used
- Status: Open
