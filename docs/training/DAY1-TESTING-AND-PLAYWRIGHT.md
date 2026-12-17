# Day 1 — Testing Basics & Playwright

Audience: junior testers, zero to little automation experience.
Duration: 3 hours taught + tasks for the rest of the day.
Goal: by end of day a junior can read a requirement, write a test case, report a defect, and automate a simple flow in Playwright without help.

---

## Session plan

| Time | Block | Outcome |
| --- | --- | --- |
| 00:00 – 00:10 | Welcome and ground rules | Everyone can run the demo app |
| 00:10 – 00:45 | Testing fundamentals | Explain why we test, what a good test case is |
| 00:45 – 01:00 | Defects and evidence | Write a defect another person can reproduce |
| 01:00 – 01:10 | Break | — |
| 01:10 – 02:10 | Playwright fundamentals | Write, run and debug a browser test |
| 02:10 – 02:40 | Live demo on the Marks Portal | See a real bug caught by a test |
| 02:40 – 03:00 | Task briefing and Q&A | Everyone knows what to submit |

Teaching rule for the day: every concept gets one sentence of theory and one live example. No slide is read aloud.

---

## Part 1 — What testing is

Testing is the process of finding the difference between what the product does and what it should do. A tester does not prove the product works; a tester finds the places where it does not.

Key vocabulary, say these out loud once and use them all day:

| Term | Meaning | Example |
| --- | --- | --- |
| Error | A human mistake | Developer typed `>` instead of `>=` |
| Defect | The wrong code or document produced by the error | Marks above 50 collapse to 0 |
| Failure | The visible wrong behaviour | Total shows 0 for 60/70/80 |
| Verification | Are we building the product right | Does the button save |
| Validation | Are we building the right product | Does the user need this button |

### Why we test

- Find defects early. A bug found in requirements costs minutes; the same bug in production costs a release.
- Protect the user. Wrong marks, wrong money, wrong permissions are real harm.
- Protect change. Tests are the safety net that lets developers refactor.
- Give evidence. A test result is proof, not an opinion.

### The test pyramid

- Unit tests — one function, milliseconds, written by developers.
- API and integration tests — the contract between services, seconds, cheap and stable.
- UI and end-to-end tests — the full user journey, minutes, expensive and fragile.

Rule: push every check as low in the pyramid as it can go. A rule that can be checked through the API should not be checked through 12 clicks. Keep a small, high-value UI suite for the journeys a user actually performs.

### Test levels and types

| Type | Question it answers |
| --- | --- |
| Smoke | Does the build open at all |
| Sanity | Does this specific fix work |
| Functional | Does the feature do what the requirement says |
| Regression | Did the new change break something old |
| Integration | Do two systems talk correctly |
| End-to-end | Does the full journey complete |
| API | Do the endpoints accept, reject and return the right data |
| UI and usability | Can a human use it without confusion |
| Accessibility | Can a screen reader and keyboard user use it |
| Performance | Is it fast enough under load |
| Security | Can a user reach data they should not |

### Black box and white box

Black box: test through the interface, no knowledge of the code. This is what a manual or UI automation tester does.
White box: test with knowledge of the code, branches and queries. This is what API, database and unit tests often do.

Both are needed. Black box finds what the user sees. White box finds what the user would have seen.

### Static and dynamic testing

Static: review the requirement, the design, the code, the test data. No execution.
Dynamic: run the product and observe.

A junior who only runs the product will miss half the defects. Read the requirement first.

---

## Part 2 — Writing a test case

A test case is a set of steps with expected results that any other person can execute the same way.

Required fields:

| Field | What to write | Bad example | Good example |
| --- | --- | --- | --- |
| ID | Stable, unique | test1 | TC-MARKS-004 |
| Title | Behaviour, not steps | Test marks | Total equals sum when all marks are valid |
| Precondition | State before the test | none | Marks Portal open, all fields empty |
| Test data | Exact values | some marks | 60, 70, 80 |
| Steps | Numbered, one action each | enter data and click | 1. Type 60 in Paper 1 |
| Expected | Observable result | works | Total shows 210 |
| Actual | Filled during execution | — | Total shows 0 |
| Status | Pass or Fail or Blocked or Not run | — | Fail |
| Priority | How soon to fix | High | High |

