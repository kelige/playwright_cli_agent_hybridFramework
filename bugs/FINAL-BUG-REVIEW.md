# Fresh bug review — 2026-12-16

Source: `docs/BUG_DVS.md` (70 records), test specs under `tests/`, evidence under `Bugs_evidence/`.

Live rerun was not possible: `https://automation-testing-225.35-200-205-253.sslip.io` timed out from this machine. This review uses saved evidence and the test code that produced each record.

## Summary

| Verdict | Count |
| --- | ---: |
| Real bugs (strongest: 2 have visual proof) | 9 |
| Low-confidence / rule-dependent | 2 |
| Needs one rerun | 7 groups |
| Environment failures (blocked network) | 28 |
| Test problems / false expectations | 5 logged + cascades |

Duplicate records were merged:
- Paper 500: `DVS-MX8OQWLH-OT81` and old `DVS-MWN6C9LK-P7KE` are the same bug.
- Marking scheme 500: `DVS-MX8OQWP1-UEXV` and old `DVS-MWN6C9PQ-6QEJ` are the same bug.

## Real bugs

### 1. Paper content request returns HTTP 500
- Case: ADM-32/33/34/35/36/044/045/047
- Defect: DVS-MX8OQWLH-OT81 (duplicate: DVS-MWN6C9LK-P7KE)
- Severity: S1
- What happened: The test creates a paper successfully. The next GET for the paper's question content returns HTTP 500 with `The server could not process this request`.
- Why this is a bug: A valid GET should return 200. HTTP 500 means the server hit an unhandled error. It blocks uploading PDFs and submitting the paper.
- Evidence: `../Bugs_evidence/CONFIRMED/ADM-32-33-34-35-36-044-045-047/` (screenshot.png, video.webm, response.html, defect.txt)

### 2. Marking scheme creation returns HTTP 500
- Case: ADM-37/38/056
- Defect: DVS-MX8OQWP1-UEXV (duplicate: DVS-MWN6C9PQ-6QEJ)
- Severity: S1
- What happened: POST to create a marking scheme with a valid paper id, title and guidelines returns HTTP 500.
- Why this is a bug: A valid write should return 200. HTTP 500 means the server crashed while creating the scheme. The scheme can never be frozen.
- Evidence: `../Bugs_evidence/CONFIRMED/ADM-37-38-056/` (screenshot.png, video.webm, response.html, defect.txt)

### 3. Chief registration accepts invalid profiles
- Case: CHM-13/14/15/17
- Defect: DVS-MWYLYBO2-ZAEA
- Severity: S2
- What happened: Four bad payloads were sent: duplicate email, empty display name, empty institution, empty subject list. Three returned HTTP 200.
- Why this is a bug: Bad data must be refused with 4xx. Accepting it creates invalid chief profiles and breaks data integrity.
- Evidence: recorded statuses in `docs/BUG_DVS.md`; no screenshot.

### 4. Semester 0 and 9 are accepted
- Case: ADM-030
- Defect: DVS-MWYLXR0R-UVH0
- Severity: S2
- What happened: The UI offers Sem 1 to Sem 8. The API accepted both semester 0 and semester 9 (received array `[0, 9]`).
- Why this is a bug: The server is missing a bounds check. Invalid semester values should be rejected with 4xx.
- Evidence: recorded response values in `docs/BUG_DVS.md`; no screenshot.

### 5. Add-user dialog shows the wrong default module for Scanner operator
- Case: USM-039
- Defect: DVS-MX63HUSJ-8S08
- Severity: S2
- What happened: With Scanner operator selected, the Module access group showed `Evaluation` checked and disabled. There was no `Digitization` checkbox. The role rule for scanner_operator is digitization only.
- Why this is a bug: The UI shows the wrong default module, disagreeing with the backend role rule. A User Manager can be misled about what the created user can access.
- Evidence: DOM snapshot recorded in `docs/BUG_DVS.md` (USM-041 and USM-039 entries); no screenshot.

### 6. Role selector omits Exam invigilator
- Case: USM-041
- Defect: DVS-MX63NA80-PH5B
- Severity: S3
- What happened: The role list showed only `Scanner operator` and `Auditor`. The documented optional role `Exam invigilator` was absent.
- Why this is a bug: The backend knows the exam_invigilator role (USM-065 reached role validation and returned 422 about the centre). The UI cannot create that role. A documented role option is missing.
- Evidence: DOM snapshot recorded in `docs/BUG_DVS.md`; no screenshot.

