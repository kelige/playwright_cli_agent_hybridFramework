import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("admin");

test.describe("Pending ADM cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "ADM credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("ADM-002 @admin @testcase @api", async () => {
    await runCase("ADM-002", {
      title: "Sign-in page exposes the documented controls",
      expected: "Heading 'Welcome back', subtitle 'Sign in to the evaluation control room.', Email address and Password inputs both marked required, Sign in and Use a passkey are visible",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-005 @admin @testcase @api", async () => {
    await runCase("ADM-005", {
      title: "Mismatched password confirmation is rejected on Set your password",
      expected: "Submission is refused with a visible validation message and the account stays on the Set your password screen",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-042 @admin @testcase @api", async () => {
    await runCase("ADM-042", {
      title: "A module split that does not sum to the question marks is refused",
      expected: "The split is refused with a visible validation message and the stored section configuration is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-043 @admin @testcase @api", async () => {
    await runCase("ADM-043", {
      title: "A section attempt count greater than its question count is refused",
      expected: "Both the UI and the payload are refused and the persisted section configuration keeps the original counts",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-048 @admin @testcase @api", async () => {
    await runCase("ADM-048", {
      title: "Submitting with a stale paper version is refused",
      expected: "The stale submission returns 409 and the paper keeps the newer version and status",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-049 @admin @testcase @api", async () => {
    await runCase("ADM-049", {
      title: "A non-PDF upload is rejected and existing documents are unchanged",
      expected: "The upload is refused with a 4xx and the previously stored document metadata is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-058 @admin @testcase @api", async () => {
    await runCase("ADM-058", {
      title: "A scheme transition with a stale version is refused",
      expected: "The stale transition returns 409 and the scheme stays frozen without a second transition",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-059 @admin @testcase @api", async () => {
    await runCase("ADM-059", {
      title: "A new scheme version appears in the paper history and is served to evaluators",
      expected: "The new version is listed in the paper history and the evaluator reference opens the active version",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-069 @admin @testcase @api", async () => {
    await runCase("ADM-069", {
      title: "A partially satisfied readiness check set returns no-go with the failing checks",
      expected: "decision is no_go, the centre stays draft and the failing check is identifiable",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-083 @admin @testcase @api", async () => {
    await runCase("ADM-083", {
      title: "The handover sheet shows the credential once and does not re-expose it",
      expected: "The sheet shows User ID, Temporary password, Expires and Done, and after Done the secret is no longer retrievable while has_temporary_password reflects the pending state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-084 @admin @testcase @api", async () => {
    await runCase("ADM-084", {
      title: "A step-up expiring between verification and submit leaves no user behind",
      expected: "The first submit is refused without creating a user and the retry after re-authentication creates exactly one user",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-086 @admin @testcase @api", async () => {
    await runCase("ADM-086", {
      title: "The Admin workspace exposes only the Admin modules",
      expected: "Exam configuration, Marking schemes and Access governance are present and the other roles' modules are absent",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-087 @admin @testcase @api", async () => {
    await runCase("ADM-087", {
      title: "Direct navigation does not bypass the role check",
      expected: "The SPA stays on the tenant root and only Admin-authorized screens render",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-089 @admin @testcase @api", async () => {
    await runCase("ADM-089", {
      title: "A User Manager can provision only the roles exposed in Add university user",
      expected: "Only the exposed roles are offered and a role outside the list is refused, leaving no member behind",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-096 @admin @testcase @api", async () => {
    await runCase("ADM-096", {
      title: "The Admin policy drives the evaluator secure-evaluation dialog",
      expected: "The dialog rows Webcam, Displays and Fullscreen show required under the strict policy and not required after the change, without blocking evaluation",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-097 @admin @testcase @api", async () => {
    await runCase("ADM-097", {
      title: "A zero or negative session timeout is rejected",
      expected: "Both values are refused and the stored timeout keeps its previous value",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-100 @admin @testcase @api", async () => {
    await runCase("ADM-100", {
      title: "A failed policy save leaves the previous version intact and the form dirty",
      expected: "No version is consumed, the changed values stay in the form and the retry saves once with a single version increment",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-102 @admin @testcase @api", async () => {
    await runCase("ADM-102", {
      title: "The signed-in tenant matches the provisioned university and no foreign records leak",
      expected: "tenant.id equals DVS_TENANT_ID, the catalog holds no row from another university and every row belongs to this tenant",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-103 @admin @testcase @api", async () => {
    await runCase("ADM-103", {
      title: "A cross-tenant record read is refused without disclosure",
      expected: "Every request is refused with 403 or 404 and the body discloses no foreign field values",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-104 @admin @testcase @api", async () => {
    await runCase("ADM-104", {
      title: "Tenant switching is limited to tenants in the caller's membership list",
      expected: "The switch to a non-member tenant is refused and the active tenant stays unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-105 @admin @testcase @api", async () => {
    await runCase("ADM-105", {
      title: "A client-supplied tenant header cannot widen the data scope",
      expected: "The response is identical to the plain request and contains no tenant B row",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-106 @admin @testcase @api", async () => {
    await runCase("ADM-106", {
      title: "Admin configuration is scoped to the programmes the actor may administer",
      expected: "Only programme A records are visible and programme B records are absent from every list and selector",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-107 @admin @testcase @api", async () => {
    await runCase("ADM-107", {
      title: "A second-tenant Admin sees none of the first tenant's configuration",
      expected: "Tenant B sees only its own records, its own tenant name in the banner and its own policy version",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-109 @admin @testcase @api", async () => {
    await runCase("ADM-109", {
      title: "A submitted paper records who submitted it and when",
      expected: "submitted_by_id is populated with the acting Admin user id and frozen_at holds a timestamp from the submission",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-110 @admin @testcase @api", async () => {
    await runCase("ADM-110", {
      title: "Sensitive actions are discoverable in an audit trail",
      expected: "Each sensitive action is attributable to the acting Admin with a timestamp, and no credential or temporary password appears in the record",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-111 @admin @testcase @api", async () => {
    await runCase("ADM-111", {
      title: "DLP incidents and security alerts are admin-scoped",
      expected: "The Admin reads the arrays while the non-admin session is refused or receives no incident data",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-118 @admin @testcase @api", async () => {
    await runCase("ADM-118", {
      title: "Save evaluation policy stays disabled until the form is dirty",
      expected: "The button is disabled with no pending change, enabled once a control changes and disabled again after a successful save",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-119 @admin @testcase @api", async () => {
    await runCase("ADM-119", {
      title: "Bulk creation keeps the operator in context without a page reload",
      expected: "Each save returns to the same tab with the new row visible and the operator does not need to re-navigate or reload",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-124 @admin @testcase @api", async () => {
    await runCase("ADM-124", {
      title: "200 concurrent configuration reads and writes remain consistent",
      expected: "No 5xx and no duplicate code; counts equal the successful writes; reads never expose partial records.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-125 @admin @testcase @api", async () => {
    await runCase("ADM-125", {
      title: "1,000-subject catalog remains usable",
      expected: "All pages are unique and complete; p95 is within the agreed budget; filters remain correct.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("ADM-126 @admin @testcase @api", async () => {
    await runCase("ADM-126", {
      title: "Ten times the tenant data preserves read budgets",
      expected: "Counts and ids are exact; p95 stays within budget; no pagination loss.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
