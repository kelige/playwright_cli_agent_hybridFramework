# Playwright & Automation Framework — Interview Preparation

**Format:** Interviewer asks, you answer. Each answer includes a plain-language version you can say out loud, plus an everyday example.

**How to use this:** Read the question, cover the answer, say your version out loud, then compare. The everyday examples are deliberately simple — use them when the interviewer looks unsure.

---

# Part 1 — Playwright Basics

## Q1. What is Playwright, and why would a team choose it?

**Answer:**

Playwright is a free, open-source tool from Microsoft that drives real browsers automatically. It can open Chrome, Firefox and Safari, click buttons, type text, read what is on the screen, and also call APIs and check databases.

Teams choose it for four reasons:

1. **One tool, three browsers.** The same script runs on Chromium, Firefox and WebKit.
2. **It waits for you.** Playwright automatically waits for an element to appear before acting, which removes most "flaky test" pain.
3. **It records evidence.** Screenshots, videos and full traces come free when a test fails.
4. **It is fast.** Tests run in parallel by default, in separate browser contexts.

**Everyday example:**

Think of Playwright as a very patient personal assistant. You say "log in as the admin, then create a new user." The assistant walks to the computer, waits for the page to finish loading, types carefully, and if anything goes wrong, takes a photo of the screen and writes down exactly what happened. It never gets bored and never skips a step.

---

## Q2. What is the difference between a locator and a selector?

**Answer:**

A **selector** is a text string that describes where an element is — for example `#login-button` or `.btn-primary`.

A **locator** is Playwright's object that represents that element and knows how to wait for it. You create it once and reuse it:

```ts
const button = page.getByRole("button", { name: "Sign in" });
await button.click();
```

The difference matters: a locator re-checks the page every time you use it. If the page re-renders, the locator still finds the element. A raw selector string does not have that awareness.

**Everyday example:**

A selector is like writing an address on a piece of paper: "House 12, Green Street." If the family moves, the paper is wrong. A locator is like having their phone number: you call and ask where they are now — you always reach them, wherever they moved to.

---

## Q3. Which locator strategy do you prefer, and why?

**Answer:**

I follow this priority:

1. `getByRole` — what a screen reader sees. Most stable and most accessible.
2. `getByLabel` — form fields by their visible label.
3. `getByPlaceholder` — input hints.
4. `getByText` — visible text.
5. `getByTestId` — a dedicated attribute the developers add for testing.
6. CSS or XPath — last resort.

The reason is stability. Roles and labels change only when the design genuinely changes. CSS classes change every time a developer refactors styles, so tests break for no user-visible reason.

**Everyday example:**

Imagine finding a person in an office. Saying "the receptionist at the front desk" (role) is reliable. Saying "the person wearing a blue shirt in the third chair" (CSS class) breaks the moment they change clothes. You want the description that survives a wardrobe change.

---

## Q4. How does Playwright handle waiting? Why is that better than sleep?

**Answer:**

Playwright has **auto-waiting**. Before every action it checks that the element exists, is visible, is stable (not animating), is enabled, and receives events. If not, it retries until a timeout.

That means you almost never need `waitForTimeout`. A fixed sleep is a guess: too short and the test fails randomly, too long and the suite crawls.

**Everyday example:**

A fixed sleep is like leaving home 40 minutes early every day because *sometimes* there is traffic. On a clear day you sit in the car park for 25 minutes. Auto-waiting is like using a maps app: it checks live conditions and leaves exactly when needed.

---

## Q5. What is a fixture in Playwright?

**Answer:**

A fixture is a reusable setup that Playwright prepares before a test and cleans up after. You declare what the test needs and Playwright provides it:

```ts
test("adds an item", async ({ dashboardPage }) => {
  await dashboardPage.addItem("Book");
});
```

`dashboardPage` here is a fixture. The test does not create it, log in, or close anything — the fixture does that, once, for every test that asks for it.

Benefits: no repeated setup code, cleanup is guaranteed even when a test fails, and setup is shared lazily (only built when requested).

**Everyday example:**

A fixture is like a hotel room service. You do not go to the kitchen, cook, and wash up. You ask for breakfast, it arrives ready, and the tray is collected afterwards — even if you spill something. You just say what you need.

---

## Q6. How do you handle authentication so you do not log in for every test?

**Answer:**

I log in **once** in a setup project, save the browser session to a file, and reuse it.

```ts
// tests/auth.setup.ts
await page.context().storageState({ path: "playwright/.auth/admin.json" });
```

Then in the config, the normal tests load that file:

```ts
use: { storageState: "playwright/.auth/admin.json" }
```

This cuts minutes off a suite. Logging in through the UI 200 times is slow and creates 200 chances for a flaky failure.

**Everyday example:**

It is like a hotel key card. You check in once at reception and get a card. For the rest of the week you walk straight to your room — you do not queue at reception every morning.

**Important follow-up you should raise:** a test that *signs out* must not use the shared session, because it would log out every parallel test. I hit exactly that bug in my own framework.

---

## Q7. What is the difference between `page` and `context`?

**Answer:**

A **browser context** is an isolated session — its own cookies, storage and cache. It is like a fresh incognito window.

A **page** is one tab inside that context.

Two tests running in parallel each get their own context, so they cannot see each other's cookies. That is why parallel tests do not interfere.

**Everyday example:**

A browser context is a separate flat in a building. Each flat has its own key, its own fridge, its own post. A page is one room inside that flat. Two families in two flats never share milk.

---

## Q8. What is an assertion in Playwright, and how is it different from a normal check?

**Answer:**

Playwright has `expect` with web-specific matchers that **retry** until they pass or time out:

```ts
await expect(page.getByRole("heading")).toBeVisible();
await expect(page).toHaveURL(/dashboard/);
await expect(row).toHaveText("Saved");
```

A plain `if (await x.isVisible())` checks once, instantly. Playwright's `expect` keeps checking for up to the expect timeout. That is why `expect` is reliable and a manual `if` is flaky.

**Everyday example:**

A manual check is glancing at the road once and deciding it is clear. An `expect` is looking again and again for ten seconds before you pull out. The second one is far safer in traffic that is still moving.

---

## Q9. What are soft assertions?

**Answer:**

`expect.soft()` records a failure but **does not stop the test**. The test continues and reports every failure at the end.

```ts
expect.soft(page.getByText("Welcome")).toBeVisible();
expect.soft(page.getByText("Balance")).toBeVisible();
```

Use it when you want to check several independent things in one pass. Use hard `expect` when the next step depends on the previous one succeeding — there is no point clicking "next" if the page never loaded.

**Everyday example:**

When checking a car before a trip, you check the tyres, the lights, the oil and the wipers. You do not stop checking at the first problem — you want the full list. That is a soft assertion. But if the engine will not start, you stop and do not bother checking the wipers.

---

## Q10. Explain hooks — `beforeEach`, `afterEach`, `beforeAll`, `afterAll`.

**Answer:**

- `beforeEach` — runs before **every** test in the file or group. Setup that must be fresh.
- `afterEach` — runs after every test. Cleanup.
- `beforeAll` — runs **once** before the first test. Expensive setup, like logging in.
- `afterAll` — runs once at the end. Teardown of that shared setup.

Rule of thumb: anything that changes state goes in `beforeEach`. Anything expensive and read-only goes in `beforeAll`.

**Everyday example:**

`beforeEach` is washing your hands before each patient. `beforeAll` is unlocking the clinic once at 9am. You do not unlock the building for every patient, and you certainly do not skip washing.

---

## Q11. How do you write a data-driven test?

**Answer:**

You loop over a set of inputs and generate a test for each, so the report shows one line per data set:

```ts
const invalidEmails = ["no-at-sign", "a@", "@b.com", "a b@c.com"];

for (const email of invalidEmails) {
  test(`rejects ${email}`, async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.signIn(email, "password");
    await expect(loginPage.errorMessage).toBeVisible();
  });
}
```

Each failure names the exact input, so you know instantly which data broke. Never put all inputs inside one test — the first failure hides the rest.

**Everyday example:**

Testing a lock with 100 different keys. You keep a labelled box and try each key separately. If you threw all 100 keys in at once, you would not know which one opened the door.

---

## Q12. How do you mock or intercept a network call?

**Answer:**

`page.route()` lets you intercept any request and answer it yourself:

```ts
await page.route("**/api/products", (route) =>
  route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify([{ id: 1, name: "Mocked item" }]),
  }),
);
```

This is how you test the error state (`status: 500`), the empty state (`body: "[]"`), or a slow response — without needing a real broken backend.

**Everyday example:**

A flight simulator. You do not need a real engine failure to train a pilot for an engine failure — you flick a switch and the instrument panel shows the failure. Same idea: the app believes it, and you test how it copes.

---

## Q13. How do you test a file upload and a file download?

**Answer:**

**Upload:**

```ts
await page.getByLabel("Upload").setInputFiles("testdata/sample.pdf");
```

**Download:** you wait for the download event and save it.