Rules that separate a professional from a beginner:

- One behaviour per case. Four checks in one case hide which one failed.
- Expected result must be observable. "Saved correctly" is not observable. "Row with ID 12 appears in the table" is.
- Use concrete data, never "valid data" or "some value".
- Cover positive, negative and boundary. The bug usually lives at the boundary.
- Write the case so a stranger can run it. If it needs your memory, it is not a test case.

### Positive, negative, boundary

For a field accepting marks 0 to 100:

- Positive: 0, 50, 100, 60/70/80.
- Negative: -1, 101, "abc", empty, 50.5 if decimals are not allowed.
- Boundary: 0, 1, 49, 50, 51, 99, 100. Boundaries are where developers write `>` when they meant `>=`.

### Coverage is a question, not a number

Ask: which requirement line has no test? Which input class has no test? Which role has no test? A coverage percentage without that conversation is decoration.

---

## Part 3 — Reporting a defect

A defect report is a request for a fix. If the developer cannot reproduce it, the report failed.

Fields:

| Field | Meaning |
| --- | --- |
| Title | One line: what is wrong, where, under what condition |
| Environment | URL, browser, build, tenant, account role |
| Preconditions | Data and state needed |
| Steps | Numbered, minimal, exact |
| Expected | What the requirement says |
| Actual | What the product did |
| Evidence | Screenshot, video, trace, network log, request and response |
| Severity | How much damage the defect does |
| Priority | How soon it must be fixed |
| Reproducibility | Always, sometimes, once, with frequency |

### Severity versus priority

Severity is technical impact. Priority is business order of work.

- High severity, high priority: marks total is wrong for every student.
- High severity, low priority: crash on an old browser nobody uses.
- Low severity, high priority: university name misspelled on the login page before a demo.
- Low severity, low priority: spelling mistake in a hidden tooltip.

Severity is decided by the tester. Priority is decided by the product owner. Never let a developer downgrade severity to close a bug.

A good title: "Marks Portal: total shows 0 when any mark is above 50". A bad title: "calculation issue".

Evidence standard: a screenshot shows the symptom, a video or trace shows how it happened, a log shows why. Attach all three when the product is not on your machine.

---

## Part 4 — Software testing life cycle

1. Requirement analysis — read, question, list what is testable.
2. Test planning — scope, risk, environments, data, schedule.
3. Test case design — write cases, review them with the developer.
4. Environment setup — data, accounts, builds, access.
5. Execution — run, log actual results, raise defects.
6. Defect tracking — retest fixed bugs, close or reopen.
7. Closure — report results, coverage, open risks, lessons.

Entry criteria for execution: build deployed, requirement agreed, test data ready, environment reachable.
Exit criteria: planned cases executed, no open blocker or critical defect, coverage reviewed, results reported.

If entry criteria are not met, say so. Executing on a broken environment produces noise, not results.

### Shift left

The cheapest defect is the one found in the requirement. Testers join requirement and design reviews, write cases before code exists, and ask "how will we know this works" while the feature is still a sentence.

### What automation is for

Automation does not replace testing. Automation replaces repetition.

- Automate: stable, repeated checks — smoke, regression, API contract, data validation.
- Do not automate first: new screens still changing daily, one-off exploratory checks, visual judgement, usability feel.

A flaky automated test is worse than no test, because the team stops trusting red.

---

## Part 5 — Playwright fundamentals

Playwright is a browser automation library from Microsoft. It drives Chromium, Firefox and WebKit with one API, in TypeScript, JavaScript, Python, Java or .NET.

What matters for a junior:

- It waits automatically. You do not add sleeps.
- It checks the page the way a user does, using roles and labels.
- Every test gets a fresh browser context. Tests do not leak into each other.
- It records traces, so a failure can be replayed step by step.
- It tests API endpoints with the same runner, without a browser.

### Install and first run

```bash
npm init playwright@latest
npx playwright install
npx playwright test
npx playwright test --ui
npx playwright show-report
```

