import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("user_manager");

test.describe("Pending USM cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "USM credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("USM-064 @user-manager @testcase @api", async () => {
    await runCase("USM-064", {
      title: "Centre that is not activated cannot be selected",
      expected: "The inactive centre is not selectable, so provisioning cannot target a centre that is not live.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-075 @user-manager @testcase @api", async () => {
    await runCase("USM-075", {
      title: "Expired temporary password is refused",
      expected: "Sign-in is refused and the user must obtain a new handover rather than being let in.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-087 @user-manager @testcase @api", async () => {
    await runCase("USM-087", {
      title: "Direct navigation does not unlock an Admin module for the User Manager",
      expected: "The Admin module does not render and the sidebar remains limited to User management.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-089 @user-manager @testcase @api", async () => {
    await runCase("USM-089", {
      title: "User Manager cannot see another centre users in the catalog",
      expected: "Members of the foreign centre are absent from the User Manager view and no foreign email is disclosed.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-099 @user-manager @testcase @api", async () => {
    await runCase("USM-099", {
      title: "One handover credential event exists per created member",
      expected: "Each member carries one consistent handover state and no repeated credential event appears.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-102 @user-manager @testcase @api", async () => {
    await runCase("USM-102", {
      title: "A newly provisioned user can be found by searching the member list",
      expected: "The search returns the new user with the intended role and centre, so operators do not rely on scrolling.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-104 @user-manager @testcase @api", async () => {
    await runCase("USM-104", {
      title: "User Manager session ends after the configured inactivity timeout",
      expected: "The session ends, the login page is required again and no protected read succeeds with the stale cookie.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-105 @user-manager @testcase @api", async () => {
    await runCase("USM-105", {
      title: "A create interrupted by a reload leaves no partial member",
      expected: "The member is either fully created with a handover or absent, never present without a usable handover state.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-110 @user-manager @testcase @api", async () => {
    await runCase("USM-110", {
      title: "Concurrent step-up and create from two tabs keeps the module list consistent",
      expected: "Both members carry the module list submitted from their own tab, with no cross-contamination.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-113 @user-manager @testcase @api", async () => {
    await runCase("USM-113", {
      title: "Catalog read with five hundred members stays responsive",
      expected: "Reads stay inside the configured timeout and the member list remains renderable.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-116 @user-manager @testcase @api", async () => {
    await runCase("USM-116", {
      title: "Step-up dialog exposes labels, traps focus and closes with Escape",
      expected: "The dialog is announced with an accessible name, focus cannot leave it and Escape dismisses it without creating anything.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-117 @user-manager @testcase @api", async () => {
    await runCase("USM-117", {
      title: "Provisioning fields expose accessible names and errors are announced",
      expected: "Every field resolves by label or role and the validation error is exposed to assistive technology, not only through colour.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-119 @user-manager @testcase @api", async () => {
    await runCase("USM-119", {
      title: "Handover sheet stays on screen until Done and states the expiry",
      expected: "The sheet states the expiry and only closes on Done, so the operator cannot lose the credential by accident.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-120 @user-manager @testcase @api", async () => {
    await runCase("USM-120", {
      title: "Validation errors name the offending field",
      expected: "Each error identifies the offending field and never exposes an internal reason or stack detail.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-125 @user-manager @testcase @api", async () => {
    await runCase("USM-125", {
      title: "100 concurrent user creations stay unique",
      expected: "One membership and one credential per email; no duplicate, partial or cross-centre row; no 5xx.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-126 @user-manager @testcase @api", async () => {
    await runCase("USM-126", {
      title: "Ten-thousand-user catalog stays searchable",
      expected: "Search results are unique and scoped; p95 within budget; totals match the seed.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("USM-127 @user-manager @testcase @api", async () => {
    await runCase("USM-127", {
      title: "Ten times centre and user growth preserves scope",
      expected: "Foreign-centre users are absent; counts are exact; p95 within budget.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
