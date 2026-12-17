# Playwright + TypeScript Test Automation Framework — Overview

Audience: engineering lead / reviewer.
Purpose: explain what the framework is, how it is built, how it is reused on any project, and what it verifies.

---

## 1. What this framework is

A **general-purpose Playwright + TypeScript test automation framework**. It is not tied to one product: the core (fixtures, defect discipline, evidence capture, CI guards, reporting, load driver, accessibility layer) is product-agnostic and is reused as-is on any web application.

The current repository carries one **reference implementation** on top of that core — the Digital Evaluation System (DVS / ADMIEZO), a multi-tenant SaaS where a platform control plane creates universities and each university then runs a paper-evaluation workflow with six roles. That implementation is the proof the framework works at scale: 1,073 documented cases, 33 specs, 79 API schemas, seven role suites, live tenant provisioning.

```text
Framework core (reusable on any project)
  fixtures | defect discipline | evidence | AI triage
  CI guards | reporting | load driver | accessibility | Docker

        held together by a thin project layer
                    |
          pages/  tests/  api/  testdata/  .env
```

Swap the project layer and the same framework drives a different application. Nothing in `utils/` knows what DVS is.

It automates three layers of any web product:

| Layer | What is verified | How |
| --- | --- | --- |
| Web UI | Screens, role workspaces, forms, gates | Playwright with Page Objects |
| API | Request/response contracts, business workflow | Playwright request context + AJV schemas |
| Database | Persisted state after a flow | Read-only SQL queries (SQLite / PostgreSQL) |

Plus non-functional coverage on any target: **accessibility (axe-core)**, **performance (load/stress/soak)**, and **multi-tenant scale runs**.

The framework does not only "run tests". It is built to answer three reviewer questions:

1. What ran, and did it actually run? (no silent green builds)
2. What broke, and is it a product bug or a test bug? (defect discipline)
3. Can I see the proof? (evidence per defect)

Those three concerns are identical on every project, which is why they live in the reusable core rather than in the DVS specs.

---

## 2. Reusable on any project — what is generic and what is domain-specific

The separation is deliberate. Anything that answers *how to test* is generic; anything that answers *what to test* belongs to the project.

### 2.1 Generic layer — reuse unchanged

| Component | File(s) | Project dependency |
| --- | --- | --- |
| Defect discipline (`check()`, dedupe, severity) | `utils/defectLog.ts` | none |
| Evidence capture (screenshot, DOM, video, trace) | `utils/defectEvidence.ts` | none |
| API receipt rendering (visual proof for API defects) | `utils/defectEvidence.ts` | none |
| AI triage (remote + local rule fallback) | `utils/aiClient.ts`, `utils/aiTriage.ts` | none |
| Accessibility scanning | `utils/accessibility.ts` | none |
| Case-result ledger + coverage reporting | `utils/CaseResultReporter.ts`, `scripts/testcase-coverage.mjs` | none |
| Per-role parallel runner with isolated output | `scripts/run-testcases.mjs` | role names only |
| Load driver with p95/p99 budgets | `scripts/perf-run.mjs` | endpoint list only |
| CI guards (preflight, blank stale state, assert-ran, count) | `scripts/ci-*.mjs` | required-key list only |
| Reporting (HTML, JUnit, custom dashboard, Allure) | `utils/CustomReporter.ts`, config | none |
| Docker + entrypoint dispatch | `Dockerfile`, `docker-entrypoint.sh` | none |
| Jenkins pipeline shape (seed → provision → run → publish) | `Jenkinsfile` | suite map only |

Seven of these have **no** knowledge of the product. The remaining four need a small, named configuration list (role names, endpoints, required env keys) — not code changes.

### 2.2 Project layer — replaced per product

