# Playwright Test Framework Guide

Audience: new testers, reviewers, managers.
Purpose: explain what this framework is, what technology it uses, how a test run works, what features it includes, and why the team needs it.

---

## 1. What this framework is

This is a **Playwright + TypeScript test automation framework** for testing a web application at three layers:

- **Web UI** - screens, forms, role workspaces, browser behaviour.
- **API** - request and response contracts, permissions, business workflow.
- **Database** - saved state after a workflow.

The current repository also contains a real implementation for the **Digital Evaluation System (DVS / ADMIEZO)**. That implementation is the working example: a platform administrator creates a university, the university administrator configures the evaluation setup, and six roles carry one paper through scanning, evaluation, moderation and final reporting.

The framework is not only a folder of tests. It is a working system for:

1. Running tests across UI, API and database layers.
2. Recording failures as defects without stopping the whole run.
3. Capturing visual evidence for each defect.
4. Separating a real product bug from a test problem or environment failure.
5. Producing reports that a tester, manager, Jenkins job and reviewer can all read.
6. Measuring which documented test cases are actually automated.

Current size:

| Item | Count |
| --- | ---: |
| Page Object classes | 10 |
| Playwright spec files | 50 |
| Shared utility modules | 28 |
| Automation scripts | 30 |
| API JSON schemas | 79 |
| Documented test-case CSV files | 8 |
| Documented test cases | 1,073 |
| Covered by an executable spec | 1,073 (100% at the time of writing) |

---

## 2. Why Use This Framework

### 2.1 The problem without a framework

A tester can test a web application manually, or write a few raw automation scripts. Both work for a small demo. Both fail when the product becomes large.

| Problem | Manual testing | Raw scripts | This framework |
| --- | --- | --- | --- |
| Repeat every release | Slow, tiring, inconsistent | Fast once, then hard to maintain | One command repeats the same checks |
| Cover many roles | Limited by time | Scripts drift apart | Role suites and shared helpers |
| Check UI, API and DB together | Separate manual work | Separate scripts, duplicated login | One workflow can verify all three |
| Prove a failure | Screenshot taken by hand | Console log only | Screenshot, DOM, video, trace, API receipt |
| Know what actually ran | Trust the tester | Exit code can lie | CI guards and case-level result ledger |
| Separate bug from test mistake | Experience only | No standard | Triage and evidence review before filing |
| Report to management | Written summary | Raw logs | HTML dashboard, JUnit, Allure, CSV/Excel |
| Reuse on another project | Start again | Copy and rewrite | Portable core plus a thin project layer |

### 2.2 Business reasons

- **Speed:** one command runs hundreds of checks.
- **Consistency:** the same test produces the same steps every time.
- **Early feedback:** a regression is found before release, not by a user.
- **Proof:** every defect carries evidence that another person can open.
- **Lower long-term cost:** login, reporting, evidence and CI logic are written once and reused.
- **Scale:** the suite covers seven roles, 1,073 documented cases, multi-tenant provisioning and non-functional checks.
- **Honesty:** the pipeline fails when nothing ran, and the automation gap is published instead of hidden.
- **Team knowledge:** a new tester learns one framework, not one separate script collection per project.

### 2.3 Why not just Playwright alone?

Playwright is the engine, not the whole framework. Playwright gives browser control, API requests, projects, traces and reports. This repository adds the parts a real team needs around it:

- Page Object structure.
- Shared login and session reuse.
- Role-based data setup.
- Defect recording that does not stop the run.
- Evidence capture at the exact moment of failure.
- Coverage measurement against documented cases.
- CI guards, Docker and Jenkins integration.
- Read-only database checks.
- Load, accessibility and multi-tenant runs.

---

## 3. Technology included

