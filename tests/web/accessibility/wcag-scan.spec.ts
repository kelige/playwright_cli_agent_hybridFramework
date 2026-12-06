import "dotenv/config";
import { test } from "../../../fixtures/pageFixtures";
import { scanAccessibility } from "../../../utils/accessibility";
import { roleCredentials, signInRole } from "../../../utils/roleSignIn";

/**
 * Accessibility (WCAG 2.1 A/AA) — docs/testcases, Test Type = Accessibility.
 *
 * Runs axe-core through `scanAccessibility()`, which records a defect per
 * violating rule instead of throwing, so the suite keeps its
 * defect-and-continue contract.
 *
 * Cases: PAC-134, ADM-117, CHM-135.
 */

// Each test signs in itself, so the stored Admin session must not be preloaded.
test.use({ storageState: { cookies: [], origins: [] } });

const admin = roleCredentials("admin");

test.describe("Accessibility scan", () => {
  test.skip(!process.env.WEB_APP_URL, "Run `npm run test:platform` so the workflow provisions a university.");

  test("PAC-134 sign-in page has accessible names @smoke @testcase", async ({ page }, testInfo) => {
    await page.goto(process.env.WEB_APP_URL!);
    await scanAccessibility(
      page,
      "PAC-134",
      { role: "platform-admin", area: "accessibility", label: "Sign-in page" },
      testInfo,
    );
  });

  test("ADM-117 sign-in failure is announced as an alert @testcase", async ({ page }, testInfo) => {
    await page.goto(process.env.WEB_APP_URL!);
    await scanAccessibility(
      page,
      "ADM-117",
      { role: "admin", area: "accessibility", label: "Sign-in form" },
      testInfo,
    );
  });

  test("CHM-135 primary navigation landmark is exposed @testcase", async ({ page }, testInfo) => {
    test.skip(!admin.email || !admin.password, "No Admin account yet. Run `npm run test:platform`.");
    await signInRole(page, "admin");
    await scanAccessibility(
      page,
      "CHM-135",
      { role: "admin", area: "accessibility", label: "Authenticated shell" },
      testInfo,
    );
  });
});
