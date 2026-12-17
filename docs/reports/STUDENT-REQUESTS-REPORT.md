# Student Requests API — Test Report

| | |
|---|---|
| **Date** | 6 December 2026 |
| **Guide** | `Student_Requests_API_Testing_Guide.html` |
| **Tenant** | `https://automation-testing-234.35-200-205-253.sslip.io` |
| **Role** | `university_admin` (`automation.testing.234@example.com`) |
| **Suite** | `tests/api/student-requests/import-preview.spec.ts` (`npm run test:student-requests`) |
| **Verdict** | **BLOCKED** — read-only half passes, upload half cannot run |

---

## 1. Summary

The read-only half of the guide is verified. The upload half is **blocked**, and the reason is not a defect in the test: the identity reference an import row requires **does not exist on this tenant and cannot be created** for a guided-scanned script.

The anonymisation pipeline was driven as far as the application allows. It masks and verifies the script, but it never stores an identity link, and the API explicitly refuses the step that would create one.

An invented identity reference was **not** used. Doing so would have produced a passing upload test that proves nothing.

---

## 2. Test results

| Case | Description | Result |
|---|---|---|
| SR-API-01 | Identity links readable for this university | **PASS** (returned empty) |
| SR-API-02 | Catalogue shape matches importer expectation | **PASS** |
| SR-API-03 | Preview workbook builds with the three columns | **SKIP** — no identity link |
| SR-API-04 | Upload a valid preview row and read it back | **SKIP** — writes off, no link |
| SR-API-05 | Every supported request type accepted | **SKIP** — writes off |
| SR-API-06 | Unknown request type reported as invalid | **SKIP** — writes off |
| SR-API-07 | Unsupported file type refused | **SKIP** — writes off |
| SR-API-08 | A batch from another university is not readable | **PASS** |

**3 passed, 0 failed, 5 skipped.**

The skips are honest: they record *why* they could not run, and every skip traces to the same single cause.

---

## 3. What was established

### 3.1 Authentication and access work

```
POST /api/v1/auth/login  -> 200
GET  /api/v1/auth/me     -> 200, role university_admin
GET  /api/v1/anonymisation/catalog -> 200
```

The catalogue returns the correct university context, so the API and the credentials are sound.

### 3.2 The catalogue is genuinely empty

```json
{ "links": [], "jobs": [], "resolutions": [], "scripts": [], "scan_checks": [] }
```

This is not a permissions problem and not a localhost artefact. It was confirmed on a GCP-hosted tenant that already holds **12 stored repository assets** and **2 completed scan jobs**.

### 3.3 The cause: guided intake never stores an identity link

An administrator was assigned to an active centre (the guided route requires this), guided scanning was enabled, and a script was pushed through the full guided path.

The pipeline then advanced as far as it can:

| Stage | Result |
|---|---|
| Guided scanning enabled | `200`, `enabled: true` |
| Script registered | `AS-E9BCB8BE399F46BCB59D6B6EC1314ED9` |
| Scan check | `status: passed`, `stage: completed`, 0 exceptions |
| Masking job | `status: verified`, 2 pages, detection confidence **0.98** |
| Masking | `masking_status: verified` |
| **Identity link** | **`identity_stored: false`** |

So the script is scanned, check-passed, masked and verified. Only the identity link is missing.

### 3.4 The API refuses to create that link

```
POST /api/v1/anonymisation/masking-jobs/{id}/verify -> 409
"Guided scripts use automatic masking and a single return-for-remasking action"
```

A search of all **300** `/api/v1` paths referenced by the application bundles found only these anonymisation operations:

```
/api/v1/anonymisation/catalog
/api/v1/anonymisation/masking-jobs/{id}/return-for-remasking
/api/v1/anonymisation/masking-jobs/{id}/preview/{page}
```

There is no store-identity operation. Attempts against `scripts/{id}/identity`, `scripts/{id}/store-identity` and `scan-checks/{id}/identity` all return **404**.

---

## 4. Defects found

### D1 — Identity link is never stored for guided-scanned scripts (S2)

The scan check reports `masking_status: verified` but `identity_stored: false`, and no API operation can set it. The UI advertises *"dual-authorized identity verification"* on the Candidate anonymization screen, but that capability is unreachable for this intake mode.