| Component | File(s) | What changes |
| --- | --- | --- |
| Page Objects | `pages/*.ts` | locators and actions for the new screens |
| Specs | `tests/**/*.spec.ts` | business cases for the new product |
| Fixtures | `fixtures/pageFixtures.ts` | the list of page objects to inject |
| API routes | `api/endpoints/*.ts` | endpoint constants |
| API schemas | `api/schemas/*.json` | contracts |
| Test data | `testdata/* | rows for the new cases |
| Doc cases | `docs/testcases/*.csv` | the case catalogue |
| Auth setup | `tests/auth.setup.ts` | how a session is obtained |
| Environment | `.env` | the product's URLs and logins |

### 2.3 What adapting to a new project actually involves

1. **Set the environment** — copy `.env.example`, fill URLs and logins. No code change.
2. **Write Page Objects** for the new screens, following the existing conventions (locator priority, no assertions).
3. **Register them** in `fixtures/pageFixtures.ts` — one type entry and one `base.extend` entry each.
4. **Point the auth setup** at the new login flow so `storageState` is produced the same way.
5. **Write specs** using `check()` — the defect, evidence, triage and reporting behaviour comes for free.
6. **Replace the API route constants and schemas** if the API layer is in scope.
7. **Update three small lists:** role names in `scripts/run-testcases.mjs`, endpoints in `scripts/perf-run.mjs`, required keys in `scripts/ci-preflight.mjs`.
8. **Fill the case CSV** for the new product; coverage and pending backlog are then computed automatically.

Steps 7 and 8 are the only places the framework mentions domain vocabulary, and all three are literal arrays at the top of a script — not architecture.

### 2.4 Why the framework was built to be reusable

Building it project-specific would have been faster once and expensive every time after. Making the core generic costs a small amount of indirection and buys:

- **One defect/evidence/reporting standard** across every project the team tests, so a reviewer reads the same report everywhere.
- **No rewrite per product** — the expensive parts (evidence, triage, CI honesty guards, load budgets) are solved once.
- **Knowledge transfer** — a new tester learns one framework, not one per application.
- **Comparable metrics** — coverage percentage and defect severity mean the same thing on every project.

The DVS implementation is the reference that proves it: it exercised the framework with seven roles, live provisioning, a human-in-the-loop camera gate and 1,073 documented cases without changing the core.

---

## 2. Repository size at a glance

| Artefact | Count | Location |
| --- | --- | --- |
| Page Object classes | 10 | `pages/` |
| Test spec files | 33 | `tests/` |
| API JSON schemas | 79 | `api/schemas/` |
| Shared utilities | 26 | `utils/` |
| Automation scripts | 24 | `scripts/` |
| Documented role test-case files | 8 | `docs/testcases/` |
| Documented test cases | 1,073 | `docs/testcases/*.csv` |
| Test cases with an executable spec | 397 (37%) | `docs/reports/testcase-coverage.json` |

Coverage per role (from the latest coverage run):

| Role | Documented | Covered | Coverage |
| --- | ---: | ---: | ---: |
| User Manager | 126 | 105 | 83.3% |
| Admin | 123 | 92 | 74.8% |
| Scanner Operator | 127 | 44 | 34.6% |
| Chief Examiner | 117 | 40 | 34.2% |
| Platform Admin | 150 | 48 | 32.0% |
| Evaluator | 147 | 38 | 25.9% |
| Chairman | 150 | 30 | 20.0% |
| Performance / stress / load | 133 | 0 | run via load driver |

The 543 remaining cases are listed in `docs/reports/testcase-pending.csv`. Automation gaps are tracked openly, not hidden.

---

## 3. Architecture

```text
playwright.config.ts        projects, reporters, timeouts
        |
   .env (dotenv)            platform values + per-university tenant values
        |
  tests/auth.setup.ts       one Admin login -> playwright/.auth/admin.json
        |
    fixtures/pageFixtures   injects Page Objects + defect evidence
        |
      pages/*.ts            locators and actions only
        |
      tests/**/*.spec.ts    assertions via check()
        |
  utils/ (defect, AI, evidence, accessibility, data)
        |
  reporters: list | html | junit | custom dashboard | allure