### 7. 255-character email causes HTTP 500
- Case: USM-057
- Defect: DVS-MX3C2W5W-2GCO
- Severity: S2
- What happened: A 254-character email was accepted. A 255-character email should be rejected with 4xx, but returned HTTP 500.
- Why this is a bug: Overlong input must be refused cleanly. HTTP 500 means the server crashed on bad input.
- Evidence: assertion text in `docs/BUG_DVS.md`; no screenshot.

### 8. 65-character email local part is accepted (rule-dependent)
- Case: USM-056
- Defect: DVS-MX3C2VV6-EMO6
- Severity: S2 (source CSV says S3)
- What happened: The test expected a 65-character local part to be rejected with 4xx. The server returned HTTP 200.
- Why this may be a bug: RFC 5321 caps the local part at 64 characters. The testcase CSV notes the server limit was assumed, not confirmed. Confirm the product rule before filing.
- Evidence: assertion text in `docs/BUG_DVS.md`; no screenshot.

### 9. Platform console title is identical to the tenant title (cosmetic)
- Case: PAC-023
- Defect: DVS-MX32KJ5W-DDMG
- Severity: S4
- What happened: The platform console `document.title` is `ADMIEZO | Evaluation Operations`, the same title used by the tenant workspace. The test expected a distinct control-plane title.
- Why this is a bug: A console page title should identify which environment the operator is in. This is cosmetic only.
- Evidence: assertion text in `docs/BUG_DVS.md`; no screenshot.

## Needs one rerun before calling real

- **PAC-025 / PAC-026** — Tenant list had 317 rows but 316 unique ids (looks like one duplicate id / duplicate row). Needs a clean-data rerun.
- **ADM-106** — Chairman appears to see subjects outside its programme (S1 authorization claim). No evidence on disk. Needs rerun.
- **ADM-009** — Unknown-account/wrong-password alert text does not match the expected generic copy. Could be copy bug or test timing. Needs rerun.
- **SCN-049** — Only one upload intent returned where two were expected. Rerun after the paper 500 bug is fixed.
- **ADM-019** — Configuration catalog check hit `undefined`. Likely an earlier setup cascade. Needs rerun.
- **PAC-022 / PAC-030** — Navigation and search checks failed; could be UI or locator issues. Needs rerun with URL/DOM capture.
- **USM-056** — needs the email-limit rule confirmed (see bug 8).

## Why other failures are not bugs

- **28 environment failures**: connection blocked before reaching the server (`connect EACCES`, `ERR_NETWORK_ACCESS_DENIED`, reset, timeout). The feature was never exercised. Includes “wrong password accepted”, “admin cannot sign in”, tenant isolation, etc. Re-run when the environment is reachable.
- **5 test problems**:
  - ADM-30/31 — HTTP 422 because the test sent a subject/session that did not match.
  - CHF-10/11/12/13 — HTTP 409 “already accepted” because the test reused old data.
  - CHF-40/41/42/43 — HTTP 404 because the earlier setup step did not create the batch.
  - SCN-30/31/32/33/34 — HTTP 409 because the test submitted before processing finished.
  - USM-065 — HTTP 422 “Select an active centre for this operational role”. The application enforced a rule; the test assumed a centre-free invigilator. Not a bug unless the product says otherwise.
- **Test-expectation bugs**:
  - ADM-026 expected HTTP 502 inside `[400, 409, 422]`; the API correctly refused the duplicate.
  - EVL-04/07 expected 428 while `[400, 403, 404]` are valid refusal statuses.
- **Cascades / blocked setups**: SCN-003/032/033/043 blocked by missing run identifiers or the paper 500 bug. Evaluator “a gate is covering EVALUATE” failures are flow/timing issues.
- **Stale expectations already corrected**: current spec comments for PAC-17 and USM-002 record that the live behavior was verified and the old expectation was wrong.
- **DEMO-001**: deliberately planted demo defect (`Sign in` vs `Log in`). Not a product bug.

Full per-record verdicts: `../docs/reports/defect-review.json` and `../docs/reports/defect-review.md`.
