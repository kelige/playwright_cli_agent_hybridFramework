# Defect review

Generated 2026-12-16T03:26:37.318Z from `docs/BUG_DVS.md`.

Every defect is checked against its own evidence before it is called a bug. A blocked network, a reused record that returned a conflict, or a locator the test guessed wrong is **not** an application bug, and filing it as one costs the team real time.

## Summary

A defect is only called an application bug when two things are true: the evidence shows the application behaved wrongly, **and** the evidence is still on disk. A convincing-sounding record with no capture is reported as unproven, not as a bug.

| Verdict | Count | Meaning |
| --- | ---: | --- |
| Application bug | 2 | Confirmed product defect, with evidence |
| Test problem | 5 | The test, its data or its expectation is wrong |
| Environment | 28 | Network or service never reached |
| Needs review | 35 | Unproven: evidence missing, or it cannot decide alone |

Total reviewed: **70**.

### Evidence status

| Evidence | Count | Meaning |
| --- | ---: | --- |
| Visual proof (screenshot / recording) | 2 | A file that can be seen, not just read |
| Text only | 0 | A log or text file exists, but nothing visual |
| Files missing | 51 | A file was cited but has since been deleted |
| Nothing cited | 17 | The record says `(none captured)` |

**A defect is only accepted as a bug when a screenshot or recording exists.** Text files and log lines are supporting material, not proof.

| ID | Severity | Role | Case | What is wrong |
| --- | --- | --- | --- | --- |
| DVS-MX8OQWLH-OT81 | S1 | admin | ADM-32/33/34/35/36/044/045/047 | The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. |
| DVS-MX8OQWP1-UEXV | S1 | admin | ADM-37/38/056 | The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. |

## Test problem (not a bug) (5)

| ID | Severity | Role | Case | Reason |
| --- | --- | --- | --- | --- |
| DVS-MWN6C9DS-02NO | S1 | admin | ADM-30/31 | The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product. |
| DVS-MWN6CVR0-IJ0R | S1 | chief | CHF-10/11/12/13 | The record was already in that state, because the test re-used data from a previous run instead of creating fresh data. The application correctly reported a conflict. Re-running on clean data would pass, so this is not a product bug. |
| DVS-MWN6D73D-T9FB | S1 | chief | CHF-40/41/42/43 | The item the test tried to use was not found. In this suite that almost always means the earlier step that creates it did not run, or a previous test in the chain failed first. Confirm the setup chain before treating this as a product defect. |
| DVS-MWN6D53F-KL52 | S1 | scanner-operator | SCN-30/31/32/33/34 | The application refused the action because the previous processing step had not finished yet. That is correct behaviour for a pipeline; the test moved on before the work was done. Add a wait for the real completion signal instead of a fixed delay. |
| DVS-MX62OWJ9-7O8H | S2 | user-manager | USM-065 | The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product. |

## Environment problem (not a bug) (28)

| ID | Severity | Role | Case | Reason |
| --- | --- | --- | --- | --- |
| DVS-MWN7FETQ-TAWQ | S3 | platform-admin | PAC-04 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JL1B-SHJ6 | S3 | platform-admin | PAC-055 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JLQ0-6OMI | S1 | platform-admin | PAC-086 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRTB-4FWA | S1 | platform-admin | PAC-01 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRTT-KX2B | S1 | platform-admin | PAC-05 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRUX-GUGU | S1 | platform-admin | PAC-02 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRVC-D1CX | S2 | platform-admin | PAC-03 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRVV-A57N | S2 | platform-admin | PAC-04 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JRY4-AFDE | S1 | platform-admin | PAC-16 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JS2N-4QT0 | S1 | platform-admin | PAC-17 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JS49-P1NM | S3 | platform-admin | PAC-29 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JTLB-E2F7 | S1 | admin | ADM-008 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JYKY-ID6M | S1 | admin | ADM-01 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JYLC-JDS3 | S1 | admin | ADM-03 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JYLN-RTQX | S2 | admin | ADM-04 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33JYN8-DKID | S1 | admin | ADM-06 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33K4RL-V91R | S1 | user-manager | USM-001 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KD62-7772 | S2 | user-manager | USM-003 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KD6G-9RN9 | S1 | user-manager | USM-083 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KD7D-LW22 | S1 | user-manager | USM-004 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KD8C-JO1C | S1 | user-manager | USM-010 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KD9C-DX11 | S2 | user-manager | USM-084 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KDB3-GH0T | S2 | user-manager | USM-088 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KHYF-B6EY | S2 | chairman | CHM-04/05 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KHZW-JKDD | S1 | chairman | CHM-07 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KI08-YQ9S | S1 | chairman | CHM-08 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KL3X-IKK6 | S2 | chief | CHF-04 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |
| DVS-MX33KL59-EDPA | S1 | chief | CHF-05 | The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable. |

