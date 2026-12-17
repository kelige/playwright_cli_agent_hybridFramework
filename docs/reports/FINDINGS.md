# Test run — findings and how they were verified

This page answers three questions about the last run: how many test cases are
still pending, which failures are real application bugs, and how each judgement
was reached.

## 1. Test-case coverage

| Measure | Value |
| --- | ---: |
| Documented cases | 940 |
| Covered by an executable spec | 397 |
| Coverage | 42.2% |
| Still pending | 543 |
| Performance cases (not yet referenced) | 133 |

Pending cases, broken down by layer:

| Layer | Pending |
| --- | ---: |
| UI | 426 |
| Cross-layer | 153 |
| API | 75 |
| Database | 22 |

The full list is `docs/reports/testcase-pending.csv` (one row per case, with the
steps and expected result so it can be automated without re-reading the source
spreadsheet).

**A correction to an earlier run.** Coverage used to count a case as covered when
its ID appeared *anywhere* in a spec file, including a comment. It now counts a
case only when the ID appears inside a real `test()` call. That change alone
removed five phantom cases.

## 2. How a failure becomes a confirmed bug

Every recorded failure is checked against its own captured evidence first. It is
only called an application bug when the evidence shows the application behaved
wrongly. The checks run in this order:

| Check | Result | Why |
| --- | --- | --- |
| Did the request ever reach the server? | If not: **environment**, not a bug | `EACCES`, `ECONNRESET`, DNS failure — the feature was never exercised |
| Was a required step skipped? | If so: **test problem** | 428 means a step-up was needed; 422 means the body was malformed |
| Was the data left over from an earlier run? | If so: **test problem** | A 409 "already accepted" on a rerun is correct behaviour |
| Was a referenced record missing? | If so: **test problem** | The setup chain did not run, so the check could not pass |
| Did the server return 5xx? | **Application bug** | A server must handle the requests it accepts |
| Was input accepted that the rules refuse? | **Application bug** | Validation is missing or too weak |

Anything the evidence cannot settle is listed as **needs review** rather than
guessed at.

## 3. What the last run actually found

| Verdict | Count |
| --- | ---: |
| Confirmed application bugs | 4 |
| Test problems (not bugs) | 5 |
| Environment failures (not bugs) | 28 |
| Needs a human to confirm | 29 |
| **Total reviewed** | **66** |

### The four confirmed bugs

| ID | Severity | What is wrong, in plain terms |
| --- | --- | --- |
| DVS-MWN6C9LK-P7KE | Critical | Uploading and submitting the question paper crashes the server. The paper can never be published. |
| DVS-MWN6C9PQ-6QEJ | Critical | Creating the marking scheme crashes the server, so no evaluation scheme can be frozen. |
| DVS-MWYLXR0R-UVH0 | High | The academic year accepts semester 0 and semester 9. A year should only accept 1 to 8. |
| DVS-MWYLYBO2-ZAEA | High | Chief examiner registration accepts clearly invalid profiles — three bad submissions all returned success. |

### Why 28 "bugs" are not bugs

All 28 failed before reaching the application: the connection was blocked
(`EACCES`, connection reset). Several were serious-looking titles such as *"A
wrong platform password is accepted"* and *"The platform administrator cannot
sign in"*. Neither was ever tested — the network refused the connection. Reporting
those as product defects would have sent the team hunting for a security hole that
does not exist.

## 4. Regenerating and mailing the report

```bash
npm run bugs:review      # re-check every defect against its evidence
npm run bugs:mail        # email the reviewed report
npm run bugs:report      # review, then mail
npm run testcases:coverage
```

Output files:

| File | What it is |
| --- | --- |
| `docs/reports/defect-review.md` | Full review, one section per verdict |
| `docs/reports/defect-review.html` | The same review as a page a non-engineer can read |
| `docs/reports/bug-report-mail.html` | Exactly what the email contains |

The email goes to **keligevinayak869@gmail.com**. With no SMTP host configured it
does not send — it writes the HTML instead and says so, so a mail problem can
never fail a test build. To enable sending, set `DVS_SMTP_HOST`,
`DVS_SMTP_USER` and `DVS_SMTP_PASS` in `.env` (for Gmail, use an App Password).

## 5. Playwright code for every test

`npm run testcases:generate` writes real, executable specs for documented API
cases, using the repo's own `ApiSession` and `roleCredentials` helpers.

It generated **67 tests** and deliberately **skipped 172**. A case is skipped
unless its row states the HTTP method, the route and a checkable expected result.
That restraint matters: an earlier version posted an empty body to the login route
and expected success, which fails against correct behaviour and invents a bug. A
test that cannot be written faithfully is left for a human, not guessed.