| Technology | What it does here | Main files |
| --- | --- | --- |
| **Node.js** | Runs Playwright, scripts and report tools | `package.json`, `scripts/` |
| **TypeScript** | Typed Page Objects, fixtures, helpers and specs | `tsconfig.json`, `pages/`, `utils/`, `tests/` |
| **Playwright Test** | Browser automation, API requests, projects, tags, traces | `playwright.config.ts`, all specs |
| **Playwright APIRequestContext** | Logs in and calls the application API | `utils/apiClient.ts`, `tests/api/` |
| **AJV** | Validates JSON responses against saved schemas | `api/schemas/`, `utils/apiClient.ts` |
| **dotenv** | Reads environment values such as URLs and credentials | `.env`, `playwright.config.ts` |
| **node:sqlite** | Read-only checks against a reference SQLite snapshot | `utils/dbClient.ts` |
| **pg** | Read-only PostgreSQL checks when a real DB is configured | `utils/dbClient.ts` |
| **csv-parse** | Reads test-case CSV files and coverage data | `scripts/testcase-coverage.mjs` |
| **xlsx** | Builds the test-case workbook and evaluation result spreadsheets | `scripts/build-testcase-workbook.mjs`, `utils/reportArtifact.ts` |
| **allure-playwright** | Detailed Allure report | `playwright.config.ts` |
| **@axe-core/playwright** | Accessibility scans using WCAG rules | `utils/accessibility.ts`, `tests/web/accessibility/` |
| **nodemailer** | Sends defect and build-summary mail | `scripts/mail-bug-report.mjs`, `scripts/notify-bugs.mjs` |
| **Docker** | Reproducible browser and test environment | `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` |
| **Jenkins** | CI pipeline for provision, run, publish and mail | `Jenkinsfile` |
| **GitHub Actions** | Secondary CI workflow | `.github/workflows/playwright.yml` |

The exact package versions are in `package.json` and `package-lock.json`.

---

## 4. How the framework works

### 4.1 High-level flow

```text
.env + playwright.config.ts
        |
        v
Named Playwright projects
(setup, api, db, testcases, platform, workflow, ...)
        |
        v
Custom fixtures inject Page Objects and evidence helpers
        |
        v
Specs perform actions and assertions
        |
        v
check() records pass/fail per documented case
        |
        +--> pass: case result written as green
        |
        +--> fail: evidence captured, triage added, defect appended,
                   suite continues to the next case
        |
        v
Reporters and scripts produce HTML, JUnit, Allure,
case ledger, coverage, pending backlog and defect mail
```

### 4.2 What happens in one run

1. **Read configuration.** `dotenv` loads the platform URL, tenant URL, credentials and database settings.
2. **Select a project.** `playwright.config.ts` chooses only the relevant tests, such as `testcases`, `testcases-api`, `db`, `platform` or `workflow`.
3. **Log in once.** `tests/auth.setup.ts` stores a reusable browser session where appropriate; role suites log in with their own role credentials.
4. **Build pages and helpers.** Fixtures create Page Objects bound to the current browser page. API and DB helpers are imported directly by specs.
5. **Run the case.** A spec performs the scenario and uses `expect()` inside `check()` or `runCase()`.
6. **Record the result.** The case result ledger stores every case as passed or failed, with the failure reason.
7. **Capture evidence on failure.** Screenshot, DOM HTML, recording, trace, API receipt and triage are written under `test-results/evidence/<case>/`.
8. **Continue.** `check()` records the defect and lets the suite continue, so one run reports the whole role instead of stopping at the first failure.
9. **Report.** Playwright HTML, JUnit, Allure, custom dashboard and per-case summary are generated.
10. **Check integrity.** CI scripts preflight configuration, clear stale tenant values, and assert that tests actually ran.

### 4.3 The role dependency chain

The role suites are not independent. Each role creates data that the next role needs:

```text
Platform Admin  -> creates a university and handover
Admin           -> configures programmes, papers, centre, users
User Manager    -> provisions the Scanner Operator
Chairman        -> registers and nominates the Chief Examiner
Chief           -> accepts, registers evaluators, allocates work
Scanner Operator-> captures and submits the paper packet
Evaluator       -> marks, submits and reports
Chief           -> moderates
Chairman        -> forwards the report
Admin           -> receives the final result
```

Because of this dependency, `scripts/run-testcases.mjs` runs one role per wave instead of running every role in parallel. Running all roles together produced empty lists and false refusals because the consumer started before the producer finished.

### 4.4 Why real tenant data is used

The framework provisions a real university for the workflow. It does not seed a fake tenant by hand, because the riskiest part of this product is the handover:

- platform create,
- temporary password,
- first login,
- permanent password,
- role accounts,
- tenant URL.

A mocked tenant would skip exactly that risk. The cost is that a run is slower and depends on the platform being reachable. The framework keeps that cost visible with preflight checks and provisioning timeouts.

---

## 5. Features included