## Unproven — needs review (35)

| ID | Severity | Role | Case | Reason |
| --- | --- | --- | --- | --- |
| DVS-MWN647X2-KME7 | S1 | platform-admin | PAC-17 | The title states the behaviour that was expected rather than the fault that was observed, so the record cannot be understood without the raw log. Rewrite it as what actually went wrong, then re-check it against the evidence. |
| DVS-MWN6C9LK-P7KE | S1 | admin | ADM-32/33/34/35/36 | This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. Re-run the case so a screenshot or recording is attached before this is filed. |
| DVS-MWN6C9PQ-6QEJ | S1 | admin | ADM-37/38 | This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. Re-run the case so a screenshot or recording is attached before this is filed. |
| DVS-MWN6D3X3-CH2U | S1 | chief | CHF-30/31/32/33/34 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MWN6CYCA-C1WY | S1 | user-manager | USM-02 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MWN6DCEO-U1R2 | S1 | evaluator | EVL-06 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MWN6DCMQ-EMO6 | S1 | evaluator | EVL-04/07 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MWN6I49M-10O5 | S1 | evaluator | EVL-20/21/22/23 | A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which. |
| DVS-MWN72J5Z-G846 | S1 | evaluator | EVL-30/31/32/33/34/35 | A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which. |
| DVS-MWN76INL-OAOH | S2 | evaluator | EVL-36/37/38 | A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which. |
| DVS-MWN76JOY-RGMT | S3 | evaluator | EVL-60 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MWN7XMIJ-CCVY | S1 | platform-admin | PAC-118 | The title states the behaviour that was expected rather than the fault that was observed, so the record cannot be understood without the raw log. Rewrite it as what actually went wrong, then re-check it against the evidence. |
| DVS-MWYLXR0R-UVH0 | S2 | admin | ADM-030 | This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The application accepted input that its own rules say should have been refused. This is missing or too-weak server-side validation, which is a real defect. Re-run the case so a screenshot or recording is attached before this is filed. |
| DVS-MWYLYBO2-ZAEA | S2 | chairman | CHM-13/14/15/17 | This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The application accepted input that its own rules say should have been refused. This is missing or too-weak server-side validation, which is a real defect. Re-run the case so a screenshot or recording is attached before this is filed. |
| DVS-MWYMCJO8-KITK | S1 | admin | ADM-106 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX32KJ5M-W176 | S3 | platform-admin | PAC-022 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX32KJ5W-DDMG | S4 | platform-admin | PAC-023 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX338ZA0-8GNO | S1 | scanner-operator | SCN-003 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX3393QG-AOWG | S1 | scanner-operator | SCN-032 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX3393QL-H7LP | S2 | scanner-operator | SCN-033 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX33959T-8LGB | S1 | scanner-operator | SCN-043 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX33KCIG-9C32 | S1 | user-manager | USM-002 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX33ZMSS-JLAH | S2 | platform-admin | PAC-025 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX34FD2J-7AF7 | S1 | chief | CHF-20/21/22/23 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX34FTAI-8KHA | S2 | scanner-operator | SCN-049 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX34NGO6-JOWB | S3 | admin | ADM-026 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX36BFEN-U4D4 | S1 | admin | ADM-19 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX3C2VV6-EMO6 | S2 | user-manager | USM-056 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX3C2W5W-2GCO | S2 | user-manager | USM-057 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX3DKB8V-NCOE | S3 | platform-admin | PAC-030 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX3DKFLV-JMUP | S2 | platform-admin | PAC-026 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX63HUSJ-8S08 | S2 | user-manager | USM-039 | The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing. |
| DVS-MX63NA80-PH5B | S3 | user-manager | USM-041 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MX8OQRPS-TTTP | S2 | admin | ADM-009 | The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding. |
| DVS-MXAIANN0-6Y7C | S3 | Demo | DEMO-001 | The captured result is only a value, so the record does not show what the screen displayed versus what the case required. The title claims a specific fault, and that claim needs the test case's expected result checked against a fresh screenshot. |

