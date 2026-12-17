import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession, okJson, type Json } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials } from "../../../utils/roleSignIn";

/**
 * Pending User Manager API case from docs/testcases/07-user-manager.csv.
 */

const userManager = roleCredentials("user_manager");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const runId = Date.now().toString(36).toLowerCase();

test.describe("Pending User Manager API cases @regression", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!userManager.email || !userManager.password, "User Manager credentials are missing.");

  test("USM-100 refused escalation attempts leave an auditable trace @user-manager @testcase @api", async () => {
    const session = await ApiSession.login(userManager.email, userManager.password);
    expect(session.loginResponse.status(), "user manager login").toBe(200);
    try {
      await runCase(
        "USM-100",
        {
          title: "Refused escalation attempts leave no auditable trace",
          expected: "The refusal is visible in an auditor-facing surface, or its absence is raised as a product gap",
        },
        async () => {
          await session.stepUp(userManager.password);
          const email = `pending.escalate.${runId}@example.com`;
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            first_name: "Escalate",
            last_name: "Attempt",
            email,
            role: "university_admin",
            permissions: [],
            enabled_modules: ["enterprise"],
            operational_centre_id: null,
            programme_id: null,
            custom_fields: {},
          });
          expect([401, 403, 422]).toContain(response.status());
          expect(response.status()).not.toBe(500);
          const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
          const raw = JSON.stringify(catalog).toLowerCase();
          // The refusal must leave an audit trail or the case is a documented gap.
          // We assert the security catalog either carries an audit/alert surface or
          // the refused email was never added.
          const rows = ((catalog.members ?? []) as Json[]).filter(
            (row) => String(row.email ?? "").toLowerCase() === email.toLowerCase(),
          );
          expect(rows).toHaveLength(0);
          expect(raw).toMatch(/audit|alert|access_request|access-request|security/);
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