```

### 3.1 Configuration: two classes of values

A deliberate split, and the reason the pipeline cannot silently test the wrong tenant:

- **Platform values** — `PLATFORM_URL`, platform admin credentials, base domain, standard role password. Fixed, so they are safe to keep in a Jenkins credential file.
- **Tenant values** — `WEB_APP_URL`, tenant Admin and all five role logins. These change on **every** run because a new university is provisioned each time.

Provisioning writes the tenant values into `.env`. They are never pinned in CI credentials, and `scripts/ci-blank-tenant.mjs` clears stale ones before every run so a build never tests the previous run's university.

### 3.2 Projects

`playwright.config.ts` defines named projects rather than relying on `--browser`:

`setup`, `first-login`, `api`, `workflow-api`, `db`, `testcases-api`, `testcases-db`, `platform`, `testcases`, `matrix`, `matrix-evaluate`, `chromium`, `workflow`.

Tags (`@smoke`, `@sanity`, `@regression`, `@master`, `@web`, `@datadriven`) combine with projects so CI can select a suite without duplicating specs.

### 3.3 Page Object Model

One class per screen in `pages/`. Locators and actions only — no assertions inside page objects. Locator priority is `getByRole` → `getByLabel` → `getByText` → `getByPlaceholder` → `getByTestId` → CSS. No XPath, no `nth-child`, no generated class chains.

### 3.4 Fixtures

`fixtures/pageFixtures.ts` extends the base `test` so a spec receives ready-built Page Objects (`loginPage`, `shellPage`, `platformAdminPage`, `evaluationDeskPage`, …) bound to the current `page`. It also registers an **auto** fixture that publishes the active page, which is what makes defect evidence possible (section 5.2).

---

## 4. Test design techniques

| Technique | Where | Why it matters |
| --- | --- | --- |
| Tag-based selection | spec titles + config | one suite, many run modes |
| Data-driven testing | `testdata/dvs_logindata.{json,csv,xlsx}` | same cases, three formats; rows reference env keys, never raw passwords |
| Session reuse (`storageState`) | `tests/auth.setup.ts` | login once, not per test |
| Role matrix coverage | `utils/dvsRoles.ts` | every role verified against its own module inventory |
| Negative / security cases | invalid login, temp-password reuse, evaluation security policy | verifies refusal behaviour, not only happy paths |
| Dependency-ordered waves | `scripts/run-testcases.mjs` | role suites run in producer→consumer order |
| Transfer-based provisioning | `utils/platformBootstrap.ts` | creates a real university per run instead of a fixture |
| Contract validation | `api/schemas/` + AJV | responses checked against 79 generated schemas |
| Accessibility scanning | `utils/accessibility.ts` | axe WCAG 2.1 A/AA mapped to S1–S4 severity |
| Load modelling | `scripts/perf-run.mjs` | baseline / load / stress / spike / soak with p95/p99 budgets |

### 4.1 Why role suites run sequentially, not in parallel

The roles are a dependency chain, not independent suites. Each role's positive cases assert data the previous role created on the same university:

```text
admin         creates programmes, subjects, papers, centre
user-manager  provisions the Scanner Operator account
chairman      registers and nominates the Chief Examiner
chief         accepts, registers Evaluators, allocates work
scanner       captures the packet the allocator waits for
evaluator     marks the allocated assignment
```

Running them in parallel caused the Evaluator to start before the Chief had allocated anything, so those suites could only ever assert refusals and empty states. `scripts/run-testcases.mjs` therefore runs one role per wave, while still isolating each role's reports, logs and defect file so output never interleaves.

---

## 5. Defect discipline — the core differentiator

Most suites fail on the first assertion and stop. That hides the rest of the role and produces one stack trace instead of a defect list. This framework does the opposite.

### 5.1 `check()` — a defect does not stop the suite

`utils/defectLog.ts` exposes `check(testCase, defect, body)`:

- **Pass** → the case is recorded as passed in the case ledger.
- **Fail** → evidence captured, AI triage attached, a defect appended to `docs/BUG_DVS.md`, and the suite **continues** to the next case.

Result: one run reports every broken case, not just the first.

Defects are deduplicated on *title + role + test case ID*, so reruns do not inflate the log.

### 5.2 Evidence is captured at defect time

A recorded defect leaves the Playwright test **passing**, so Playwright discards its own screenshots and video. The framework therefore captures evidence itself, at the moment the defect is recorded, into `test-results/evidence/<caseId>/`:

- `screenshot.png` — page state
- `page.html` — DOM, so the state is replayable offline
- `video.webm` — recording (copied via a `video-queue.jsonl` handshake, because Playwright finalises a recording only at test end)
- `trace.zip` — Playwright trace when available
- `defect.txt` — case id, outcome, assertion
- `ai-triage.json` — the triage reading

**API-only defects have no page**, so a text file would not be proof. `renderApiReceipt()` renders the request, status, headers and body into an HTML card, screenshots it with a headless Chromium, and records a short video. An API defect therefore has the same visual evidence a UI defect would.

### 5.3 AI triage is advisory, never authoritative

`utils/aiTriage.ts` classifies each failure as one of: `product-defect`, `test-defect`, `environment`, `data`, `timing`, `unknown`, plus one concrete next step.

Two modes:

- **Remote model** when `DVS_AI_API_KEY` is set (any OpenAI-compatible endpoint — OpenAI, Azure, OpenRouter, Groq, local Ollama).
- **Local evidence rules** otherwise: deterministic regex classifiers for connection errors, locator failures, timeouts, duplicate/missing data, assertion mismatches.

The reading is written into the evidence folder, the Playwright/Allure reports (as an annotation + JSON attachment) and the defect record. It **never changes a verdict**. Its purpose is stated plainly in the code: so a blocked network or a test mistake is not filed as a product bug.

### 5.4 Defect review before mailing

`scripts/review-defects.mjs` runs before any defect mail. A defect is verified against its own evidence **before** it is called a bug. This ordering is deliberate: the mail should not list an environment failure as a product defect.

---

## 6. Guarding against false green builds

This was a real failure mode and is now explicitly designed against. Because every spec guards itself with `test.skip(...)` when its environment is absent, a blank `.env` makes the whole suite skip, Playwright exits `0`, and the build looks green while nothing ran.

Three guards:

| Script | When it runs | What it prevents |
| --- | --- | --- |
| `scripts/ci-preflight.mjs` | before Playwright | missing platform / tenant / DB keys — fails with the exact missing key names and the fix |
| `scripts/ci-blank-tenant.mjs` | before provisioning | a stale tenant URL from a previous run being tested |
| `scripts/ci-assert-ran.mjs` | after the run | zero executed cases, or every case self-skipped |

`ci-preflight.mjs` understands the two-stage config: it validates **platform** keys before provisioning and **tenant** keys after it.

---

## 7. Reporting

One run produces five outputs, each for a different audience:

| Format | Audience | Location |
| --- | --- | --- |
| List (console) | operator | live |
| Playwright HTML | tester | `reports/index.html` |
| JUnit XML | Jenkins (`junit` step) | `reports/results.xml` |
| Custom HTML dashboard | management / presentation | `custom-report/index.html` |
| Allure | detailed review | `allure-results/` → `allure-report/` |

Plus durable exports under `docs/reports/`:

- `testcases-summary.html` — role-by-role dashboard with a green tick or the exact failure reason for **every** case
- `testcase-coverage.md/.json` — documented vs executable coverage
- `testcase-pending.csv` — the automation backlog
- `defects/<role>.md` — this run's defects per role, merged into `docs/BUG_DVS.md`
- `performance.md` — p50/p95/p99 against budget
- `workflow-summary.html` — milestone checklist from university creation to Admin report

Mail: defects are mailed with their AI suggestions, and a build summary with real JUnit counts (passed / failed / skipped) goes out on both success and failure — a regression run is exactly when the team needs the mail.

---

## 8. CI/CD

### 8.1 Jenkins (`Jenkinsfile`)

Declarative pipeline for Windows agents, parameterised by suite, browser, mode, and provisioning flags.

```text
1. Checkout
2. npm ci
3. Install Playwright browser
4. Seed .env from the platform credential, blank stale tenant values, preflight
5. Provision a new university (+ role accounts via the API workflow)
6. Run the selected suite
Post: archive artefacts, publish reports, assert tests actually ran,
      review defects, mail defects, mail build summary