```ts
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("button", { name: "Export" }).click(),
]);
await download.saveAs("test-results/export.xlsx");
```

Then open the downloaded file and assert its contents — not just that a file appeared.

**Everyday example:**

Receiving a parcel: signing for it is not enough. You open the box and check the item inside is the one you ordered. A file that downloads but contains the wrong data is still a failed test.

---

## Q14. How do you handle iframes, new tabs and browser dialogs?

**Answer:**

**Iframe:**

```ts
const frame = page.frameLocator("#payment-frame");
await frame.getByLabel("Card number").fill("4111111111111111");
```

**New tab:** wait for the page event.

```ts
const [newPage] = await Promise.all([
  context.waitForEvent("page"),
  page.getByRole("link", { name: "Open report" }).click(),
]);
await newPage.waitForLoadState();
```

**Dialog:**

```ts
page.on("dialog", (dialog) => dialog.accept());
```

Handle the dialog **before** the action that triggers it, or the browser blocks waiting for a human answer.

**Everyday example:**

- Iframe = a small TV screen mounted inside a bigger wall. You must aim the remote at the small screen, not the wall.
- New tab = a second room opening. You must walk into it before you can touch anything.
- Dialog = a security guard asking a question at the door. If nobody answers, everyone behind you waits. Answer first, then proceed.

---

## Q15. How do you take screenshots and compare them visually?

**Answer:**

Playwright has built-in visual comparison:

```ts
await expect(page).toHaveScreenshot("checkout.png");
```

The first run creates a baseline image. Later runs compare pixel by pixel and fail if the page changed. Small anti-aliasing differences are tolerated with `maxDiffPixels`.

This catches layout regressions that text assertions miss — a button moved off-screen still "exists" and still has the right text.

**Everyday example:**

A passport photo check. It does not just confirm "there is a face" — it checks the face matches the one on file. A structural check would pass for any face; a visual check catches that it is the wrong person.

**Warning worth saying out loud:** visual tests are noisy on different operating systems and font settings. They need a stable environment, or they will fail for reasons nobody cares about.

---

## Q16. What is the trace viewer, and when do you use it?

**Answer:**

A trace is a recording of everything that happened in a test: every action, the DOM before and after each step, network calls, console logs, and screenshots. It is written to a `.zip` file.

```ts
use: { trace: "retain-on-failure" }
```

Then:

```bash
npx playwright show-trace test-results/.../trace.zip
```

You scrub through it like a video. It answers "why did this fail?" without re-running anything — which matters enormously in CI, where you cannot watch the browser.

**Everyday example:**

A flight recorder in an aircraft. Nobody watches it on a normal flight, but when something goes wrong it explains exactly what happened, second by second. You do not need to crash the plane again to understand the crash.

---

## Q17. What is `--workers`, and how does parallelism work?

**Answer:**

`workers` is how many tests run at the same time. Each worker gets its own browser context — its own cookies and storage — so tests do not see each other.

```bash
npx playwright test --workers=4
```

Rules I follow:

- Local: leave it to Playwright (it picks a sensible number from CPU count).
- CI: often `1` if the tests share a database or a single login account.
- Truly independent tests: raise it.

The common trap: tests that look independent but share a record in the database. They pass alone and fail in parallel.

**Everyday example:**

Four cashiers serving four queues is faster than one cashier serving four queues. But if all four customers want the same last item on the shelf, they will fight over it. Parallelism only works when the work is genuinely separate.

---

## Q18. How do you run only some tests — by tag, by file, by name?

**Answer:**

```bash
npx playwright test --grep @smoke          # by tag
npx playwright test tests/api/             # by folder
npx playwright test -g "checkout"          # by name
npx playwright test --project=chromium     # by project
npx playwright test --last-failed          # only what failed last time
```

`--last-failed` is underrated: after a long run, it lets you re-run just the broken ones instead of waiting for the whole suite again.

**Everyday example:**

A supermarket checkout: you do not re-scan the whole trolley because one item had the wrong price. You scan the item again. `--last-failed` is that.

---

## Q19. What is the difference between `test.skip`, `test.fixme`, `test.fail` and `test.slow`?

**Answer:**

- `test.skip()` — do not run this. Either permanently (`test.skip(condition, reason)`) or at runtime.
- `test.fixme()` — this is broken, do not run it, someone must fix it. It shows as a known problem.
- `test.fail()` — this test **should** fail. If it passes, that is reported as a failure. Used to prove a bug exists.
- `test.slow()` — triples the timeout for a genuinely slow test.

