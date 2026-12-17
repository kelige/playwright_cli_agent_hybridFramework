# OHMYGOD — Cross-Checked Bug Report

Date: 2026-12-17
Environment: `https://automation-testing-245.35-200-214-115.sslip.io` (reachable, HTTP 200)

## How this was checked

I cross-checked each claimed bug against three things:

1. The captured evidence and the test code that produced it.
2. The documented testcase rows in `docs/testcases/*.csv`.
3. A focused live rerun against the reachable test environment where possible.

Note: running Playwright on 2026-12-17 cleared the old `test-results/` folder, including `test-results/evidence/*`. The visual evidence in `Bugs_evidence/CONFIRMED/` is still intact. The live checks below reproduce the current behaviour directly.

## Summary

| Verdict | Count | Cases |
| --- | ---: | --- |
| Confirmed real bugs | 6 groups | ADM-32..047, ADM-37/38/056, CHM-059, CHM-13/14/15/17, CHM-106, USM-118/USM-039 |
| False bugs (test problem) | 2 | CHM-102, PAC-089 |
| Still unproven | 10 groups | ADM-030, USM-056, USM-057, PAC-023, USM-041, ADM-106, PAC-025/026, SCN-049, ADM-019, PAC-022/030, ADM-009 |

---

## Confirmed bugs

### 1. Paper question content returns HTTP 500 (S1)

- **Defect:** `DVS-MX8OQWLH-OT81`
- **Case:** ADM-32/33/34/35/36/044/045/047
- **What the test did:** Created a draft paper successfully (HTTP 200), then called `GET /api/v1/configuration/papers/{paperId}/question-content`.
- **What happened:** The GET returned HTTP 500 with:
  `{"detail": "The server could not process this request. Check the server logs for details."}`
- **Why this is a bug:** A valid GET on a paper that the server just created must return 200. HTTP 500 means an unhandled server error. This blocks every later step: setup sections, PDF upload, and paper submission.
- **Evidence:**
  - `Bugs_evidence/CONFIRMED/ADM-32-33-34-35-36-044-045-047/response.html`
  - `Bugs_evidence/CONFIRMED/ADM-32-33-34-35-36-044-045-047/defect.txt`
  - `Bugs_evidence/CONFIRMED/ADM-32-33-34-35-36-044-045-047/screenshot.png`
  - `Bugs_evidence/CONFIRMED/ADM-32-33-34-35-36-044-045-047/video.webm`
  - Test code: `tests/web/testcases/admin.spec.ts` lines 416–432 create the paper, lines 460–463 call the failing content GET.

### 2. Marking scheme creation returns HTTP 500 (S1)

- **Defect:** `DVS-MX8OQWP1-UEXV`
- **Case:** ADM-37/38/056
- **What the test did:** `POST /api/v1/rubrics/schemes` with a valid `paper_id`, `title`, `evaluation_guidelines`, and `examiner_instructions`.
- **What happened:** Returned HTTP 500 with:
  `{"detail": "The server could not process this request. Check the server logs for details."}`
- **Why this is a bug:** A valid create request must return 2xx. HTTP 500 means the server crashed while creating the scheme. The scheme can never be created or frozen.
- **Evidence:**
  - `Bugs_evidence/CONFIRMED/ADM-37-38-056/response.html`
  - `Bugs_evidence/CONFIRMED/ADM-37-38-056/defect.txt`
  - `Bugs_evidence/CONFIRMED/ADM-37-38-056/screenshot.png`
  - `Bugs_evidence/CONFIRMED/ADM-37-38-056/video.webm`
  - Test code: `tests/web/testcases/admin.spec.ts` lines 517–534.

### 3. Duplicate chief email with case or whitespace creates a second profile (S2)

- **Defect:** `DVS-MXPMTWEX-A1WA`
- **Case:** CHM-059
- **What the test did:** Registered a chief with `pending.dup.<run>.example.com` in lower case, then registered again with the same email in upper case and surrounding spaces (`  ...@EXAMPLE.COM  `).
- **What happened:** The second request returned 2xx. The catalog then contained **two** chief profiles with the same email address, different ids and different evaluator codes:
  - id `4f335108-13f5-4b70-9d6d-4d4345d8c17c`, email `pending.dup.mxpplypt@example.com`, code `EV-C66875DC`
  - id `b65a6612-7a59-48cc-b9c4-e509c2cc68fc`, email `pending.dup.mxpplypt@example.com`, code `EV-9D8823E0`
  - The assertion failed: expected length `1`, received length `2`.
- **Why this is a bug:** Duplicate detection must ignore case and whitespace before deciding whether the email already exists. The server normalised the email and then inserted a second row instead of refusing the duplicate. This creates duplicate chief records and breaks data integrity.
- **Live cross-check (2026-12-17):** A separate live call created a chief, then sent the same email again. The duplicate request returned **HTTP 200** with a new chief id. This confirms the duplicate-email guard is missing or ineffective.
- **Evidence:**
  - Captured assertion and full response array are recorded in `docs/BUG_DVS.md` under `DVS-MXPMTWEX-A1WA` (lines 1619–1637).
  - Test code: `tests/api/testcases/pending-chairman-api.spec.ts` lines 338–365.
  - Live output: `DUPLICATE_EMAIL 200 {"id": "f83ab9c2-7a20-47c8-ad94-8c57d6c258a8", ...}`.