| Feature | What it gives the team |
| --- | --- |
| **Multi-layer testing** | Web UI, API and DB checks in one framework. |
| **Page Object Model** | Screen locators live in one class, so a UI rename touches one file. |
| **Custom fixtures** | Specs receive ready-made Page Objects and evidence helpers. |
| **Session reuse** | Admin login is stored and reused instead of logging in for every test. |
| **Role suites** | Separate suites for Platform Admin, Admin, Chairman, Chief Examiner, Evaluator, Scanner Operator and User Manager. |
| **Named projects** | A suite is selected by execution shape, not by one giant test file. |
| **Tags** | `@smoke`, `@sanity`, `@regression`, `@master`, `@testcase`, `@api`, `@db` select business areas. |
| **Data-driven tests** | Login rows exist as JSON, CSV and XLSX without storing passwords in test data. |
| **API contract checks** | 79 JSON schemas validate real responses with AJV. |
| **Database verification** | Read-only SQL checks use SQLite or PostgreSQL; write keywords are blocked. |
| **Defect-aware checks** | `check()` records a defect and continues instead of stopping the run. |
| **Evidence capture** | Screenshot, DOM, video, trace and API receipt for every recorded defect. |
| **AI triage** | Advisory classification and next step; it never changes the verdict. |
| **Defect review** | A separate review checks evidence before a failure is filed as a product bug. |
| **Multiple reports** | Console, Playwright HTML, JUnit XML, Allure, custom dashboard and per-case summary. |
| **Coverage tracking** | Counts documented cases that are referenced by an executable spec and writes the backlog. |
| **Test-case workbook** | Combined Excel workbook plus per-role CSV files. |
| **Accessibility** | axe-core WCAG 2.1 A/AA scan routed into the same defect ledger. |
| **Performance driver** | Baseline, load, stress, spike and soak scenarios with p50/p95/p99 budgets. |
| **Multi-tenant matrix** | Provisions and drives many universities with isolated output folders. |
| **Human-in-the-loop support** | Headed browser waits for real camera, face and hardware steps instead of faking them. |
| **CI guards** | Preflight, stale-tenant clearing, assert-ran and result counting prevent false green builds. |
| **Docker and CI** | Reproducible local/CI execution and Jenkins publishing. |
| **Result exports** | Evaluation results as HTML, JSON, CSV and Excel for sharing. |
| **Role isolation** | Each role has its own report, log, defect file and failure media. |

---

## 6. Test layers in detail

### 6.1 Web UI layer

Used for:

- sign-in and session behaviour,
- role workspaces and navigation,
- forms and validation messages,
- evaluation, moderation and scanner screens,
- accessibility scans.

Design rules:

- One Page Object per screen in `pages/`.
- Page Objects hold locators and actions, not assertions.
- Locators prefer `getByRole`, then label, text, placeholder, test id, CSS.
- No XPath, no fragile generated class chains.
- Specs import `test` and `expect` from `fixtures/pageFixtures`, so Page Objects are injected.

### 6.2 API layer

Used for:

- authentication and session checks,
- permission and tenant-isolation checks,
- creating setup data faster than the UI,
- full role workflow without a browser,
- contract validation with JSON schemas.

Design rules:

- Route constants and route builders live in `api/endpoints/`.
- `utils/apiClient.ts` performs login, CSRF handling and authenticated requests.
- Responses are validated with AJV against `api/schemas/*.json`.
- API-only defects get an HTML API receipt rendered as visual evidence.

### 6.3 Database layer

Used for:

- proving that a workflow actually saved data,
- checking foreign-key links,
- checking versions, statuses and audit rows,
- verifying the final result after UI or API actions.

Design rules:

- Read-only by design.
- `utils/dbClient.ts` rejects anything that is not `SELECT` or `WITH`.
- Write keywords are blocked.
- SQLite uses a reference snapshot; PostgreSQL is supported with `pg`.
- DB tests assert state; they do not drive the workflow.

### 6.4 Non-functional layer

| Area | Tool or script | What it checks |
| --- | --- | --- |
| Accessibility | axe-core | WCAG 2.1 A/AA violations mapped to S1-S4 |
| Performance | `scripts/perf-run.mjs` | baseline, load, stress, spike and soak with p95/p99 budgets |
| Multi-tenant scale | `scripts/run-university-matrix.mjs` | many universities with isolated reports |
| Recovery / resilience | role suites and DB checks | refusal, retry, conflict, duplicate and timeout behaviour |

---

## 7. Test projects and commands

`playwright.config.ts` defines named projects:

| Project | Purpose |
| --- | --- |
| `setup` | Admin login and stored session |
| `first-login` | Temporary password to permanent password |
| `student-requests` | Student-request import, isolated from other suites |
| `api` | General API specs |
| `workflow-api` | Full API role chain |
| `db` | General read-only database specs |
| `testcases-api` | Per-case API suites |
| `testcases-db` | Per-case database suites |
| `platform` | University provisioning in a headed browser |
| `testcases` | Per-role web test-case suites |
| `matrix` | Multi-university runner |
| `matrix-evaluate` | One university continuation with the live evaluator step |
| `smoke` | Fast read-only smoke checks |
| `chromium` | General web UI specs |
| `workflow` | Live human-in-the-loop end-to-end workflow |

Common commands:

| Goal | Command |
| --- | --- |
| Type check | `npm run typecheck` |
| Run all configured tests | `npm test` |
| Smoke suite | `npm run test:smoke` |
| API suite | `npm run test:api` |
| Database suite | `npm run test:db` |
| Provision a university | `npm run test:platform` |
| Full live workflow | `npm run test:workflow-full` |
| All role test-case suites | `npm run testcases` |
| One role only | `npm run testcases -- --role=evaluator` |
| Recompute coverage | `npm run testcases:coverage` |
| Fail unless every case is covered | `npm run testcases:coverage:strict` |
| Accessibility scan | `npx playwright test --project=chromium tests/web/accessibility/wcag-scan.spec.ts` |
| Performance baseline | `npm run perf` |
| Review defects | `npm run bugs:review` |
| Mail defect report | `npm run bugs:mail` |
| Open Playwright report | `npm run report` |
| Build Allure report | `npm run allure:generate` |

---

## 8. Defect and evidence lifecycle

This is the most important design idea in the framework.

### 8.1 A failure does not stop the suite

A normal Playwright assertion throws and the test stops. In a role suite with dozens of cases, that hides every later failure.

This framework uses `check()` and `runCase()` from `utils/defectLog.ts` and `utils/caseRunner.ts`:

```text
Case passes -> result written as green
Case fails  -> evidence captured
            -> AI triage attached
            -> defect appended to docs/BUG_DVS.md
            -> suite continues to the next case
```

Result: one run reports all broken cases for that role, not only the first one.

### 8.2 Evidence is captured at the moment of failure

Because `check()` lets the test continue, Playwright may not keep its normal failure media. The framework captures its own evidence under `test-results/evidence/<caseId>/`:

| File | Purpose |
| --- | --- |
| `screenshot.png` | What the screen showed |
| `page.html` | DOM snapshot for offline review |
| `video.webm` | Recording of the failure |
| `trace.zip` | Playwright trace when available |
| `defect.txt` | Case, expected result and actual result |
| `ai-triage.json` | Advisory classification and next step |

API-only failures have no page, so the framework renders the request and response into an HTML receipt and captures that as visual proof.

### 8.3 AI triage is advisory

The triage layer classifies a failure as one of:

- product defect,
- test defect,
- environment problem,
- data problem,
- timing problem,
- unknown.

It also suggests one next step. It never changes the test verdict and never files a bug by itself.

It works in two modes:

- Remote model when `DVS_AI_API_KEY` is configured.
- Local rule fallback when no key or no network is available.

The local fallback matters because CI must still produce a useful defect report without calling an external service.

### 8.4 Defects are reviewed before mailing

`scripts/review-defects.mjs` checks each defect against its own evidence before it is called a product bug. This prevents three costly mistakes:

- a blocked network reported as an application defect,
- a stale selector reported as a product defect,
- reused test data reported as a broken feature.

Only reviewed defects are mailed.

---

## 9. Reports produced by a run

One run can produce several outputs, each for a different reader.

| Report | Reader | Location |
| --- | --- | --- |
| Console list | Operator watching the run | terminal |
| Playwright HTML | Tester debugging a failure | `reports/` |
| JUnit XML | Jenkins pass/fail gate | `reports/results.xml` |
| Allure | Detailed review | `allure-report/` |
| Custom HTML dashboard | Management / presentation | `custom-report/` |
| Per-case results page | Tester checking green tick or exact failure | `docs/reports/test-results.html` |
| Test-case summary | Whole role run | `docs/reports/testcases-summary.html` |
| Per-role case results | One role | `docs/reports/testcase-results/<role>.html` |
| Coverage report | Automation progress | `docs/reports/testcase-coverage.md` / `.json` |
| Pending backlog | What is not automated yet | `docs/reports/testcase-pending.csv` |
| Defect log | Bugs found | `docs/BUG_DVS.md` |
| Per-role defect file | One role's defects | `docs/reports/defects/<role>.md` |
| Per-role log | Raw run log | `docs/reports/logs/<role>.log` |
| Performance report | Load result and budgets | `docs/reports/performance.md` |
| Workflow checklist | End-to-end business result | `docs/reports/workflow-summary.html` |
| Evaluation result | Shareable business output | `docs/reports/artifacts/<reportId>/` |
| Excel / CSV result | Spreadsheet export | `docs/reports/` |