The dangerous one is `skip`. A suite where everything skips exits green and proves nothing. That is exactly why my framework fails the build when every test skipped.

**Everyday example:**

- `skip` = "we are not doing this job today."
- `fixme` = "this machine is broken, do not use it, the engineer has been called."
- `fail` = "we expect this door to be jammed; if it opens, something changed and we must look."
- `slow` = "this delivery takes three days, allow extra time."

---

## Q20. How do you debug a failing test?

**Answer:**

In order, cheapest first:

1. **Read the error message.** Playwright's locator errors list what it tried and what it found — most answers are right there.
2. **Open the trace** — step through the actions and see the exact DOM at the failure.
3. **Look at the screenshot and video.** Often the answer is visible: a dialog covering the button, an error banner.
4. **Run headed** (`--headed`) and watch it happen.
5. **Pause the test** with `await page.pause()` and inspect live.
6. **Use codegen** to see what locator Playwright itself would pick.

I never start with "add a sleep." That hides the symptom and the cause stays.

**Everyday example:**

A mechanic does not start by replacing the engine. First the error code on the dashboard, then a look under the bonnet, then a test drive. Cheapest and most likely answer first.

---

## Q21. What is codegen, and do you use it?

**Answer:**

```bash
npx playwright codegen https://example.com
```

It opens a browser and records your clicks into Playwright code. It is genuinely useful for **discovering good locators** — it prefers role and label-based locators, which is what you want.

I do not ship codegen output as-is. It produces flat, repetitive code with no page objects and no assertions. I use it to learn the selectors, then write the page object by hand.

**Everyday example:**

A spelling checker. It catches the typing errors, but you would not let it write the essay. Useful assistant, not the author.

---

## Q22. How do you configure timeouts in Playwright?

**Answer:**

Timeouts exist at four levels, and each overrides the one above:

1. **Global config** — `timeout` (per test), `expect.timeout`, `use.actionTimeout`, `use.navigationTimeout`.
2. **Per test** — `test.setTimeout(60_000)`.
3. **Per assertion** — `expect(x).toBeVisible({ timeout: 5_000 })`.
4. **Per action** — `locator.click({ timeout: 3_000 })`.

Raising a timeout is a last resort. If a test needs 60 seconds where it used to need 5, something got slower and you should find out what.

**Everyday example:**

A delivery estimate. The default is three days. You can extend it for a special order — but if every order suddenly needs three weeks, the problem is the warehouse, not the calendar.

---

## Q23. How do you test an API with Playwright, without a browser?

**Answer:**

Playwright has a built-in API client, `request`, so you do not need a second tool:

```ts
const response = await request.get("/api/items");
expect(response.status()).toBe(200);
const body = await response.json();
expect(body.items).toHaveLength(3);
```

It shares the same test runner, the same reports and the same fixtures. You can even use it to set up data before a UI test, which is much faster than clicking through screens to create it.

**Everyday example:**

Instead of walking through the shop to check the store room, you call the manager and ask "how many in stock?" Same information, seconds instead of minutes. You still walk the shop floor to test the shopping experience itself.

---

## Q24. What is `storageState`, and what are its risks?

**Answer:**

`storageState` saves cookies and local storage to a JSON file, so a test can start already signed in.

```ts
await page.context().storageState({ path: "auth.json" });
```

**Risks I would raise unprompted:**

- The file contains real session tokens. It must never be committed to git.
- A test that **signs out** must not reuse it, because it invalidates the session for every parallel test using the same file.
- It expires. If tests suddenly redirect to login, the saved session is stale — regenerate it.

**Everyday example:**

A staff badge. Very convenient — you walk past security without queueing. But if you hand your badge to the whole team, and one person leaves, the badge is now a security hole. Convenient and powerful are not the same as safe.

---

## Q25. How do you run Playwright in Docker or CI?

**Answer:**

The official Playwright image already contains the browsers and the system libraries:

```dockerfile
FROM mcr.microsoft.com/playwright:v1.64.1-noble
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npx", "playwright", "test"]
```

Two rules I follow:

1. **Pin the image to the same Playwright version as `package-lock.json`.** If they disagree, the browser refuses to launch with a confusing error.
2. **Do not run headed in CI without a display.** Headed browsers need a desktop session; a headless agent has none.

**Everyday example:**

A furnished flat. Everything you need is already there — you do not bring your own bed. But if you bring furniture from a different set, it will not fit the doorways. Versions must match.

---

## Q26. What is the difference between the HTML report, JUnit XML and a custom reporter?

**Answer:**