### 4. Chief registration accepts empty name and empty institution (S2)

- **Defect:** `DVS-MWYLYBO2-ZAEA`
- **Case:** CHM-13/14/15/17
- **What the test did:** Sent four invalid chief payloads: duplicate email, empty `display_name`, empty `institution_name`, and empty `subject_ids`.
- **Live cross-check (2026-12-17):**

| Payload | HTTP status | Result |
| --- | ---: | --- |
| Valid first chief | 200 | Correctly created |
| Duplicate email | 200 | **Bug:** created a second profile |
| Empty `display_name` | 200 | **Bug:** created a chief with blank name |
| Empty `institution_name` | 200 | **Bug:** created a chief with blank institution |
| Empty `subject_ids` | 422 | Correctly rejected |

- **Why this is a bug:** Three invalid profiles were accepted with HTTP 200. Bad data must be refused with 4xx. The empty-subject case was correctly refused, so only three of the four checks are real bugs.
- **Evidence:**
  - Test code: `tests/web/testcases/chairman.spec.ts` lines 216–247.
  - Live output examples:
    - `EMPTY_NAME 200 {"id":"3061757f-6ed8-400e-b80a-c53080edafbb", ... "display_name":"" ...}`
    - `EMPTY_INSTITUTION 200 {"id":"192ae5e0-0943-4ba3-ae3e-57511582cfe1", ...}`
    - `EMPTY_SUBJECTS 422 {"detail": "Assign at least one subject for the chief examiner"}`

### 5. `can_nominate` stays true after a nomination (S2)

- **Defect:** `DVS-MXPMTZZN-SDZY`
- **Case:** CHM-106
- **What the test did:** Created a chief, nominated the chief for a subject (nomination returned 200), then read the chairman catalog for that subject.
- **What happened:** The chief row kept the `nomination_id`, but `can_nominate` was still `true`.
- **Live cross-check (2026-12-17):**
  - Created chief id `f25ef140-581f-42c0-a023-e1fc2f986f69` (HTTP 200).
  - Nominated the chief: HTTP 200, nomination id `14d011cf-8267-4f15-8f21-5a5b6f20df0a`.
  - Catalog row returned:
    `{"id":"ca11aa92-2d4a-4bb5-b1f5-a1ac08591ad3", "evaluator_id":"f25ef140-581f-42c0-a023-e1fc2f986f69", "nomination_id":"14d011cf-8267-4f15-8f21-5a5b6f20df0a", "can_nominate":true}`
  - All 10 rows that already had a `nomination_id` also had `can_nominate: true`.
- **Why this is a bug:** The documented rule is that the row reports `can_nominate` as false after a nomination. If the flag stays true, the UI can offer Nominate again for an already-nominated chief, causing duplicate nominations.
- **Evidence:**
  - Test code: `tests/api/testcases/pending-chairman-api.spec.ts` lines 394–430.
  - Live output above (2026-12-17).
  - Captured assertion in `docs/BUG_DVS.md` under `DVS-MXPMTZZN-SDZY` (expected `"false"`, received `"true"`).

### 6. Scanner operator default module shows Evaluation instead of Digitization (S2)

- **Defects:** `DVS-MXPLO3PD-D0RU` (USM-118) and `DVS-MX63HUSJ-8S08` (USM-039)
- **Case:** USM-118 and USM-039
- **What the test did:** Opened the Add university user dialog with `Scanner operator` selected and read the Module access section.
- **What happened:** The dialog showed:
  - Role button text: `Scanner operator`
  - Hidden role input value: `evaluator`
  - Module access: only one checkbox, `Evaluation`, checked and disabled
  - No `Digitization` checkbox at all
- **Why this is a bug:** The documented role rule for `scanner_operator` is Digitization only. The UI instead shows Evaluation and hides Digitization, and the hidden role field disagrees with the visible role. A User Manager can be misled about the access the new user will receive.
- **Evidence:**
  - Captured DOM from `USM-118` (now recorded in `docs/BUG_DVS.md` under `DVS-MXPLO3PD-D0RU`):

```html
<input type="hidden" value="evaluator" name="role">
... <span>Scanner operator</span> ...
<fieldset class="module-entitlement-grid">
  <legend>Module access</legend>
  <label>
    <input type="hidden" value="evaluation" name="modules">
    <input disabled type="checkbox" value="evaluation" checked>
    <span>Evaluation</span>
  </label>
</fieldset>
```

  - Related earlier record `DVS-MX63HUSJ-8S08` (USM-039) records the same wrong default.
  - Test code: `tests/web/testcases/user-manager.spec.ts` lines 199–227.