## Every defect in detail

### DVS-MWN647X2-KME7 — A tenant session can read the control plane

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The title states the behaviour that was expected rather than the fault that was observed, so the record cannot be understood without the raw log. Rewrite it as what actually went wrong, then re-check it against the evidence.

- Role: platform-admin · Case: PAC-17 · Severity: S1
- Expected: the tenant administrator is refused (401/403/404) on `GET /api/v1/enterprise/tenants`
- Observed: the tenant administrator received HTTP 200 from the control-plane tenants route
- Evidence: **Missing** — cited but not on disk: docs/reports/logs/platform-admin.log, reports/testcases/platform-admin/index.html
- Why this verdict: Title states expected behaviour, not the observed failure.

### DVS-MWN6C9DS-02NO — Paper creation or the pass-marks validation fails

**Verdict: Test problem (not a bug)** (confidence: high)


**In plain words:** The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product.

- Role: admin · Case: ADM-30/31 · Severity: S1
- Expected: draft paper created; pass above max rejected
- Observed: create paper: expected 200, got 422 - {"detail": "Selected subject does not belong to the exam session programme"}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: HTTP 422 unprocessable entity — incomplete or malformed test request.

### DVS-MWN6C9LK-P7KE — The paper cannot be configured, uploaded and submitted

**Verdict: Unproven — needs review** (confidence: high)
> Would be **Application bug** if evidence were captured.

**In plain words:** This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. Re-run the case so a screenshot or recording is attached before this is filed.

- Role: admin · Case: ADM-32/33/34/35/36 · Severity: S1
- Expected: sections ready, both PDFs uploaded, paper submitted
- Observed: paper content: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Server-side 5xx response. However: no evidence was captured, so it is unproven.

### DVS-MWN6C9PQ-6QEJ — The marking scheme cannot be created and frozen

**Verdict: Unproven — needs review** (confidence: high)
> Would be **Application bug** if evidence were captured.

**In plain words:** This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception. Re-run the case so a screenshot or recording is attached before this is filed.

- Role: admin · Case: ADM-37/38 · Severity: S1
- Expected: scheme created and persisted as frozen
- Observed: create scheme: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Server-side 5xx response. However: no evidence was captured, so it is unproven.

### DVS-MWN6CVR0-IJ0R — Nomination acceptance does not unlock the Chief scope

**Verdict: Test problem (not a bug)** (confidence: high)


**In plain words:** The record was already in that state, because the test re-used data from a previous run instead of creating fresh data. The application correctly reported a conflict. Re-running on clean data would pass, so this is not a product bug.

- Role: chief · Case: CHF-10/11/12/13 · Severity: S1
- Expected: pending, accepted once, scope unlocked, second accept refused
- Observed: accept nomination: expected 200, got 409 - {"detail": "This nomination has already been accepted"}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Conflict caused by reused test data, not by wrong behaviour.

### DVS-MWN6D3X3-CH2U — Allocation does not enforce attendance or does not assign the packet

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: chief · Case: CHF-30/31/32/33/34 · Severity: S1
- Expected: ready packet, attendance gate, single-evaluator assignment
- Observed: subject groups in the batch
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: No single failure signature matched.

### DVS-MWN6D73D-T9FB — The moderation and report chain cannot complete