- **HTML report** — for humans. Screenshots, traces, video, a timeline. This is what you open to investigate.
- **JUnit XML** — for machines. Jenkins, GitHub Actions and Azure DevOps all read it to show pass and fail counts.
- **Custom reporter** — for a specific question the standard reports do not answer. Mine writes one page answering "which case passed, and if not, exactly why."

Different audiences, different formats. Adding more reporters is not automatically better — every one is another thing to maintain.

**Everyday example:**

A doctor's notes, the insurance claim form and the patient leaflet all describe the same visit. Notes for the doctor, form for the insurer, leaflet for the patient. One document for everyone would serve nobody well.

---

## Q27. How do you keep secrets out of your tests?

**Answer:**

1. Credentials live in environment variables or a CI credential store, never in code.
2. `.env` is in `.gitignore`. `.env.example` documents the keys with empty values.
3. Traces, videos and screenshots can contain personal data — they are generated artefacts, not committed files.
4. Temporary passwords are single-use; never log them.
5. Before committing, I check `git status` for anything that looks like a secret.

I also add a guard: if the process is running in CI and a `.env` file contains real-looking secrets, it warns loudly.

**Everyday example:**

You do not write your house key on the outside of the door. You also do not photocopy it and leave the copies in the letterbox "just in case." Same with credentials, screenshots and logs.

---

## Q28. What are the most common Playwright errors you see, and what causes them?

**Answer:**

| Error | Usual cause | Fix |
| --- | --- | --- |
| `strict mode violation` | The locator matched several elements | Make it specific: add a name, scope to a section |
| `element is not visible` | It exists but is hidden or behind an overlay | Wait for the real condition, dismiss the overlay |
| `intercepts pointer events` | A dialog or cookie banner covers the button | Close the overlay first |
| `Target closed` | The page or context was closed too early | Keep the context alive until the test ends |
| `Executable doesn't exist` | Browser version mismatch | `npx playwright install` |
| Test passes alone, fails in parallel | Shared data or shared session | Isolate the data, or serialise the test |

I do not treat these as mysteries — each has one likely cause, and the error message usually names it.

**Everyday example:**

A car that will not start usually has a flat battery, no fuel, or a bad key — three causes, three checks. You do not rebuild the engine. Playwright errors are the same: a short list of usual suspects.

---

## Q29. What is component testing in Playwright, and when would you use it?

**Answer:**

Playwright can mount a single UI component in a real browser, without the whole application, and test it in isolation:

```ts
test("button shows the loading state", async ({ mount }) => {
  const component = await mount(<SaveButton loading />);
  await expect(component.getByText("Saving...")).toBeVisible();
});
```

Use it when a component is genuinely reusable and you want fast, focused tests. Do not use it to replace end-to-end tests — a component working alone does not prove the whole flow works.

**Everyday example:**

Testing a car door on a bench: does the handle turn, does the latch click? Fast and useful. But it does not prove the door fits the car. You still need the full assembly test.

---

## Q30. How do you test accessibility, and why should you?

**Answer:**

I run an automated accessibility scan with `axe-core`, which checks contrast, labels, headings, form names and ARIA roles:

```ts
const results = await new AxeBuilder({ page }).analyze();
expect(results.violations).toEqual([]);
```

Automation catches roughly a third of real accessibility problems. The rest need a human with a screen reader.

Why bother: accessibility bugs are user-facing bugs. An unlabelled button is unusable for a screen-reader user — that is a functional defect, not a nicety.

**Everyday example:**

A building with a ramp. You do not add the ramp because a checklist says so; you add it because otherwise some people cannot get in at all. Automated checks catch the obvious missing ramps; a person still needs to try the door.

---

# Part 2 — Questions on Your Framework

## Q31. Tell me about the framework you built.

**Answer:**

I built a reusable Playwright framework in TypeScript. The core idea is a hard separation:

- `core/` — portable engine. Knows nothing about any business.
- `config/`, `pages/`, `tests/` — everything specific to one product.

The engine gives you: one validated configuration object, one HTTP client that handles cookies and security tokens, a page-object base class, a data-driven test-case loader, and a set of CI guards that stop a build from reporting success when nothing ran.

**Everyday example:**

It is like a modular kitchen. The oven, fridge and sink (core) are the same in every house. The cupboard colours, the layout and the recipes (config, pages, tests) change per home. You do not rebuild the oven for each new house.

---

## Q32. What problem does your framework solve that a normal Playwright setup does not?

**Answer:**

Four specific failure modes that quietly ruin test suites:

1. **Green build, zero tests ran.** A suite where every test skips itself still exits successfully. My framework fails the build in that case.
2. **Configuration drift.** Thirty files each reading environment variables differently. Mine reads and validates the environment in exactly one place.
3. **Tests mutating their own settings.** Some suites write back into the config file mid-run, which breaks parallel runs. Mine keeps runtime state in a separate file and treats config as read-only.
4. **Test cases documented but never automated.** My framework can fail the build when a documented case has no test.

**Everyday example:**

Think of a restaurant that says "all dishes available." A normal setup trusts the menu. Mine walks to the kitchen and checks the fridge. If the fridge is empty, it does not print "all good" — it tells you plainly that nothing was cooked.

---

## Q33. You said the framework is 100% usable for other projects. Convince me.

**Answer:**

I would not claim 100% without being precise about what that means, because an interviewer will catch an overclaim.

What **is** 100% true:

- Every project gets its **own physical copy** of the engine. No shared package, no link, no hidden dependency. Delete the original template tomorrow and the project still builds.
- Onboarding is **one command**: give it a name and a URL, and it generates a complete project — config, page objects, specs, lint, unit tests, CI files.
- I **proved** it: generated a project from scratch, installed it, and it passed lint, typecheck, unit tests and coverage.

What is **not** automatic:

- The engine is reusable. The **business tests** are not — nobody can generate a test for a screen they have never seen. You still write page objects for each product.
- Generated specs are smoke-level, not deep business flows.

So the honest sentence is: *"The engine is fully reusable; the tests are project-specific by definition."* Saying that shows judgement rather than salesmanship.

**Everyday example:**

A car chassis can be reused for a van, a bus or a pickup. That is genuine reuse. But the seats, the paint and the cargo layout differ per customer. Claiming "one design fits every vehicle" would be false. Claiming "one chassis, many vehicles" is true and still impressive.

---

## Q34. How would you prove your framework actually works, rather than just being well written?

**Answer:**

I made it prove itself. The framework ships with a small demo application and a command that runs the whole engine against it:

```bash
npm run self
```

That runs real UI and API tests against a local app with no configuration and no credentials. It also has 34 unit tests over the pure logic, a lint gate, and a typecheck gate.

Most frameworks cannot demonstrate themselves; they need a client system first. Mine runs green on a fresh machine in under a minute.

**Everyday example:**

A chef who says "I can cook anything" is just talking. A chef who cooks a full tasting menu in front of you, using only what is in the kitchen, has proven it. I built the kitchen, the menu, and the demonstration.

---

## Q35. How does your framework handle a bug that is actually a test mistake?

**Answer:**

This is the question I care most about, because mis-filed bugs destroy trust.

My framework checks every recorded failure against its own evidence before calling it a bug. It asks:

- Did the request even reach the server? If not, it is an **environment** problem, not a bug.
- Did the test skip a required step? Then it is a **test** problem.
- Was the data left over from a previous run? A "conflict" response is correct behaviour.
- Was the server's own error returned? That is a **real bug**.

In a real run of a client project, 66 failures were recorded. Only **2** were genuine application bugs. **28** were network failures where the application was never reached — including eight that looked like serious security holes. Filing those would have sent the team chasing a problem that did not exist.

**Everyday example:**

A customer complains "your lift is broken." You check the log: the building had a power cut. The lift is fine; the electricity was not. A careless support agent logs "lift broken" and an engineer wastes a day. A careful one logs "power cut" and fixes the real thing.

---

## Q36. What evidence do you attach to a bug?

**Answer:**

A bug must be something the reviewer can **see**, not just read.

- A **screenshot** of the exact moment.
- A **video recording** of the seconds around it.
- For API-only tests, a rendered **receipt** showing the request, the expected status, the actual status and the server's own reply.
- Plus supporting text: the assertion, the triage note, the case id.

I enforce this: if a defect has no screenshot or recording, the framework refuses to classify it as a confirmed bug. It goes into an "unproven" list instead. In my last run that dropped the count from 4 to 2 — the honest number.

**Everyday example:**

A doctor does not write "patient unwell" and send a bill. They attach the scan. If there is no scan, there is no diagnosis — just a suspicion. My framework keeps suspicions separate from diagnoses.

---

## Q37. How do you stop a suite from reporting success when it tested nothing?

**Answer:**

Three guards, and they are the most valuable part of the framework:

1. **Before the run** — check that the environment is actually configured. If a required URL or credential is missing, fail immediately with a clear message.
2. **After the run** — read the results file. If zero tests ran, or every test skipped, fail the build.
3. **Coverage gate** — if a documented test case has no automated test pointing at it, fail the build.