### Anatomy of a test

```ts
import { test, expect } from "@playwright/test";

test("total equals the sum of three valid marks", async ({ page }) => {
  await page.goto("http://localhost:8089");
  await page.getByLabel("Paper 1").fill("60");
  await page.getByLabel("Paper 2").fill("70");
  await page.getByLabel("Paper 3").fill("80");
  await page.getByRole("button", { name: "Calculate total" }).click();
  await expect(page.getByTestId("total")).toHaveText("210");
});
```

Read the test as a sentence: open the page, type three marks, click the button, expect the total. If a test cannot be read as a sentence, the test is too clever.

### Locators — the most important skill

Playwright locators describe how to find an element, and re-find it at every action. Priority order:

| Priority | Locator | Use when |
| --- | --- | --- |
| 1 | getByRole | Buttons, links, headings, inputs with a role |
| 2 | getByLabel | Form fields with a label |
| 3 | getByPlaceholder | Fields with only a placeholder |
| 4 | getByText | Static text the user reads |
| 5 | getByTestId | No accessible name exists; agreed test id |
| 6 | CSS or XPath | Last resort, and never positional |

Bad: `page.locator("div:nth-child(3) > input")`. It breaks when a label is added.
Good: `page.getByLabel("Paper 1")`. It survives layout changes and it checks accessibility at the same time.

```ts
await page.getByRole("button", { name: "Calculate total" }).click();
await page.getByLabel("Paper 1").fill("50");
const rows = page.getByRole("row");
await expect(page.getByRole("heading", { name: "Marks Portal" })).toBeVisible();
```

Exact matching when text is a substring of another element:

```ts
page.getByRole("button", { name: "Save", exact: true });
```

Filtering a list:

```ts
const row = page.getByRole("row").filter({ hasText: "STU-1042" });
await expect(row.getByRole("cell").nth(2)).toHaveText("Pass");
```

### Actions

```ts
await page.goto("/");
await page.getByLabel("Paper 1").fill("60");
await page.getByLabel("Paper 1").clear();
await page.getByRole("button", { name: "Calculate total" }).click();
await page.getByLabel("Paper 1").press("Enter");
await page.getByLabel("Paper 1").selectOption("60");
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Submit" }).dblclick();
```

Actionability: before every action Playwright waits for the element to be attached, visible, stable, enabled and able to receive events. That is why `waitForTimeout` is almost always wrong.

### Assertions

Hard assertion — test stops on failure:

```ts
await expect(page.getByTestId("total")).toHaveText("210");
await expect(page).toHaveURL(/dashboard/);
await expect(page.getByRole("alert")).toContainText("Invalid mark");
await expect(page.getByLabel("Paper 1")).toHaveValue("60");
await expect(page.getByRole("button", { name: "Calculate" })).toBeEnabled();
await expect(page.getByRole("row")).toHaveCount(3);
```

Soft assertion — test continues, all failures reported at the end:

```ts
await expect.soft(page.getByTestId("total")).toHaveText("210");
await expect.soft(page.getByTestId("state")).toHaveAttribute("data-state", "ok");
```

Retry until true, for data that settles late:

```ts
await expect.poll(async () => (await page.request.get("/api/status")).status()).toBe(200);
await expect(async () => {
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByTestId("total")).toHaveText("210");
}).toPass();
```

Web-first assertions retry for the configured expect timeout. `expect(await locator.textContent())` does not retry, so it misses slow updates. Always prefer `await expect(locator)`.

### Hooks and structure

```ts
test.describe("Marks Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await page.screenshot({ path: `evidence/${testInfo.title}.png` });
    }
  });

  test("valid marks are summed", async ({ page }) => {});
  test("empty fields count as zero", async ({ page }) => {});
});
```

Rules: hooks prepare state, tests contain the behaviour, cleanup removes what the test created. A test must pass alone, in any order, and twice in a row.

### Parameterised tests