---

## False bugs — dismissed after cross-check

### 1. CHM-102 "An evaluator can create Chairman nominations" — NOT A BUG

- **Defect record:** `DVS-MXPPM7ZS-LGI3`
- **Why it was recorded as a bug:** The test asserted `expect([401, 403, 404, 422]).toContain(response.status())`. The actual response status was `428`, so Playwright printed:
  `Expected value: 428` / `Received array: [401, 403, 404, 422]`
- **What 428 means:** Precondition required (step-up). No nomination was created.
- **Live cross-check (2026-12-17):**
  - Evaluator login: 200
  - `POST /api/v1/auth/step-up`: 428 `{"detail":"Complete face verification to record attendance and continue","code":"face_login_required"}`
  - `POST /api/v1/chairman/nominations`: 428 `{"detail":"Complete face verification to record attendance and continue","code":"face_login_required"}`
- **Why this is a test problem:** The test ignored the step-up response (line 304) and its allowed status list omitted 428 even though `docs/BUG_DVS.md` notes that "A missing step-up answers 428 (precondition required), not 401/403". The title says the evaluator created a nomination, but the observed response was a refusal.
- **Evidence:** `tests/api/testcases/pending-chairman-api.spec.ts` lines 297–311; live output above.

### 2. PAC-089 "Tenant details cannot be updated" — NOT A BUG

- **Defect record:** `DVS-MXPMV0J5-TPAE`
- **Why it was recorded as a bug:** The test sent `PATCH /api/v1/enterprise/tenants/{id}` with `{ "name": "Pending Renamed ..." }` and expected 2xx, but received 422.
- **Live cross-check (2026-12-17):** The API returned:
  `422 {"detail":[{"type":"missing","loc":["body","payload","version"],"msg":"Field required"}]}`
  Both PATCH attempts (`{name: existingName}` and `{name: newName}`) returned the same 422.
- **Why this is a test problem:** The API requires a wrapped body with `payload.version`. The test sent a flat `{name: ...}` body. The testcase CSV itself says: "The PATCH route is observed but its patchable fields and response shape are undocumented. Capture the accepted keys before asserting".
- **Evidence:** `tests/api/testcases/pending-platform-admin-api.spec.ts` lines 152–166; live output above.

---

## Unproven — no solid proof, needs a clean rerun

These were not re-confirmed in this pass. They may be real, but they lack current visual proof or a deterministic reproduction.

- **ADM-030** — semester 0 and 9 accepted. No screenshot; not rerun.
- **USM-056** — 65-character email local part accepted. Rule-dependent; limit not confirmed.
- **USM-057** — 255-character email returns 500. No evidence on disk.
- **PAC-023** — platform console title same as tenant title. Cosmetic; no screenshot.
- **USM-041** — Role selector omits Exam invigilator. DOM-only claim; not rerun.
- **ADM-106** — Chairman sees subjects from another programme. S1 claim; no evidence.
- **PAC-025 / PAC-026** — tenant list duplicate id/row. Needs clean-data rerun.
- **SCN-049** — one upload intent missing. Rerun after the paper 500 bug is fixed.
- **ADM-019 / ADM-009 / PAC-022 / PAC-030** — earlier setup cascades or locator/timing issues; rerun needed.

Also not bugs:

- **28 environment failures** — connection blocked before reaching the server (`connect EACCES`, `ERR_NETWORK_ACCESS_DENIED`, reset, timeout). The feature was never tested.
- **5 known test problems** — ADM-30/31 (422 test data mismatch), CHF-10/11/12/13 (409 reused data), CHF-40/41/42/43 (404 missing setup record), SCN-30..34 (409 submitted before processing finished), USM-065 (422 enforced centre rule).

---

## Why AI triage is not helping

The AI triage output is mostly generic boilerplate from local rules. `DVS_AI_API_KEY` is not set, so it uses `local-rules`, and the labels are frequently wrong:

| Case | AI triage said | What cross-check actually showed |
| --- | --- | --- |
| CHM-102 | `product-defect`, low confidence | **Wrong.** Response was 428 step-up; no nomination created. Test expectation bug. |
| PAC-089 | `product-defect`, low confidence | **Wrong.** 422 because test omitted required `payload.version` envelope. Test payload bug. |
| USM-118 | `timing`, low confidence | **Wrong.** DOM clearly shows `Evaluation` checked instead of `Digitization`. Real UI bug. |
| CHM-059 | `data`, medium confidence | **Misleading.** It said "verify the case data"; the app actually created two profiles with the same email. Real product bug. |
| ADM-32 / ADM-37 | `product-defect`, low confidence, "assertion mismatch... verify expected and actual" | **Useless boilerplate.** The real issue is HTTP 500 server crash; the triage did not identify the server error at all. |

Conclusion: do not use AI triage as evidence or as a verdict. It does not inspect the response body or DOM logic, and it mislabels both real bugs and false bugs. The verdicts in this file come from the captured evidence, the test code, and live cross-checks.