**Verdict: Test problem (not a bug)** (confidence: medium)


**In plain words:** The item the test tried to use was not found. In this suite that almost always means the earlier step that creates it did not run, or a previous test in the chain failed first. Confirm the setup chain before treating this as a product defect.

- Role: chief · Case: CHF-40/41/42/43 · Severity: S1
- Expected: source -> operation -> approve -> moderation report submitted
- Observed: moderation selection: expected 200, got 404 - {"detail": "Batch not found"}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: 404 / not-found on a record the test expects to exist.

### DVS-MWN6CYCA-C1WY — The User Manager sidebar is wrong

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: user-manager · Case: USM-02 · Severity: S1
- Expected: User management present; no admin or evaluator modules
- Observed: expect(locator).toBeVisible() failed
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MWN6D53F-KL52 — Packet submission or its guards fail

**Verdict: Test problem (not a bug)** (confidence: high)


**In plain words:** The application refused the action because the previous processing step had not finished yet. That is correct behaviour for a pipeline; the test moved on before the work was done. Add a wait for the real completion signal instead of a fixed delay.

- Role: scanner-operator · Case: SCN-30/31/32/33/34 · Severity: S1
- Expected: complete packet submits once and becomes ready; incomplete/double submit refused
- Observed: submit packet: expected 200, got 409 - {"detail": "0/1 scripts stored. Processing, masking and secure storage must finish for every available script before submitting this packet."}
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Application enforced a processing-order precondition the test ignored.

### DVS-MWN6DCEO-U1R2 — The assignment catalog does not list this evaluator's work

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: evaluator · Case: EVL-06 · Severity: S1
- Expected: 200 with the evaluator's assignments only
- Observed: expect(received).toBe(expected) // Object.is equality
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MWN6DCMQ-EMO6 — An anonymous or foreign assignment request is accepted

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: evaluator · Case: EVL-04/07 · Severity: S1
- Expected: anonymous 401; a foreign assignment refused
- Observed: expect(received).toContain(expected) // indexOf
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MWN6I49M-10O5 — The secure evaluation check does not open the workspace

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which.

- Role: evaluator · Case: EVL-20/21/22/23 · Severity: S1
- Expected: acknowledgement required; begin enabled after checks; workspace opens
- Observed: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Pointer intercepted by an overlay.

### DVS-MWN72J5Z-G846 — Marks cannot be entered or the totals are wrong

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which.

- Role: evaluator · Case: EVL-30/31/32/33/34/35 · Severity: S1
- Expected: anonymous pages, references, marks saved, totals equal the captured sum
- Observed: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Pointer intercepted by an overlay.

### DVS-MWN76INL-OAOH — Out-of-range marks are stored

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** A dialog or overlay was still covering the control when the test clicked it. This is either a UI defect (the overlay never closed) or a test that moved on before the previous step finished. The recording shows which.

- Role: evaluator · Case: EVL-36/37/38 · Severity: S2
- Expected: negative, above-maximum and malformed marks are blocked
- Observed: Could not open the assigned script: a gate is covering EVALUATE.
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Pointer intercepted by an overlay.

### DVS-MWN76JOY-RGMT — The evaluator catalog is slow

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: evaluator · Case: EVL-60 · Severity: S3
- Expected: responds inside the configured timeout
- Observed: expect(received).toBe(expected) // Object.is equality
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MWN7FETQ-TAWQ — Empty-credential login request is reset by the server

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-04 · Severity: S3
- Expected: 400/401/422 without creating a session
- Observed: the connection was reset (ECONNRESET) before a response was returned
- Evidence: **Missing** — cited but not on disk: docs/reports/logs/platform-admin.log, reports/testcases/platform-admin/index.html
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MWN7XMIJ-CCVY — Institution estate list is readable from a tenant session

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The title states the behaviour that was expected rather than the fault that was observed, so the record cannot be understood without the raw log. Rewrite it as what actually went wrong, then re-check it against the evidence.