```

The pipeline is written to be honest: it fails the build if provisioning wrote nothing, and fails if no case executed.

### 8.2 Docker

`Dockerfile` is pinned to the same Playwright version as `package-lock.json` (bundled browsers must match `@playwright/test` or Chromium cannot launch). `docker-entrypoint.sh` dispatches by suite name (`all`, `smoke`, `api`, `perf`, `ai-triage`) or passes through any `npx` / `npm` / `node` command.

```bash
docker compose run --rm playwright-tests smoke
docker compose run --rm playwright-tests perf
```

### 8.3 GitHub Actions

`.github/workflows/playwright.yml` — checkout, `npm ci`, install browsers, `npm run typecheck`, run tests, upload `reports/`.

---

## 9. How to run

| Goal | Command |
| --- | --- |
| Type check | `npm run typecheck` |
| All tests | `npm test` |
| Smoke / sanity / regression | `npm run test:smoke` / `test:sanity` / `test:regression` |
| Web only | `npm run test:web` |
| API only | `npm run test:api` |
| DB only | `npm run test:db` |
| Provision a university (headed) | `npm run test:platform` |
| Full role workflow | `npm run workflow:all` |
| All per-role cases + summary | `npm run testcases` |
| One role | `npm run testcases -- --role=evaluator` |
| Performance baseline | `npm run perf` |
| Review / mail defects | `npm run bugs:review` / `npm run bugs:mail` |
| Coverage | `npm run testcases:coverage` |
| Open reports | `npm run report` / `npm run allure:generate` |

---

## 10. Why these choices were made

Every entry below states what the alternative was and why it lost.

### 10.1 Why Playwright

**Chosen because** one tool covers the three layers this product needs: browser automation, a request context for API calls, and multi-project execution. It also provides the three things the defect story depends on — `storageState` (login once), `trace` (replayable evidence) and video/tracing hooks that can be copied mid-test.

**Rejected:** Selenium (no built-in request context, more plumbing for traces/video) and Cypress (browser-session limits make multi-tenant and API-layer work awkward, and no true multi-project model).

### 10.2 Why TypeScript

**Chosen because** Page Objects and fixtures are shared by 33 specs. Types make a renamed locator or a changed Page Object signature a compile error instead of a runtime failure at 2 a.m. `npm run typecheck` (`tsc --noEmit`) is part of CI for this reason.

**Rejected:** plain JavaScript — cheaper to start, but the fixture/page-object surface grows large enough that untyped mistakes dominate debugging time.

### 10.3 Why Page Object Model

**Chosen because** the product UI changes far more often than the test intent. With locators isolated in `pages/`, a UI rename touches one file rather than every spec that used that control.

**Rejected:** locators inline in specs — faster to write the first test, but every UI change becomes a sweep across the suite.

### 10.4 Why custom fixtures

**Chosen because** fixtures remove construction noise from specs and are the only place where cross-cutting behaviour can be attached once. The auto `evidencePage` fixture exists **only** because of this: it publishes the active page to the defect layer without a single spec knowing about it.

**Rejected:** `beforeEach` hooks or manual `new LoginPage(page)` in each spec — both repeat code and neither gives a clean hook for automatic evidence capture.

### 10.5 Why `storageState` session reuse

**Chosen because** logging in before every test multiplies run time and adds flakiness to steps that are not what the test is about. One Admin login, persisted to `playwright/.auth/admin.json`, removed from all 33 specs. The file is gitignored because it holds live session secrets, and specs fall back to an in-test login when it is absent.

**Rejected:** login per test — correct but slow and noisy; a failed login inside an unrelated test looks like a product failure.

### 10.6 Why tags **and** named projects

**Chosen because** they answer different questions. Tags answer *"what business area"* (`@smoke`, `@regression`, `@master`). Projects answer *"how does it execute"* (`chromium`, `api`, `db`, `first-login`, `workflow-api`).

This caused a concrete problem that shaped the implementation: tags span several projects, so selecting one project resolves to zero tests. The pipeline therefore lists every non-headed project (`--project=chromium --project=workflow-api --project=api --project=db --project=first-login`) and greps the tag, instead of using `--browser`, which the named-project config rejects outright.

### 10.7 Why data-driven tests

**Chosen because** login and validation cases differ only by input rows, not by logic. Rows live in JSON, CSV and XLSX so the same cases can be reviewed by a tester (XLSX), diffed in Git (JSON), or exported (CSV). Rows reference environment keys (`emailEnvKey`, `passwordEnvKey`) rather than storing passwords, so no credential ever lands in test data.

**Rejected:** one test per row — unmaintainable at this volume; and hard-coded credentials — a security rule in this repository.

### 10.8 Why `check()` instead of letting assertions fail

**Chosen because** a role suite has dozens of independent cases. A hard failure reports the first one and discards the rest, so a single run under-reports. `check()` records the defect and continues, which is why one run can produce a complete defect list for a role.

**Rejected:** plain `expect()` — simpler, but the run stops early and the tester needs several re-runs to see the full picture. The trade-off is deliberate and documented: `check()` leaves the test passing, which is why the framework must capture its own evidence (§10.9).

### 10.9 Why the framework captures its own evidence

**Chosen because** of the trade-off above. Playwright only keeps screenshots and video for a *failing* test; a defect recorded through `check()` leaves the test passing, so Playwright discards them. Capturing at defect time is the only way to have proof for a defect that did not fail the test.

The video handshake (`video-queue.jsonl`) exists for the same reason: Playwright finalises a recording only when the test ends, but the defect is recorded mid-test, so the request is queued and the reporter copies the finished file in at test end.

**For API-only suites** there is no page at all, so a text file would not be proof. `renderApiReceipt()` renders the server's response into an HTML card and screenshots it with a headless Chromium, with a short recording. This keeps the evidence standard identical across layers.

### 10.10 Why AI triage is advisory only

**Chosen because** the most common cause of a "bug" is not a bug — it is a blocked network, a stale selector or bad test data. Triage labels the failure and names one next step, so the reviewer opens a record that already says *"environment, medium confidence"* instead of a raw stack trace.

It is explicitly **not** allowed to change a verdict. A model that could fail a build or confirm a bug would make the suite non-deterministic and let a hallucination create a defect. Hence: annotation only, then `review-defects.mjs` decides before anything is mailed.

**Local fallback rules** exist so the feature works with no API key and no network — the pipeline is never dependent on an external service to produce a defect report.

### 10.11 Why AJV schemas

**Chosen because** with 79 endpoints across six roles, hand-written field assertions do not scale and drift. Schemas generated from real responses let one spec validate an entire payload contract. The honest limitation is stated in §11: the schemas describe observed behaviour, not an independent specification.

### 10.12 Why the DB layer is read-only

**Chosen because** the checks run against a live staging university. `DB_READ_ONLY=true` and a SQLite reference snapshot mean verification is impossible to turn into data corruption. The cost is that DB tests can only assert state, not drive transitions — which the API and UI layers already do.

### 10.13 Why we provision a real university per run

**Chosen because** the riskiest part of this product is the handover: create tenant → first login → password set → role accounts. A mocked or pre-seeded tenant would skip exactly the flow most likely to break. Provisioning also explains the two-class config split (§3.1): tenant values are outputs of the run, so they cannot be pinned in a credential.

**Cost accepted:** a slower run and a dependency on the platform console being reachable. `PLATFORM_PROVISION_TIMEOUT_MS` and a preflight that fails when provisioning wrote nothing keep that cost visible rather than silent.

### 10.14 Why role suites run in waves, not parallel

**Chosen because** the roles are a data dependency chain, not independent suites. Parallel execution started the Evaluator before the Chief had allocated work, so those suites could only assert refusals and empty states — green tests proving nothing. One role per wave, plus per-role report/log/defect directories, gives correct ordering without interleaved output.

This is the single most important scheduling decision in the framework, and it came from observing a real, silent failure.

### 10.15 Why axe-core for accessibility

**Chosen because** it is the same engine used by Chrome DevTools and it implements WCAG rules rather than opinion. Findings are mapped to the framework's own severity scale (critical→S1 … minor→S4) and routed through `check()`, so an accessibility break is a defect in the same ledger as a functional one — not a separate PDF nobody reads.

### 10.16 Why a custom load driver

**Chosen because** the load plan must authenticate through the product's real login flow (cookie session, `device_id`, `platform` fields) and must be provably read-only. A generic tool would need that flow reimplemented anyway.

Two design points worth noting:
- **One login shared by all virtual users.** Logout/login is per *account*, not per device, so logging in per virtual user would end the previous session and make the load fight itself.
- **Nearest-rank percentiles** (p50/p95/p99) compared against the budgets in `08-performance-stress-load.csv`, with the verdict written to `performance.md` rather than decided in the console.

**Rejected:** k6/JMeter — extra runtime and infrastructure for a read-only HTTP loop that Node already does, and no reuse of the project's session semantics.

### 10.17 Why five reporters

**Chosen because** each audience consumes results differently: console for the operator, JUnit for Jenkins gating, Playwright HTML for a tester debugging a failure, the custom dashboard for a presentation, Allure for detailed review. They all come free from one run, so the marginal cost is zero.

One implementation detail is preserved deliberately: `allure-playwright` v3 reads `resultsDir`, and the previous `outputFolder` key was **silently ignored**, so every run wrote to the default folder. That is why the config carries the working key with a comment.

### 10.18 Why three CI guards

**Chosen because** this framework's skip guards create a specific hazard: blank `.env` → every spec self-skips → Playwright exits `0` → green build with zero verification. That is a false pass, which is worse than a failure.

The guards are split by timing because they answer different questions:

| Guard | Question | Timing |
| --- | --- | --- |
| `ci-preflight.mjs` | Is the configuration present? | before Playwright, so the build fails fast with the missing key names |
| `ci-blank-tenant.mjs` | Is this run's tenant actually this run's? | before provisioning, so a stale URL is never tested |
| `ci-assert-ran.mjs` | Did anything actually execute? | after the run, from JUnit counts |

**Rejected:** trusting the exit code — the exit code is exactly what lies in this scenario.

### 10.19 Why Docker

**Chosen because** Playwright needs browser binaries that match `@playwright/test` exactly; a mismatch means Chromium cannot launch. Pinning the base image to the same version as `package-lock.json` removes a whole class of "works on my machine" failures, and the entrypoint dispatch keeps suite selection identical to local use.

Note `--with-deps` is intentionally **not** used in the Jenkins stage: it installs OS libraries and is not wanted on a Windows agent.

### 10.20 Why the plain `mail` step and not `emailext`

**Chosen because** it works. The Extended E-mail Notification config kept reverting to SSL on the STARTTLS port, so mail failed silently. The plain mailer is configured correctly and its test e-mail delivers, so the build summary uses `mail` while the richer defect mails go through `nodemailer` scripts where HTML control matters.

The summary is sent on **failure as well as success**: a regression run that breaks is exactly when the team needs the mail, so it cannot live in the `success` block.

---

## 10.21 Design decisions in one line each

1. **Skip guards + CI asserts.** Specs skip themselves when unconfigured (easy local runs); CI asserts execution actually happened (green means something). Both halves are required.
2. **Provision, don't mock.** Real university per run, so the handover and first-login flow is genuinely exercised.
3. **Defect over failure.** A failing assertion records a defect and continues, so one run reports the whole role.
4. **Evidence at defect time.** Because `check()` lets the test pass, the framework captures its own proof.
5. **AI advisory, review mandatory.** Triage annotates; a separate review step decides.
6. **Transparent coverage.** 1,073 documented, 397 covered, 543 pending in a CSV. The gap is published, not implied.
7. **Tenant config is never pinned.** Fixed platform values live in a credential; per-university values are provisioned and blanked per run.

---

## 11. Known limitations

- **Coverage is 37%** of documented cases. The pending backlog (`testcase-pending.csv`) is the roadmap.
- **Human-in-the-loop steps.** Face enrollment and camera checks require a real person; those specs are headed and gated by `FACE_ENROLLMENT_TIMEOUT_MS`.
- **Performance cases are scaled.** Stress/soak volumes are reduced for the staging tenant; full-volume runs need an isolated environment.
- **Chromium only.** Every project derives from `devices["Desktop Chrome"]`; firefox/webkit are installable but unused.
- **Contract schemas are generated from observed responses**, so they describe current behaviour, not an independent specification.

---

## 12. Summary for review

The framework covers web, API and DB layers of a multi-tenant evaluation system, provisions real tenants per run, and treats defect reporting as a first-class concern: every recorded defect carries screenshot, DOM, recording, trace and an advisory AI reading, and is verified before it is mailed.

Its stronger claim is not test count — it is **honesty**: the pipeline fails when nothing ran, the coverage gap is published, and a defect is distinguished from an environment or test problem before it is reported.