```ts
const cases = [
  { name: "all valid", marks: ["60", "70", "80"], expected: "210" },
  { name: "all zero", marks: ["0", "0", "0"], expected: "0" },
  { name: "upper boundary", marks: ["100", "100", "100"], expected: "300" },
];

for (const data of cases) {
  test(`total for ${data.name}`, async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Paper 1").fill(data.marks[0]);
    await page.getByLabel("Paper 2").fill(data.marks[1]);
    await page.getByLabel("Paper 3").fill(data.marks[2]);
    await page.getByRole("button", { name: "Calculate total" }).click();
    await expect(page.getByTestId("total")).toHaveText(data.expected);
  });
}
```

### Page Object Model

A page object holds locators and actions for one page. Tests then read as business steps.

```ts
export class MarksPortalPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/");
  }

  async enterMarks(first: string, second: string, third: string) {
    await this.page.getByLabel("Paper 1").fill(first);
    await this.page.getByLabel("Paper 2").fill(second);
    await this.page.getByLabel("Paper 3").fill(third);
  }

  async calculate() {
    await this.page.getByRole("button", { name: "Calculate total" }).click();
  }

  total() {
    return this.page.getByTestId("total");
  }
}
```

Rules: page objects contain no assertions and no test data. Assertions belong in the test, so the expected result is readable next to the step.

### Fixtures

A fixture is setup that Playwright injects into the test.

```ts
import { test as base } from "@playwright/test";
import { MarksPortalPage } from "./MarksPortalPage";

export const test = base.extend<{ portal: MarksPortalPage }>({
  portal: async ({ page }, use) => {
    await use(new MarksPortalPage(page));
  },
});
```

Built-in fixtures: `page`, `context`, `browser`, `request`, `browserName`, `testInfo`. Fixtures are lazy and scoped; a worker-scoped fixture is created once per worker.

### Configuration

```ts
export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html"], ["list"]],
  use: {
    baseURL: "http://localhost:8089",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: true,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
```

`baseURL` lets tests say `page.goto("/")`. `trace` is the single most useful setting for a junior: it replays the failure.

### Running and debugging

| Command | What it does |
| --- | --- |
| npx playwright test | Run all tests headless |
| npx playwright test --headed | Watch the browser |
| npx playwright test --ui | Time-travel UI mode |
| npx playwright test --debug | Step through with Inspector |
| npx playwright test --project=chromium | One project |
| npx playwright test --grep @smoke | Tag filter |
| npx playwright test --grep-invert @slow | Exclude by tag |
| npx playwright test --workers=1 | Serial |
| npx playwright test --repeat-each=3 | Find flakiness |
| npx playwright test --last-failed | Rerun failures |
| npx playwright show-report | Open the HTML report |
| npx playwright show-trace trace.zip | Replay a trace |
| npx playwright codegen http://localhost:8089 | Record actions into code |

Tags:

```ts
test("@smoke valid marks are summed", async ({ page }) => {});
test.skip("@regression marks above 50 are rejected", async ({ page }) => {});
test.fixme("decimal marks are rounded", async ({ page }) => {});
test.slow();
```

### API testing with the same runner

```ts
test("GET /users returns 200 and an array", async ({ request }) => {
  const response = await request.get("https://jsonplaceholder.typicode.com/users");
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(Array.isArray(body)).toBe(true);
  expect(body.length).toBeGreaterThan(0);
});
```

API tests are faster, more stable and catch contract errors earlier than UI tests. In a real suite, most checks live here.

### Anti-patterns to unlearn today

- `waitForTimeout(3000)` — a guess. Use web-first assertions and locators.
- `page.locator("div > div > button")` — breaks on any layout change.
- One giant test covering login, search, edit and logout — when it fails you know nothing.
- Shared test data mutated by every test — order dependence and phantom failures.
- Assertions on the implementation, not the behaviour — checking a CSS class instead of the visible result.
- Retry as a fix — retry hides flakiness; find the race.

Best practices, short version:

1. Test behaviour a user or client can observe.
2. Prefer role and label locators.
3. One concern per test; use `test.step` for readable phases.
4. Independent tests, isolated data, no order dependence.
5. No fixed sleeps, no brittle selectors.
6. Assert the important outcome; not every pixel.
7. Tag tests so smoke, regression and slow suites can run separately.
8. Keep secrets and tenant data in environment variables, never in code.
9. A failing test is information. Never "fix" it by loosening the assertion until it passes.