- Role: platform-admin · Case: PAC-118 · Severity: S1
- Expected: the tenant administrator is refused (401/403/404) on `GET /api/v1/enterprise/institutions`
- Observed: the tenant administrator received HTTP 200 from the institution estate list
- Evidence: **Missing** — cited but not on disk: tests/api/testcases/platform-admin.spec.ts`
- Why this verdict: Title states expected behaviour, not the observed failure.

### DVS-MWYLXR0R-UVH0 — A semester outside Sem 1 to Sem 8 is accepted

**Verdict: Unproven — needs review** (confidence: medium)
> Would be **Application bug** if evidence were captured.

**In plain words:** This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The application accepted input that its own rules say should have been refused. This is missing or too-weak server-side validation, which is a real defect. Re-run the case so a screenshot or recording is attached before this is filed.

- Role: admin · Case: ADM-030 · Severity: S2
- Expected: semester 0 and semester 9 are both refused
- Observed: semesters accepted outside 1..8
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: 2xx accepted where the documented rule requires a 4xx rejection. However: no evidence was captured, so it is unproven.

### DVS-MWYLYBO2-ZAEA — Chief registration accepts invalid profiles

**Verdict: Unproven — needs review** (confidence: medium)
> Would be **Application bug** if evidence were captured.

**In plain words:** This looks like a real defect, but no evidence was captured, so it cannot be confirmed. The application accepted input that its own rules say should have been refused. This is missing or too-weak server-side validation, which is a real defect. Re-run the case so a screenshot or recording is attached before this is filed.

- Role: chairman · Case: CHM-13/14/15/17 · Severity: S2
- Expected: duplicate email, empty name, empty institution and empty subjects all refused
- Observed: invalid chief profiles accepted
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: 2xx accepted where the documented rule requires a 4xx rejection. However: no evidence was captured, so it is unproven.

### DVS-MWYMCJO8-KITK — A Chairman sees subjects from another programme

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: admin · Case: ADM-106 · Severity: S1
- Expected: each Chairman's catalog holds only its own programme's subject
- Observed: Chairmen with cross-programme visibility
- Evidence: **None captured** — this record cannot be confirmed without a re-run
- Why this verdict: No single failure signature matched.

### DVS-MX32KJ5M-W176 — Back and forward navigation breaks the platform console

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: platform-admin · Case: PAC-022 · Severity: S3
- Expected: the console returns to University management after Back and Forward
- Observed: expect(locator).toBeVisible() failed
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-022/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX32KJ5W-DDMG — Platform console title does not identify the control plane

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: platform-admin · Case: PAC-023 · Severity: S4
- Expected: a non-empty product title distinct from the tenant workspace title
- Observed: expect(received).not.toBe(expected) // Object.is equality
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-023/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX338ZA0-8GNO — Scanner operating centre does not match its assignment

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: scanner-operator · Case: SCN-003 · Severity: S1
- Expected: catalog centre id matches the provisioned centre
- Observed: provisioned centre id
- Evidence: **Missing** — cited but not on disk: test-results/evidence/SCN-003/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX3393QG-AOWG — Submitted paper is missing or its settings differ

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: scanner-operator · Case: SCN-032 · Severity: S1
- Expected: run paper lists configured code, title, packet size and page count
- Observed: workflow paper
- Evidence: **Missing** — cited but not on disk: test-results/evidence/SCN-032/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX3393QL-H7LP — Subject-script list omits the workflow packet

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: scanner-operator · Case: SCN-033 · Severity: S2
- Expected: paper groups include workflow group and script
- Observed: workflow paper id
- Evidence: **Missing** — cited but not on disk: test-results/evidence/SCN-033/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX33959T-8LGB — The workflow paper is not selectable for script creation

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: scanner-operator · Case: SCN-043 · Severity: S1
- Expected: the submitted workflow paper is listed
- Observed: The receiving catalog did not return the workflow paper.
- Evidence: **Missing** — cited but not on disk: test-results/evidence/SCN-043/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX33JL1B-SHJ6 — Type-confused login payload is accepted

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-055 · Severity: S3
- Expected: 4xx validation refusal; no authenticated session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-055/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JLQ0-6OMI — Permanent password does not grant the administrator role

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-086 · Severity: S1
- Expected: 200 and an administrator role from auth/me
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-086/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRTB-4FWA — The platform administrator cannot sign in

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-01 · Severity: S1
- Expected: 200 and an authenticated platform session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-01/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRTT-KX2B — The tenant list is not readable

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-05 · Severity: S1
- Expected: 200 with an array of universities
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-05/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRUX-GUGU — A wrong platform password is accepted

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-02 · Severity: S1
- Expected: 401 and no session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-02/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRVC-D1CX — An unknown platform account is disclosed or accepted

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-03 · Severity: S2
- Expected: 401 without revealing account existence
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-03/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRVV-A57N — Empty credentials reach the authentication layer

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-04 · Severity: S2
- Expected: 400/401 without creating a session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-04/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JRY4-AFDE — A university can be provisioned without a session

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-16 · Severity: S1
- Expected: 401/403 and no tenant created
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-16/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JS2N-4QT0 — A tenant session can read another tenant from the control plane

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-17 · Severity: S1
- Expected: the response is scoped to the caller's own tenant only
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-17/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JS49-P1NM — Malformed JSON returns a server error

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: platform-admin · Case: PAC-29 · Severity: S3
- Expected: 400, not 500, and the service stays healthy
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-29/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JTLB-E2F7 — A wrong password is not refused

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: admin · Case: ADM-008 · Severity: S1
- Expected: 401/422 refusal and no authenticated surface
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-008/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JYKY-ID6M — Admin cannot sign in with the permanent password

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: admin · Case: ADM-01 · Severity: S1
- Expected: 200 with an administrator session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-01/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JYLC-JDS3 — A wrong password is not rejected

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: admin · Case: ADM-03 · Severity: S1
- Expected: 401 and no session
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-03/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JYLN-RTQX — An unknown account does not get the same refusal

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: admin · Case: ADM-04 · Severity: S2
- Expected: 401 without disclosing account existence
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-04/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33JYN8-DKID — The configuration catalog is readable without a session

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: admin · Case: ADM-06 · Severity: S1
- Expected: 401/403 for an anonymous request
- Observed: apiRequestContext.get: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-06/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33K4RL-V91R — User Manager signs in and reaches the User management workspace

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-001 · Severity: S1
- Expected: the authenticated shell renders without a first-login prompt
- Observed: page.goto: net::ERR_NETWORK_ACCESS_DENIED at https://automation-testing-224.35-200-205-253.sslip.io/
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-001/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KCIG-9C32 — Sidebar exposes User management only and no foreign role module

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: user-manager · Case: USM-002 · Severity: S1
- Expected: User management appears without foreign role modules
- Observed: expect(locator).toBeVisible() failed
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-002/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX33KD62-7772 — Identity endpoint reports the User Manager role

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-003 · Severity: S2
- Expected: role = user_manager
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-003/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KD6G-9RN9 — User Manager cannot read the exam configuration catalog

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-083 · Severity: S1
- Expected: 401 or 403
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-083/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KD7D-LW22 — Sign out revokes access to the user management API

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-004 · Severity: S1
- Expected: logout succeeds and the old session cannot read the security catalog
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-004/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KD8C-JO1C — Security catalog is readable by the User Manager with members, centres and role rules

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-010 · Severity: S1
- Expected: 200 response matches the security catalog schema and identifies user_manager
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-010/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KD9C-DX11 — User Manager cannot read the scanning and receiving catalogs

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-084 · Severity: S2
- Expected: both catalog requests return 401 or 403
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-084/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KDB3-GH0T — Catalog reports no policy-management capability for the User Manager

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: user-manager · Case: USM-088 · Severity: S2
- Expected: manage_users is true and manage_security_policy is false
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-088/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KHYF-B6EY — The Chairman identity or subject scope is wrong

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: chairman · Case: CHM-04/05 · Severity: S2
- Expected: role chairman and a scoped subject list
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHM-04-05/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KHZW-JKDD — The Chairman catalog is readable without a session

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: chairman · Case: CHM-07 · Severity: S1
- Expected: 401/403
- Observed: apiRequestContext.get: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHM-07/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KI08-YQ9S — The Chairman can read admin-only governance data

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: chairman · Case: CHM-08 · Severity: S1
- Expected: refused
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHM-08/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KL3X-IKK6 — The Chief grade is not reported

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: chief · Case: CHF-04 · Severity: S2
- Expected: evaluator_grade = chief
- Observed: apiRequestContext.post: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHF-04/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33KL59-EDPA — The chief summary is readable without a session

**Verdict: Environment problem (not a bug)** (confidence: high)


**In plain words:** The test never reached the application. The connection was refused, reset or blocked by a firewall or VPN, so the feature was not tested at all. Nothing here says the product is wrong — re-run once the environment is reachable.

- Role: chief · Case: CHF-05 · Severity: S1
- Expected: 401
- Observed: apiRequestContext.get: connect EACCES 35.200.205.253:443
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHF-05/defect.txt
- Why this verdict: Connection-level failure (DNS, reset, refused, EACCES) before any response.

### DVS-MX33ZMSS-JLAH — Tenant list contains duplicate ids or codes

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: platform-admin · Case: PAC-025 · Severity: S2
- Expected: every tenant has a unique id and code
- Observed: expect(received).toBe(expected) // Object.is equality
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-025/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX34FD2J-7AF7 — Evaluator registration, nomination or team listing fails

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: chief · Case: CHF-20/21/22/23 · Severity: S1
- Expected: registered -> nominated -> listed in the team
- Observed: The Chief's accepted subject does not match the workflow's subject.
- Evidence: **Missing** — cited but not on disk: test-results/evidence/CHF-20-21-22-23/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX34FTAI-8KHA — A page upload intent is missing

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: scanner-operator · Case: SCN-049 · Severity: S2
- Expected: one distinct intent for every configured page
- Observed: expect(received).toBe(expected) // Object.is equality
- Evidence: **Missing** — cited but not on disk: test-results/evidence/SCN-049/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX34NGO6-JOWB — A duplicate regulation code is accepted

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: admin · Case: ADM-026 · Severity: S3
- Expected: 4xx and no second regulation row
- Observed: expect(received).toContain(expected) // indexOf
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-026/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX36BFEN-U4D4 — Created configuration records are missing from the catalog

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: admin · Case: ADM-19 · Severity: S1
- Expected: every created id appears in the catalog
- Observed: expect(received).toContain(expected) // indexOf
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-19/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX3C2VV6-EMO6 — Email local-part boundary accepts 64 characters and rejects 65

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: user-manager · Case: USM-056 · Severity: S2
- Expected: 64-character local part is stored; 65-character local part is rejected
- Observed: expect(received).toBeGreaterThanOrEqual(expected)
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-056/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX3C2W5W-2GCO — Full email boundary accepts 254 characters and rejects 255

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: user-manager · Case: USM-057 · Severity: S2
- Expected: 254-character email is stored; 255-character email is rejected
- Observed: expect(received).toBeLessThan(expected)
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-057/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX3DKB8V-NCOE — University list cannot be narrowed at scale

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: platform-admin · Case: PAC-030 · Severity: S3
- Expected: a search control can filter the university list by visible name or code
- Observed: locator.click: Test timeout of 30000ms exceeded.
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-030/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX3DKFLV-JMUP — A provisioned university appears exactly once in the tenant list

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: platform-admin · Case: PAC-026 · Severity: S2
- Expected: each university id appears exactly once in the returned list
- Observed: expect(received).toBe(expected) // Object.is equality
- Evidence: **Missing** — cited but not on disk: test-results/evidence/PAC-026/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX62OWJ9-7O8H — No operational centre creates an exam invigilator without a centre

**Verdict: Test problem (not a bug)** (confidence: high)


**In plain words:** The server rejected the request body because a required field was missing or the wrong shape (HTTP 422). The test built an incomplete or incorrect request. The application validated it correctly, so the fix belongs in the test data, not the product.

- Role: user-manager · Case: USM-065 · Severity: S2
- Expected: member is created with operational_centre_id null
- Observed: create centre-free exam invigilator: expected 200, got 422 - {"detail": "Select an active centre for this operational role"}
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-065/defect.txt
- Why this verdict: HTTP 422 unprocessable entity — incomplete or malformed test request.

### DVS-MX63HUSJ-8S08 — Scanner operator module access offers digitization only

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured text does not identify the cause with confidence. Open the attached evidence (screenshot, recording, DOM) and confirm the behaviour on the live screen before filing.

- Role: user-manager · Case: USM-039 · Severity: S2
- Expected: Digitization is selected and Evaluation, Configuration and Security are absent
- Observed: expect(locator).toBeChecked() failed
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-039/defect.txt
- Why this verdict: No single failure signature matched.

### DVS-MX63NA80-PH5B — Role selector offers Exam invigilator as an optional role

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: user-manager · Case: USM-041 · Severity: S3
- Expected: Exam invigilator appears in the role options
- Observed: expect(received).toMatch(expected)
- Evidence: **Missing** — cited but not on disk: test-results/evidence/USM-041/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX8OQRPS-TTTP — Unknown-account and wrong-password alerts reveal no account state

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The test compared an observed value with the expected one and they differed. This may be a real defect or a wrong expectation in the test case. Compare the documented expected result with the captured screenshot before deciding.

- Role: admin · Case: ADM-009 · Severity: S2
- Expected: both failures use the generic sign-in alert and remain on the login route
- Observed: expect(received).toContain(expected) // indexOf
- Evidence: **Missing** — cited but not on disk: test-results/evidence/ADM-009/defect.txt
- Why this verdict: Assertion mismatch; the documented expectation must be confirmed.

### DVS-MX8OQWLH-OT81 — The paper cannot be configured, uploaded and submitted

**Verdict: Application bug** (confidence: high)


**In plain words:** The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception.

- Role: admin · Case: ADM-32/33/34/35/36/044/045/047 · Severity: S1
- Expected: sections ready, both PDFs uploaded, paper submitted
- Observed: paper content: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: Screenshot / recording present: test-results/evidence/ADM-32-33-34-35-36-044-045-047/screenshot.png, test-results/evidence/ADM-32-33-34-35-36-044-045-047/video.webm
- Why this verdict: Server-side 5xx response.

### DVS-MX8OQWP1-UEXV — The marking scheme cannot be created and frozen

**Verdict: Application bug** (confidence: high)


**In plain words:** The server returned an internal error (HTTP 500) while handling the request. A well-formed request should never produce this. It is a real application defect, and the server log at that timestamp will show the exception.

- Role: admin · Case: ADM-37/38/056 · Severity: S1
- Expected: scheme created and persisted as frozen
- Observed: create scheme: expected 200, got 500 - {"detail": "The server could not process this request. Check the server logs for details."}
- Evidence: Screenshot / recording present: test-results/evidence/ADM-37-38-056/screenshot.png, test-results/evidence/ADM-37-38-056/video.webm
- Why this verdict: Server-side 5xx response.

### DVS-MXAIANN0-6Y7C — [DEMO] Sign-in button label differs from the documented wording

**Verdict: Unproven — needs review** (confidence: low)


**In plain words:** The captured result is only a value, so the record does not show what the screen displayed versus what the case required. The title claims a specific fault, and that claim needs the test case's expected result checked against a fresh screenshot.

- Role: Demo · Case: DEMO-001 · Severity: S3
- Expected: The primary button is labelled "Log in"
- Observed: expect(locator).toHaveText(expected) failed
- Evidence: **Missing** — cited but not on disk: test-results/evidence/DEMO-001/defect.txt, test-results/evidence/DEMO-001/screenshot.png, test-results/evidence/DEMO-001/page.html, test-results/evidence/DEMO-001/trace.zip
- Why this verdict: Value-only actual; the claim in the title is unconfirmed by the evidence.
