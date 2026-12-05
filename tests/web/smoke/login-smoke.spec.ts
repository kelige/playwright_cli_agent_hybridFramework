import "dotenv/config";
import { expect, test } from "../../../fixtures/pageFixtures";
import { check } from "../../../utils/defectLog";

/**
 * Fast DVS smoke suite.
 *
 * Runs as its own `smoke` Playwright project so it needs no provisioning of role
 * accounts, no `workflow-api` run and no headed first-login: three read-only
 * checks against the sign-in page, then one recorded defect.
 *
 * The first three cases are intentionally easy. The last case is a deliberate
 * failure used to demonstrate the defect pipeline: `check()` captures the
 * screenshot, DOM and screen recording, writes the defect record and lets the
 * suite continue, so one run shows a complete result.
 *
 * Defects from this suite go to DVS_DEFECT_FILE when Jenkins sets it, keeping
 * a demonstration record out of the real docs/BUG_DVS.md log.
 */

// The sign-in page is public, so the stored Admin session is cleared.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("@smoke @demo fast smoke", () => {
  test.beforeEach(async ({ loginPage }) => {
    test.skip(!process.env.WEB_APP_URL, "Set WEB_APP_URL to the approved DVS environment.");
    await loginPage.open();
  });

  test("sign-in page renders the email, password and Sign in controls", async ({
    loginPage,
  }) => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.signInButton).toBeEnabled();

    await test.step("1) the passkey option is offered", async () => {
      await expect(loginPage.passkeyButton).toBeVisible();
    });

    await test.step("2) no error is shown before an attempt", async () => {
      await expect(loginPage.errorMessage).toHaveCount(0);
    });
  });

  test("empty credentials never reach authentication", async ({ page, loginPage }) => {
    await loginPage.signInButton.click();
    await expect(loginPage.signInButton).toBeVisible();

    expect(
      await loginPage.emailInput.evaluate((el: HTMLInputElement) => el.checkValidity()),
    ).toBe(false);
    await expect(loginPage.emailInput).toHaveValue("");
    await expect(loginPage.passwordInput).toHaveValue("");
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("an unknown account is rejected without revealing whether it exists", async ({
    page,
    loginPage,
  }) => {
    await loginPage.signIn("dvs.smoke.unknown@example.invalid", "DummyPassword123!");

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      "Unable to sign in. Check your email and password, or contact your administrator.",
    );
    expect(new URL(page.url()).pathname).toBe("/");
  });

  // A real failing check, kept here deliberately so a recorded defect (with its
  // screenshot, DOM and screen recording) can be demonstrated in one short run.
  // The deployed build labels this control "Sign in"; the case expects the
  // documented wording "Log in", so the check fails and is recorded.
  test("sign-in button uses the documented label", async ({ loginPage }) => {
    // Hold the page briefly so the recording shows the state clearly.
    await new Promise((resolve) => setTimeout(resolve, 1200));

    await check(
      "SMK-004",
      {
        role: "Smoke",
        area: "Sign-in page",
        severity: "S3",
        title: "Sign-in button label differs from the documented wording",
        expected: 'The primary button is labelled "Log in"',
        test: "tests/web/smoke/login-smoke.spec.ts > sign-in button uses the documented label",
      },
      async () => {
        await expect(loginPage.signInButton).toHaveText("Log in");
      },
    );
  });
});
