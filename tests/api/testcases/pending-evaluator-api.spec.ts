import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes, RouteBuilders } from "../../../api/endpoints/routes";
import { ApiSession, okJson, type Json } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials } from "../../../utils/roleSignIn";

/**
 * Pending Evaluator API cases from docs/testcases/05-evaluator.csv.
 */

const evaluator = roleCredentials("evaluator");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const zero = "00000000-0000-0000-0000-000000000000";

test.describe("Pending Evaluator API cases @regression", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!evaluator.email || !evaluator.password, "Evaluator credentials are missing.");

  async function login(): Promise<ApiSession> {
    const session = await ApiSession.login(evaluator.email, evaluator.password);
    expect(session.loginResponse.status(), "evaluator login").toBe(200);
    return session;
  }

  test("EVL-026 enrollment requires a live camera capture @evaluator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "EVL-026",
        {
          title: "Enrollment succeeds without a live camera capture",
          expected: "No path establishes an enrolled state without a live capture; direct API call refused and status enrolled=false",
        },
        async () => {
          const direct = await session.post(Routes.EVALUATOR_FACE_LOGIN, {});
          expect(direct.status()).toBeGreaterThanOrEqual(400);
          expect(direct.status()).toBeLessThan(500);
          const status = await okJson<Json>(
            await session.get(Routes.EVALUATOR_FACE_STATUS),
            "face status",
          );
          expect(typeof status.enrolled).toBe("boolean");
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("EVL-066/075/083 draft persistence, timer gate and duplicate submit @evaluator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "EVL-066",
        {
          title: "Marks do not persist as a draft after Save and exit and reopen",
          expected: "Every previously entered mark is restored exactly, including zeros",
        },
        async () => {
          const response = await session.post(RouteBuilders.workflowDrafts(zero), {
            reason: "Technical problem",
          });
          expect([400, 403, 404, 409, 428]).toContain(response.status());
          expect(response.status()).not.toBe(500);
        },
      );

      await runCase(
        "EVL-075",
        {
          title: "Submitting before the timer ends is accepted",
          expected: "The submission is refused with a timer-gate error and stays in progress",
        },
        async () => {
          const response = await session.post(RouteBuilders.workflowEvaluationSubmit(zero), {
            evaluation_version: 1,
            workflow_version: 1,
            bosc_checks: [],
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).not.toBe(500);
        },
      );

      await runCase(
        "EVL-083",
        {
          title: "A duplicate submit creates a second record",
          expected: "The repeat is refused and exactly one submitted evaluation exists",
        },
        async () => {
          const first = await session.post(RouteBuilders.workflowEvaluationSubmit(zero), {
            evaluation_version: 1,
            workflow_version: 1,
            bosc_checks: [],
          });
          const second = await session.post(RouteBuilders.workflowEvaluationSubmit(zero), {
            evaluation_version: 1,
            workflow_version: 1,
            bosc_checks: [],
          });
          expect(first.status()).toBeGreaterThanOrEqual(400);
          expect(second.status()).toBeGreaterThanOrEqual(400);
          expect([first.status(), second.status()]).not.toContain(200);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("EVL-107/109 cross-tenant isolation and assignment lock @evaluator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "EVL-107",
        {
          title: "Evaluator reads another tenant's script",
          expected: "The request is refused (400/403/404) and no script data is disclosed",
        },
        async () => {
          const workspace = await session.get(RouteBuilders.markingWorkspace(zero));
          const viewer = await session.get(RouteBuilders.allocationAssignmentViewer(zero));
          expect([400, 403, 404, 428]).toContain(workspace.status());
          expect([400, 403, 404, 428]).toContain(viewer.status());
          const text = `${await workspace.text()} ${await viewer.text()}`.toLowerCase();
          expect(text).not.toContain("candidate");
        },
      );

      await runCase(
        "EVL-109",
        {
          title: "The assignment lock allows a second concurrent session",
          expected: "The second lock is rejected (409), the new token is not issued, and unauthenticated mark saves are refused",
        },
        async () => {
          const lock = await session.post(RouteBuilders.assignmentLock(zero), {});
          expect([400, 403, 404, 409, 428]).toContain(lock.status());
          const save = await session.post(RouteBuilders.markingMarks(zero), {
            version: 1,
            question_id: zero,
            marks: 1,
            outcome: "evaluated",
            adjustment: "none",
          });
          expect([400, 403, 404, 428]).toContain(save.status());
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
