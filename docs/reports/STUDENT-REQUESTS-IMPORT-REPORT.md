# Student Requests API — Import Verification Report

| | |
|---|---|
| **Date** | 6 December 2026 |
| **Tenant** | `https://automation-testing-234.35-200-205-253.sslip.io` |
| **Role** | `university_admin` |
| **Endpoint** | `POST /api/v1/phase4/requests/import` |
| **Verdict** | **All three request types import and read back — but validation is broken** |

---

## 1. Answer to the question

**Yes — all three request types work.** Photocopy, revaluation and recounting each upload, validate, save a batch and read back correctly.

**But the import accepts data that does not exist**, and that is a serious defect. Details in section 5.

---

## 2. Test results

| # | Test | Result | Evidence |
|---|---|---|---|
| 1 | Photocopy row imports | **PASS** | `200`, batch `fd7fe5b3…`, `valid_count: 1` |
| 2 | Revaluation row imports | **PASS** | `200`, batch `87b060a9…`, `valid_count: 1` |
| 3 | Recounting row imports | **PASS** | `200`, batch `2c81ad64…`, `valid_count: 1` |
| 4 | Unknown request type is rejected | **PASS** | `invalid_count: 1`, `"Request type must be photocopy, revaluation, or recounting"` |
| 5 | Batch reads back | **PASS** | `GET /requests/imports/{id}` → `200`, `raw_data` intact |
| 6 | `.txt` file is refused | **PASS** | `422`, `"Upload an .xlsx or .csv request file"` |
| 7 | Fabricated identifiers are rejected | **FAIL** | accepted as `valid_count: 1` — see defect D4 |

**6 passed, 1 failed.**

---

## 3. What each type returned

Identical behaviour across all three, which is correct — the type is a data field, not a separate endpoint.

### Photocopy
```json
POST /api/v1/phase4/requests/import  -> 200
{ "id": "fd7fe5b3-6358-49a9-aed3-3ab6c95604a0",
  "status": "university_review",
  "row_count": 1, "valid_count": 1, "invalid_count": 0,
  "rows": [{ "row_number": 2, "status": "valid", "errors": [] }] }
```

### Revaluation
```json
{ "id": "87b060a9-f5d4-48fa-824e-d5634f59bfbe",
  "status": "university_review",
  "row_count": 1, "valid_count": 1, "invalid_count": 0 }
```

### Recounting
```json
{ "id": "2c81ad64-b37f-43e2-8a09-7fedf53e85fa",
  "status": "university_review",
  "row_count": 1, "valid_count": 1, "invalid_count": 0 }
```

### Read-back
```json
GET /api/v1/phase4/requests/imports/fd7fe5b3-… -> 200
{ "id": "fd7fe5b3-…", "status": "university_review",
  "rows": [{ "row_number": 2, "status": "valid",
             "raw_data": { "script_code": "PLACEHOLDER",
                           "request_type": "photocopy",
                           "identity_reference": "PLACEHOLDER" },
             "errors": [] }] }
```

Note the field names differ between the two calls, exactly as the guide warned: the upload returns `data`, the read-back returns `raw_data`. A client reading only one will miss values.

---

## 4. Negative behaviour

### Unknown request type — correctly rejected

```json
POST same endpoint, request_type = "unknown" -> 200
{ "row_count": 1, "valid_count": 0, "invalid_count": 1,
  "rows": [{ "status": "invalid",
             "errors": ["Request type must be photocopy, revaluation, or recounting"] }] }
```

The type **is** validated, and the error message names all three allowed values. Good behaviour.

Note the HTTP status is still `200`: as the guide says, an invalid row still saves a batch. The status code is not the result — the counts are.

### Unsupported file — correctly refused

```json
POST .txt file -> 422
{ "detail": "Upload an .xlsx or .csv request file" }
```

### Read-back of a foreign id

```json
GET /api/v1/phase4/requests/imports (no id) -> 404   (route does not exist)
GET /api/v1/phase4/platform-requests        -> 403   "This role cannot perform that operation"
```

Correct isolation: a university Admin cannot reach the platform-level request list.

---

## 5. Defect D4 — imported identifiers are never checked (S1)

**This is the important finding.**

A row was uploaded with `identity_reference` and `script_code` both set to the literal text **`PLACEHOLDER`**. Neither exists anywhere in the system.

The importer returned:

```json
{ "valid_count": 1, "invalid_count": 0,
  "rows": [{ "status": "valid", "errors": [] }] }
```

True values for that row would have been `invalid_count: 1` with an error naming the missing reference and script.

**The importer validates the shape of a row but never checks that the referenced records exist.** It does not verify:

- that the identity reference exists
- that the script code exists
- that the two belong together
- that the script is eligible for the request type

**Impact:** any well-formed file is accepted. A university could import a batch of entirely fictional requests, see `valid_count` equal to `row_count`, and believe the data is sound. The records are saved and the batch is placed in `university_review`, one approval step away from becoming real service requests.

**What protects the system today** is only that approval is a separate, manually-gated action. The import itself is not a validation boundary.

The guide predicted this:

> *"Use a nonexistent script or blank required value — Current preview may incorrectly say Valid. Record the known validation defect; do not mark eligibility passed."*

This report confirms it with a live reproduction.

---

## 6. Side effects of this testing

Four import batches were created on `automation-testing-234`, each with one row containing `PLACEHOLDER` values:

| Type | Batch id |
|---|---|
| photocopy | `fd7fe5b3-6358-49a9-aed3-3ab6c95604a0` |
| revaluation | `87b060a9-f5d4-48fa-824e-d5634f59bfbe` |
| recounting | `2c81ad64-b37f-43e2-8a09-7fedf53e85fa` |
| unknown type (invalid row) | rejected row, batch saved |

All are in `university_review`. **None has been approved**, so no real photocopy, revaluation or recounting service request exists.

No delete route was found, so these cannot be removed through the API by this role.

---

## 7. Guide accuracy — further confirmed

| Guide statement | Verified |
|---|---|
| Response carries `row_count` / `valid_count` / `invalid_count` / `rows` | Confirmed |
| Upload response uses `data`, read-back uses `raw_data` | Confirmed |
| Invalid row may still return HTTP 200 | Confirmed |
| Backend reads the row's type; the UI tab does not enforce it | Confirmed — all three types accepted through the same endpoint |
| `.xlsx` or `.csv` only | Confirmed — `.txt` refused with 422 |
| Nonexistent script may be reported Valid | **Confirmed — defect D4** |
| Upload alone does not create the service request | Confirmed — status is `university_review` |

Two additions the guide does not mention:

- the `Idempotency-Key` header is required on upload
- `.csv` is accepted alongside `.xlsx`; the guide only shows `.xlsx`

---

## 8. Conclusion

The three request types are working. Upload, validation of the type field, file-type refusal, batch persistence and read-back all behave as documented.

The feature's weakness is not its plumbing but its validation: it trusts whatever identifiers the file contains. That is worth raising as a defect rather than accepting, because the report a user sees — `valid_count: 1` — actively implies the data was checked when it was not.

---

## 9. Evidence files

| File | Contents |
|---|---|
| `test-results/student-requests-types.json` | Raw responses for all three types and the invalid type |
| `test-results/student-requests-evidence.json` | Anonymisation and membership state |
| `docs/reports/STUDENT-REQUESTS-REPORT.md` | The earlier suite report |
| `tests/api/student-requests/import-preview.spec.ts` | The automated suite |