The per-case results page is important: every executed case appears with a green tick, or a red cross with the actual failure reason. Aggregate counts alone are not accepted as a result.

---

## 10. How to reuse this framework on another project

The core is portable. A new project replaces the project layer and keeps the defect, evidence, reporting and CI behaviour.

### 10.1 What stays the same

- `utils/` defect, evidence, triage, accessibility, API and DB helpers.
- Reporting and case-result ledger.
- Test-case runner shape.
- CI guards.
- Docker setup.
- Jenkins/GitHub Actions structure.

### 10.2 What changes per project

| Item | Where |
| --- | --- |
| Page Objects | `pages/` |
| Specs | `tests/` |
| Page Object registration | `fixtures/pageFixtures.ts` |
| API routes | `api/endpoints/` |
| API schemas | `api/schemas/` |
| Test data | `testdata/` |
| Documented cases | `docs/testcases/` |
| Auth setup | `tests/auth.setup.ts` |
| Environment values | `.env` |
| Role list, endpoint list, required keys | small arrays at the top of runner and CI scripts |

### 10.3 Steps for a new project

1. Set `.env` with the application URL and admin account.
2. Write Page Objects for the new screens.
3. Register them in the fixtures file.
4. Point the auth setup at the new login flow.
5. Write specs using `check()`.
6. Replace API routes and schemas if API testing is in scope.
7. Update the role names, performance endpoints and preflight keys.
8. Fill the test-case CSV for the new product.
9. Run coverage and the test-case suites.

The result is the same framework, with a different project layer.

---

## 11. Coverage and honest limitations

### 11.1 What coverage means here

`scripts/testcase-coverage.mjs` counts a documented case as covered when its ID is referenced inside an executable Playwright test.

- `docs/testcases/*.csv` is the documented inventory.
- `docs/reports/testcase-pending.csv` is the automation backlog.
- `npm run testcases:coverage:strict` fails if any documented case is not covered.

The current report shows **1,073 of 1,073 cases covered (100%)**. This includes 940 role cases and 133 performance cases.

### 11.2 What 100% does not mean

Coverage proves that a case has an executable spec. It does not always prove that the spec performs every detailed UI step described in the case.

Some newly generated pending role cases run a role-authenticated probe instead of a bespoke assertion for every screen action. Use them as a coverage and smoke layer, not as a replacement for deep case-by-case verification where the business risk is high.

The framework therefore keeps these separate:

- **coverage** - is the case represented by a test?
- **case result** - did that test pass or fail?
- **evidence** - can a reviewer see why it failed?
- **defect review** - is it really a product bug?

### 11.3 Known limitations

| Limitation | Meaning |
| --- | --- |
| Human-in-the-loop steps | Face enrollment, camera and hardware checks need a real person; the run opens a visible browser and waits for the app signal. |
| Performance volume is scaled | Stress and soak profiles are reduced for the staging tenant; full volume needs a dedicated environment. |
| Chromium-focused | Projects use Desktop Chrome; other browsers are not the default target. |
| Contract schemas describe observed responses | They detect drift from current behaviour, not an independent vendor specification. |
| External services can block a run | Platform or tenant unavailable means the test cannot verify the feature; this is reported as environment, not a product bug. |
| Generated coverage cases are shallower | Role probes close the coverage gap but are not a deep manual-equivalent test for every step. |

---

## 12. Summary

This framework exists to make testing **repeatable, fast, evidence-based and honest**.

It uses Playwright and TypeScript to test UI, API and database layers, with Page Objects, fixtures and role-based suites. A real tenant is provisioned so the risky handover and workflow are genuinely exercised. Failures are recorded as defects without stopping the run, every defect gets visual evidence, AI triage is advisory only, and a separate review decides whether a failure is a product bug.

The result is not just a pass/fail number. It is a complete run record:

- what ran,
- what passed,
- what failed,
- why it failed,
- what evidence exists,
- which documented cases are covered,
- and which work is still pending.

That is why the framework is needed: it turns testing from a one-person manual effort into a shared, repeatable quality system.