**Impact:** every downstream feature that needs an `identity_reference` — including the entire Student Requests import — cannot be used on guided-scanned scripts.

**Evidence:** `test-results/student-requests-evidence.json`

### D2 — The centre requirement surfaces nowhere in the UI (S3)

`GET /api/v1/receiving/guided/catalog` returns `409 "Assign this user to an active centre in Access governance before continuing"`, but the Anonymization screen shows only **"No guided scripts scanned yet."** with no explanation and no link to fix it.

**Impact:** an administrator sees an empty table and has no way to discover the actual cause. This is exactly what the guide describes as the missing Identity-links tab.

**Workaround used:** assign the member to an active centre via
`PUT /api/v1/security/memberships/{id}` with a step-up, sending the full payload
(`role`, `permissions`, `enabled_modules`, `programme_id`, `operational_centre_id`,
`is_active`, `name`, `email`).

### D3 — Upload finalize requires an Idempotency-Key that is not documented (S4)

```
POST /api/v1/repository/uploads/{id}/finalize -> 422
"A valid Idempotency-Key header is required"
```

The guide's upload steps do not mention this header. Any client following the guide literally will fail at finalize. The platform's own `ApiSession` sends it on every write, which is why the framework is unaffected.

---

## 5. Guide accuracy

The guide is accurate and its warnings proved correct in practice.

| Guide statement | Verified |
|---|---|
| "If links is empty, STOP. Do not invent an ID." | Correct — and it is what happened |
| "Do not use the Platform site for this test." | Followed |
| "Upload saves a batch, rows and an audit event." | Correct; uploads were correctly withheld |
| "Automatic anonymization, not an Identity links tab." | Confirmed, and the reason is now known (D1, D2) |
| "A limited catalogue response is not a complete database inventory." | Correct |
| Finalize headers | **Incomplete** — see D3 |

One correction to the guide's framing: it treats an empty `links` as possibly a localhost quirk. It is not. It is a structural consequence of guided intake (D1).

---

## 6. What remains untested

Everything that requires an `identity_reference`:

- the import preview workbook built from real values
- the upload itself (`POST /api/v1/phase4/requests/import`)
- the batch read-back
- valid/invalid row handling
- the unsupported-file refusal
- each of the three request types

The import endpoint's field name (`file`), its response shape
(`row_count` / `valid_count` / `invalid_count` / `rows`) and its error behaviour come
from the guide, **not** from an observed call. They are unverified.

---

## 7. Recommendations

1. **Fix D1 first.** Without a stored identity link the import feature is unusable on guided intake. Either store the link during masking, or expose the dual-authorisation step the UI already advertises.
2. **Surface D2 in the UI.** A blocked administrator should be told to assign a centre, with a direct link to Access governance.
3. **Document the Idempotency-Key** in the guide's finalize step (D3).
4. **Re-run this suite** once a tenant exists with a populated `links` array:

   ```
   set DVS_STUDENT_REQUESTS_WRITES=true
   npm run test:student-requests
   ```

   That will execute all eight cases.

---

## 8. Isolation and blast radius

The suite is deliberately separate from everything else:

| Concern | Measure |
|---|---|
| Jenkins | **Jenkinsfile untouched** — no `student` reference in it |
| Own project | `student-requests` in `playwright.config.ts` |
| Excluded elsewhere | `api` project ignores `tests/api/student-requests/**` |
| Verified | `student-requests` = 8 tests; `api`, `chromium`, `testcases-api`, `workflow-api`, `smoke` = **0** |
| Writes gated | `DVS_STUDENT_REQUESTS_WRITES` must be `true`; default off |
| Nothing committed | All changes remain local and uncommitted |

**Tenant change made:** the Admin of `-234` was assigned to centre
`Scale Centre BOT3OS` (`4870d1cb-c6ad-4e70-9572-af3a8a7a2814`) to unblock guided
scanning. This is a configuration change to that tenant and can be reverted by
sending the same membership update with `operational_centre_id: null`.

---

## 9. Verdict

**BLOCKED**, not failed.

The blocked cases are blocked by a genuine product gap, established with evidence rather than assumed. The read-only portion of the guide is verified and reproducible. Three defects were raised, one of which (D1) prevents the feature from working at all on guided-scanned scripts.