---

## Part 6 — Live demo: Marks Portal

The repository contains a small demo application at `demo-site/index.html`. It is intentionally buggy, so it is safe to practise on.

Start it:

```bash
node scripts/serve-demo.mjs
```

Then open `http://localhost:8089`.

What the page does: three number inputs for paper marks, one button, one total. The code computes a plain sum, except it collapses the total to 0 when any mark is above 50. The visible result for 60, 70, 80 is 0 instead of 210.

Demo script, in this order:

1. Enter 10, 20, 30. Total 60. Correct. So the page does work for small numbers.
2. Enter 60, 70, 80. Total 0. Wrong. Expected 210.
3. Ask the room: positive, negative or boundary case? Answer: positive valid data. The bug is not about invalid input.
4. Narrow the boundary live: 49 passes, 50 passes, 51 fails. Now the condition is known: anything above 50.
5. Open DevTools, inspect the result element. Show `data-state="error"` and the script line with `LIMIT = 50`.
6. Write the defect title together: "Marks Portal: total returns 0 when any mark is greater than 50, expected sum".
7. Discuss severity and priority: every student with a mark above 50 gets a wrong total, so severity High and priority High.
8. Ask what evidence is needed: screenshot of 60/70/80 showing 0, steps, expected 210, actual 0, browser and URL.

Then show the same flow automated, live:

```bash
npx playwright test --ui
```

Write the test in the UI, run it headed, let it fail, open the trace, show the snapshot, the locator, the network and the console at the failing step. The point of the demo is not that automation is clever. The point is that a red test is evidence.

If the demo machine has no browser installed:

```bash
npx playwright install chromium
```

---

## Part 7 — Common junior mistakes to correct early

- Writing steps, not expected results. A test case with no expected result is a script, not a test.
- Reporting "not working" with no steps, no data, no environment.
- Treating a failed test as a failed product. Check the test first, then the product.
- Using the same account and same record for every test, then blaming the product for order dependence.
- Adding sleeps instead of understanding the wait.
- Testing everything through the UI because the UI is visible.
- Declaring done when tests pass once.

---

## Part 8 — Quick quiz with answers

1. Difference between error, defect and failure?
   A mistake by a person is an error; the wrong artefact it creates is a defect; the wrong behaviour observed at runtime is a failure.
2. Verification versus validation?
   Verification asks whether we built the product right; validation asks whether we built the right product.
3. What are boundary values for a field accepting 1 to 100?
   0, 1, 2, 99, 100, 101.
4. Severity and priority — who decides each?
   Tester proposes severity; product owner sets priority.
5. Why is `waitForTimeout` discouraged?
   It is a fixed guess; Playwright already waits for actionability and web-first assertions retry.
6. Why prefer `getByRole` over CSS?
   It matches how the user and assistive technology find the element, and survives layout changes.
7. What does `await expect(locator).toHaveText()` do that `textContent()` does not?
   It retries until the timeout.
8. What is a trace and when do you open it?
   A recorded timeline of actions, DOM snapshots, network and console for a test; open it when a test fails and the reason is not obvious.
9. When should a test not be automated?
   When the feature is unstable, the check is a one-off, or the judgement is human, such as visual appeal or usability.
10. What makes a test suite trustworthy?
    Fast feedback, independent tests, meaningful assertions, and failures that point to a real problem.

---

## Part 9 — Tasks for the juniors

Rules for all tasks: work in your own branch or folder, do not modify `demo-site/index.html`, do not copy another junior's work, submit evidence, not claims.

### Task 1 — Manual test cases (20 points)

Write 10 test cases for the Marks Portal in the required format: ID, title, precondition, data, steps, expected, actual, status, priority.

Must include at least 3 positive, 3 negative and 3 boundary cases, plus one case for the empty form.

Acceptance criteria:

- Every case has concrete data, no "valid data".
- Every expected result is observable.
- IDs are unique and stable.
- One behaviour per case.

### Task 2 — Defect report (20 points)