Without these, the most dangerous outcome in test automation happens: the build is green, everyone relaxes, and nothing was verified.

**Everyday example:**

A security guard who falls asleep still signs the logbook at the end of the shift. The logbook says "all clear." Number one is that the guard did not walk the building. Good management checks the patrol checkpoints, not the signature.

---

## Q38. What did you deliberately leave out of the framework, and why?

**Answer:**

Leaving things out is a design decision worth defending.

- **I removed Allure reporting.** It is a heavy dependency that must track the Playwright version. Playwright's own report plus one custom page already tells you what passed, what failed and why.
- **I did not share the engine as a package.** Every project gets a copy. That means a fix in one project does not silently change another. The cost is that fixes must be copied deliberately — which is exactly what independent projects need.
- **I did not auto-generate business tests.** A generated test can only assert what the case file states. I generated 67 API tests from cases that stated a method, a route and an expected status — and refused to generate the other 172, because writing them would mean guessing.

**Everyday example:**

A good chef does not put every spice in every dish. More ingredients is not more skill. Leaving something out because it does not belong is the skill.

---

# Part 3 — Real-World Automation Scenarios

## Q39. A test passes on your machine but fails in CI every time. What do you do?

**Answer:**

I work through the differences systematically, not by guessing:

1. **Does it run the same browser version?** CI images pin their own browser build; a mismatch breaks selectors.
2. **Is it slower in CI?** Shared runners are slower. A fixed delay that works locally fails there. Replace it with a real wait condition.
3. **Is the data different?** CI may start from an empty database.
4. **Is it parallel?** A test that mutates shared data passes alone and fails beside others.
5. **Is the screen size different?** Default viewport changes which elements are visible.
6. **Read the trace.** Playwright's trace shows the DOM, the network and the console for the failing run.

I never "fix" a CI failure by increasing the timeout before I know why it is slow.

**Everyday example:**

A recipe works in your kitchen but not in your friend's. Do not say "the recipe is broken." Ask: same oven temperature? Same tin size? Same altitude? Change one thing at a time.

---

## Q40. You find a test that fails about one time in twenty. How do you handle it?

**Answer:**

A one-in-twenty failure is not noise — it is the most dangerous kind of bug, because it hides in a green build and then fails in production.

My process:

1. **Reproduce it deliberately.** Run it 50 times in a loop, not once.
2. **Read the trace of a failure**, not a pass.
3. **Classify the cause.** Is the application genuinely slow sometimes? Is the test racing a network call? Is it shared data?
4. **Fix the root cause.** Usually it is a wait condition or shared state.
5. **Only then** consider a retry — and if I do, I log it as a known flake with an owner, not a silent fix.

Retries hide problems unless somebody is watching how often they trigger.

**Everyday example:**

A car that sometimes will not start is worse than a car that never starts. The one that never starts gets fixed immediately. The "sometimes" one gets ignored until you are late for something important.

---

## Q41. A developer says "the test is wrong, the app is correct." How do you settle it?

**Answer:**

I go to the source of truth — the written requirement — not to opinion.

1. Open the documented test case: what did the business say should happen?
2. Look at the evidence: what did the screen or the server actually do?
3. Compare them.

Three outcomes:

- Requirement and evidence agree the test is wrong â†’ I fix the test and note it.
- Requirement says the app is wrong â†’ it is a bug, with evidence attached.
- The requirement is unclear â†’ that is a documentation gap; I raise it with the product owner and mark the case blocked rather than picking a side.

I never change a test to match a broken app just to get a green build.

**Everyday example:**

Two people argue whether a door should open inward or outward. You do not settle it by who is louder. You read the building plan. If the plan is missing, you ask the architect — you do not guess and build a door that traps people.

---

## Q42. How do you decide what to automate and what to leave manual?

**Answer:**

I automate by risk and repetition, not by what is easy.

**Automate:** business-critical paths, anything run every release, data validation, permission checks, anything that is boring and repetitive.

**Keep manual:** human judgement (does this screen feel confusing?), exploratory testing on a brand-new feature, and things that need real hardware — a fingerprint scanner, a camera, a one-time code on a real phone.

I never fake hardware steps in an automated test, because a fake pass is worse than no test.

**Everyday example:**

A factory uses a robot for welding 500 identical parts — reliable, repeatable, no judgement needed. It uses a person to inspect the finished product for "does this look right" — because taste cannot be automated. Both are correct choices.

---