Execute your cases, find the total bug, and write the defect report using the fields from Part 3.

Acceptance criteria:

- Title names the page, the condition and the wrong result.
- Steps are numbered and reproducible by a stranger in under one minute.
- Expected and actual are separated and exact.
- Severity and priority are both set and justified in one line each.
- Screenshot attached, filename meaningful.

### Task 3 — First automated test (15 points)

Create `tests/marks-portal.spec.ts` with one test: valid marks 60, 70, 80 produce total 210.

Acceptance criteria:

- Uses `getByLabel` for the fields and `getByRole` for the button.
- Asserts with `await expect(...).toHaveText("210")`.
- No `waitForTimeout` anywhere.
- Test fails on the current demo site for the right reason. Submit the failure message.

### Task 4 — Locator drill (10 points)

Rewrite these locators using accessible locators and explain each choice in one line:

```ts
page.locator("#mark-1");
page.locator("body > main > button");
page.locator("text=Calculate total");
```

Acceptance criteria:

- Three rewritten locators.
- One sentence per rewrite saying what makes it more stable.
- No positional selectors remain.

### Task 5 — Data-driven boundaries (15 points)

Convert your test into a loop over a table of cases covering 0, 50, 51, 100 and one invalid input such as -1 or "abc".

Acceptance criteria:

- Cases defined as an array of objects with name, marks and expected total.
- Each case appears as a separate test in the report with a readable name.
- The failure for 51 is reported clearly, not as one anonymous failure.

### Task 6 — Page object and fixture (15 points)

Extract the page into `pages/MarksPortalPage.ts` and expose it through a fixture. Two tests must use it.

Acceptance criteria:

- Page object has no assertions and no test data.
- Test file reads as business steps.
- Tests pass when run alone, in reverse order, and with `--repeat-each=2`.

### Task 7 — Debug and document (15 points)

Deliberately break one test — change an expected value, or point a locator at the wrong field. Run it, open the trace, and write a short note: what the trace showed at the failing step, and how you found the root cause.

Acceptance criteria:

- Trace file or trace screenshots attached.
- Note describes the failing step, the actual DOM text, and the fix.
- No assertion was loosened to make the test pass.

### Task 8 — Test run report (10 points)

Run your suite with the HTML reporter, then summarise in five lines: total tests, passed, failed, the defect found, and what is not covered yet.

Acceptance criteria:

- Report attached or screenshot attached.
- The unfinished coverage is named honestly.

### Bonus — API test (10 points)

Add one API test using the `request` fixture against a public endpoint: check status, content type, and one field in the body.

Acceptance criteria:

- Uses the `request` fixture, no browser.
- Asserts status and one body value.
- Explains in one line why this check belongs at API level, not UI level.

### Submission format

One folder per junior: `training/<your-name>/` containing the test case sheet, the defect report, the spec files, and a short `NOTES.md` with answers to Task 4, Task 7 and Task 8.

Grading: 120 points total, 100 required to pass. Points are for evidence, reproducibility and clarity, not for the number of tests.

### Review questions for the trainer

1. Show me a test that would still pass if the button did nothing. Why is that test worthless?
2. Which of your cases would have caught this bug fastest?
3. What would you automate first if this were a real product with 200 screens?

---

## Part 10 — Reference card

| Concept | One line |
| --- | --- |
| Locator | How to find an element, re-evaluated on every action |
| Web-first assertion | Retrying assertion on a locator, the default choice |
| Auto-wait | Playwright waits for actionability before acting |
| Fixture | Injected setup, lazy and scoped |
| Page object | Locators and actions for one page, no assertions |
| Trace | Replayable record of a test run |
| Project | Named configuration group, for example one browser |
| Worker | Parallel process running test files |
| storageState | Saved cookies and local storage, used for login reuse |
| Tag | `@smoke`, `@regression` — selects tests to run |

Golden rules to repeat at the end of the day:

1. A test case without an observable expected result is not a test case.
2. A defect report that cannot be reproduced is not a defect report.
3. Prefer role and label locators.
4. Never sleep when you can assert.
5. A red test is evidence, not an inconvenience.