## Q43. How do you keep a large suite fast enough to be useful?

**Answer:**

Speed is a feature — a slow suite gets skipped.

1. **Log in once**, reuse the session. Saves minutes.
2. **Run in parallel**, each test in its own context.
3. **Test the API for logic**, not the UI. Verifying a rule through the UI takes 20 seconds; through the API, 200 milliseconds.
4. **Use the UI only where the UI matters** — layout, rendering, the actual user journey.
5. **Tag tests** (`@smoke`, `@regression`) so a quick run exists for every pull request and the full run happens before release.

**Everyday example:**

A supermarket does not send every customer through the full checkout for a price check. There is a quick lane for simple things and a full till for big baskets. Same idea: match the depth of the test to the risk of the change.

---

## Q44. What is a page object, and why bother?

**Answer:**

A page object is a class that represents one screen. It holds the locators and the actions — nothing else.

```ts
await loginPage.signIn("user@example.com", "password");
```

Instead of the test knowing that there is a field with label "Email", a field "Password" and a button "Sign in", the page object knows. If the design changes, you update one file, not fifty tests.

The rule I follow: page objects hold **locators and actions**; tests hold **assertions**.

**Everyday example:**

A TV remote. You press "volume up" — you do not know or care which circuit inside the TV responds. If the TV changes model, the remote's buttons still mean the same thing. Your habit does not have to change.

---

## Q45. How do you test an API that requires a security token before it will accept data?

**Answer:**

The right way is to handle it honestly, the way a real client would:

1. Log in through the real login route.
2. Keep the session cookie the server issues.
3. Read the security token from the cookie the server set.
4. Send that token in the header on every state-changing request.
5. Assert both the success case **and** the refusal when the token is missing.

That last step matters most. If you never test the refusal, you do not know the protection is real.

I once assumed a route allowed a request without a token, and the framework reported "expected 200, got 422." The application was right; my test was missing a step. That is why evidence and classification matter.

**Everyday example:**

A bank does not let you withdraw money with just your account number. You need the card and the PIN. A good tester checks both: money comes out with card *and* PIN, and is refused with the card alone. Testing only the happy path proves nothing about security.

---

## Q46. What single habit makes you a better tester than average?

**Answer:**

I do not trust a green build until I know **what it actually ran**.

Most people read "passed" and move on. I ask: how many tests ran? How many skipped? Which cases are still not automated? Did the evidence get captured?

That habit found a real problem in my own work: I had reported bugs as "confirmed" when no screenshot had ever been captured. The suite was green, the report looked authoritative, and the evidence was missing. I found it because I asked "show me the proof," not because a test failed.

**Everyday example:**

A restaurant says "kitchen inspected, all good." A good inspector asks: inspected when, by whom, and can I see the report? The signature is not the evidence. The report is.

---

# Part 4 — Questions You Should Ask Them

Asking good questions is scored. Pick two or three.

1. **"What does your test suite look like today, and what breaks most often?"** — shows you fix real pain, not theoretical pain.
2. **"How do you decide a failure is a product bug versus a test problem?"** — this is where most teams struggle and where you have a strong answer.
3. **"How long does the full suite take, and does anyone run it before release?"** — reveals whether testing is real or decorative.
4. **"Who owns a failing test — the tester or the developer?"** — reveals the team culture.
5. **"What would you want automated first if I joined?"** — shows you think in priorities, not in tools.

---

# Part 5 — Traps To Avoid

| Trap | Why it hurts | Say this instead |
| --- | --- | --- |
| "I can automate 100% of testing" | Impossible and experienced interviewers know it | "I automate everything repeatable and provable; judgement stays human." |
| "My framework works for any project" | Sounds like sales talk | "The engine is fully reusable; the business tests are written per project." |
| "I use retries to fix flaky tests" | Hides the problem | "I find the cause first; retries are logged as known flakes with an owner." |
| "I test everything through the UI" | Slow and fragile | "I use the API for logic and the UI for what only the UI can prove." |
| Criticising your old team | Looks like a risk | "I would bring the same checks here, adapted to your process." |
| Claiming a bug without evidence | Destroys trust fast | "Here is the screenshot and the recording." |

---

# Closing — Your 60-Second Summary

Say this when they ask "anything to add?":

> "I build test suites that are honest. The hard part of automation is not clicking buttons — it is knowing whether a green result is real. My framework checks that tests actually ran, that failures are classified correctly, and that every bug has a screenshot. In one real run, 66 failures turned out to be only 2 genuine bugs. That is the value I bring: fewer false alarms, and evidence behind every claim."
