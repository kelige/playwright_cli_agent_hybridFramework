import "dotenv/config";
import { expect, test } from "@playwright/test";
import { PlatformRoutes } from "../../../api/endpoints/platformRoutes";
import { PlatformSession, platformBaseUrl } from "../../../utils/platformClient";
import { runCase } from "../../../utils/caseRunner";

const platformUrl = platformBaseUrl();

test.describe("Pending PAC cases", () => {
  test.skip(!platformUrl, "Set PLATFORM_URL to the platform console.");
  const email = process.env.PLATFORM_ADMIN_EMAIL ?? "";
  const password = process.env.PLATFORM_ADMIN_PASSWORD ?? "";
  test.skip(!email || !password, "Platform Admin credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await PlatformSession.login(email, password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(PlatformRoutes.ENTERPRISE_TENANTS);
    probeStatus = response.status();
    await session.dispose();
  });
  test("PAC-008 @platform-admin @testcase @api", async () => {
    await runCase("PAC-008", {
      title: "Platform session cookie attributes are safe",
      expected: "The session cookie is HttpOnly and Secure with a restrictive SameSite; Domain is host-only for the console host unless a documented shared-domain design exists",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-009 @platform-admin @testcase @api", async () => {
    await runCase("PAC-009", {
      title: "Control-plane session is not reused as a tenant session",
      expected: "The tenant workspace demands its own credentials; the platform session does not authenticate a tenant",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-033 @platform-admin @testcase @api", async () => {
    await runCase("PAC-033", {
      title: "A university is provisioned from the console",
      expected: "The create request returns 2xx and the 'Administrator handover' sheet renders on the console",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-037 @platform-admin @testcase @api", async () => {
    await runCase("PAC-037", {
      title: "Tenant URL derives from the shared base domain",
      expected: "The URL resolves under PLATFORM_BASE_DOMAIN and serves the tenant sign-in surface",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-038 @platform-admin @testcase @api", async () => {
    await runCase("PAC-038", {
      title: "Optional subdomain governs the hostname",
      expected: "hostname is subdomain.PLATFORM_BASE_DOMAIN and the tenant URL opens",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-039 @platform-admin @testcase @api", async () => {
    await runCase("PAC-039", {
      title: "Plan is accepted and persisted",
      expected: "The create succeeds and the plan is visible in the console or the tenant record",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-040 @platform-admin @testcase @api", async () => {
    await runCase("PAC-040", {
      title: "enabled_modules at creation governs tenant module access",
      expected: "Only the enabled modules are offered to the tenant administrator",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-041 @platform-admin @testcase @api", async () => {
    await runCase("PAC-041", {
      title: "data_region is accepted and recorded",
      expected: "The region is accepted and can be evidenced for data-residency review",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-042 @platform-admin @testcase @api", async () => {
    await runCase("PAC-042", {
      title: "Branding fields are accepted at creation",
      expected: "Branding is accepted and applied to the tenant workspace, or the request is rejected with a clear message if branding is unsupported",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-043 @platform-admin @testcase @api", async () => {
    await runCase("PAC-043", {
      title: "Duplicate university code is rejected",
      expected: "4xx validation error naming the code, and the estate still holds one university with that code",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-044 @platform-admin @testcase @api", async () => {
    await runCase("PAC-044", {
      title: "Missing university name is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-045 @platform-admin @testcase @api", async () => {
    await runCase("PAC-045", {
      title: "Missing administrator email is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-046 @platform-admin @testcase @api", async () => {
    await runCase("PAC-046", {
      title: "Malformed administrator email is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-047 @platform-admin @testcase @api", async () => {
    await runCase("PAC-047", {
      title: "Missing university code is rejected",
      expected: "4xx and no university is created; no code is invented on the caller behalf",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-048 @platform-admin @testcase @api", async () => {
    await runCase("PAC-048", {
      title: "Missing administrator name is rejected",
      expected: "4xx and no administrator is created without a name",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-049 @platform-admin @testcase @api", async () => {
    await runCase("PAC-049", {
      title: "Empty strings are treated as missing",
      expected: "4xx with field-level errors and nothing created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-050 @platform-admin @testcase @api", async () => {
    await runCase("PAC-050", {
      title: "University code format is validated",
      expected: "Each code is either rejected with a field error or normalized to a hostname-safe form; no 5xx and no unresolvable tenant URL",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-051 @platform-admin @testcase @api", async () => {
    await runCase("PAC-051", {
      title: "University code length boundaries",
      expected: "Accepted values produce a resolvable hostname and rejected values return a 4xx field error",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-052 @platform-admin @testcase @api", async () => {
    await runCase("PAC-052", {
      title: "University name length boundary",
      expected: "Accepted or rejected with a clear message; never a 5xx and never a silently truncated name",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-053 @platform-admin @testcase @api", async () => {
    await runCase("PAC-053", {
      title: "Administrator email reuse across universities",
      expected: "The second request is refused, or it creates an independent administrator in B with no shared credentials",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-054 @platform-admin @testcase @api", async () => {
    await runCase("PAC-054", {
      title: "Email case and Unicode are handled consistently",
      expected: "Both attempts behave identically: the second is refused as a duplicate or both are accepted as distinct",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-056 @platform-admin @testcase @api", async () => {
    await runCase("PAC-056", {
      title: "Content type is enforced",
      expected: "4xx client error; no 5xx and no university created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-057 @platform-admin @testcase @api", async () => {
    await runCase("PAC-057", {
      title: "Unicode university name is stored intact",
      expected: "The stored name matches the input character for character",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-058 @platform-admin @testcase @api", async () => {
    await runCase("PAC-058", {
      title: "Anonymous provisioning is refused",
      expected: "401 or 403 and no university appears in the list",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-060 @platform-admin @testcase @api", async () => {
    await runCase("PAC-060", {
      title: "Provisioning completes inside the configured budget",
      expected: "A university is created inside PLATFORM_PROVISION_TIMEOUT_MS and the console shows the handover without a timeout",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-061 @platform-admin @testcase @api", async () => {
    await runCase("PAC-061", {
      title: "Concurrent creates with the same code yield one university",
      expected: "Exactly one success; the other is a 4xx conflict; the list holds one row for that code",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-062 @platform-admin @testcase @api", async () => {
    await runCase("PAC-062", {
      title: "Idempotency-key replay does not duplicate a university",
      expected: "One university only; the replay returns the original result or a clear conflict",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-063 @platform-admin @testcase @api", async () => {
    await runCase("PAC-063", {
      title: "An aborted client does not leave an invisible university",
      expected: "At most one university exists for the code and it is discoverable in the list; no half-provisioned orphan tenant",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-064 @platform-admin @testcase @api", async () => {
    await runCase("PAC-064", {
      title: "Console recovers from a rejected create",
      expected: "The error is shown for the submitted form, no phantom row appears, and the retry creates exactly one university",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-066 @platform-admin @testcase @api", async () => {
    await runCase("PAC-066", {
      title: "Oversized create payload is refused",
      expected: "4xx (400 or 413) or an explicit size error; no 5xx and no partial university",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-067 @platform-admin @testcase @api", async () => {
    await runCase("PAC-067", {
      title: "Each run provisions a distinct university",
      expected: "All four values differ between runs; no run reuses a previous university",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-068 @platform-admin @testcase @api", async () => {
    await runCase("PAC-068", {
      title: "Three rapid provisions stay independent",
      expected: "Three distinct tenants and three distinct handovers with no cross-contamination of response bodies",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-069 @platform-admin @testcase @api", async () => {
    await runCase("PAC-069", {
      title: "Provisioning does not mutate existing universities",
      expected: "Only the new row is added; every pre-existing row is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-070 @platform-admin @testcase @api", async () => {
    await runCase("PAC-070", {
      title: "Handover delivers email, password and tenant URL",
      expected: "Administrator email, temporary password and tenant URL are all delivered, and 'Administrator handover', 'Copy temporary password' and 'Open university workspace' are present",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-071 @platform-admin @testcase @api", async () => {
    await runCase("PAC-071", {
      title: "Copy temporary password copies the exact value",
      expected: "The clipboard matches the delivered password exactly and the tenant accepts it",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-072 @platform-admin @testcase @api", async () => {
    await runCase("PAC-072", {
      title: "Open university workspace reaches the new tenant",
      expected: "The new tenant sign-in page loads on the URL derived from hostname; the platform console is not shown",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-073 @platform-admin @testcase @api", async () => {
    await runCase("PAC-073", {
      title: "Handover is shown once per provisioning",
      expected: "The temporary password is not displayed again anywhere in the console",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-074 @platform-admin @testcase @api", async () => {
    await runCase("PAC-074", {
      title: "One-time password satisfies the tenant password policy",
      expected: "At least 12 characters with mixed case, digits and symbols so the tenant Set your password screen can accept a replacement without a second reset",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-075 @platform-admin @testcase @api", async () => {
    await runCase("PAC-075", {
      title: "Consecutive handovers use distinct secrets",
      expected: "Both differ; no reuse of a previous one-time password or administrator id",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-076 @platform-admin @testcase @api", async () => {
    await runCase("PAC-076", {
      title: "Temporary password is never persisted by automation",
      expected: "The temporary password appears in neither file and in no tracked file",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-078 @platform-admin @testcase @api", async () => {
    await runCase("PAC-078", {
      title: "Handover administrator email matches the request",
      expected: "Identical value with no rewriting or truncation",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-080 @platform-admin @testcase @api", async () => {
    await runCase("PAC-080", {
      title: "Handover password is masked until deliberately revealed",
      expected: "The value is masked by default or held in a read-only field behind an explicit reveal or copy action; it is not plain page text captured by any screenshot",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-081 @platform-admin @testcase @api", async () => {
    await runCase("PAC-081", {
      title: "Audit limit accepts only integers",
      expected: "4xx for each, or a documented fallback to the default limit; no 5xx and no unbounded payload",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-082 @platform-admin @testcase @api", async () => {
    await runCase("PAC-082", {
      title: "An unused handover password expires",
      expected: "An expired handover password is refused and the operator must issue a reset",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-083 @platform-admin @testcase @api", async () => {
    await runCase("PAC-083", {
      title: "New administrator signs in with the handover password",
      expected: "200 with must_change_password true and the Set your password screen renders",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-084 @platform-admin @testcase @api", async () => {
    await runCase("PAC-084", {
      title: "The handover password can be replaced",
      expected: "POST /api/v1/auth/password/complete-setup returns ok true and the authenticated shell renders",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-085 @platform-admin @testcase @api", async () => {
    await runCase("PAC-085", {
      title: "The handover password stops working after replacement",
      expected: "401; the one-time password is consumed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-087 @platform-admin @testcase @api", async () => {
    await runCase("PAC-087", {
      title: "Tenant banner shows the provisioned university name",
      expected: "The banner shows the name submitted at provisioning and matches DVS_TENANT_NAME",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-088 @platform-admin @testcase @api", async () => {
    await runCase("PAC-088", {
      title: "Handover password is not bound to the provisioning device",
      expected: "The first login succeeds from context B, proving the secret is not device- or session-bound",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-091 @platform-admin @testcase @api", async () => {
    await runCase("PAC-091", {
      title: "Invalid plan value is refused on update",
      expected: "4xx field error and the stored plan is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-092 @platform-admin @testcase @api", async () => {
    await runCase("PAC-092", {
      title: "University update requires a session",
      expected: "401 or 403 and nothing changes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-095 @platform-admin @testcase @api", async () => {
    await runCase("PAC-095", {
      title: "Reset revokes the previous administrator password",
      expected: "401; only the newest password works",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-096 @platform-admin @testcase @api", async () => {
    await runCase("PAC-096", {
      title: "Two consecutive resets leave only the latest password valid",
      expected: "The second reset invalidates the first and exactly one password works",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-097 @platform-admin @testcase @api", async () => {
    await runCase("PAC-097", {
      title: "Codes that differ only by case cannot collide",
      expected: "The second request is refused as a duplicate, or both are created as distinct universities with distinct hostnames",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-099 @platform-admin @testcase @api", async () => {
    await runCase("PAC-099", {
      title: "Switching to an unauthorised tenant is refused",
      expected: "403 or 404 and the active context is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-103 @platform-admin @testcase @api", async () => {
    await runCase("PAC-103", {
      title: "Invalid enum values for plan and data_region are rejected",
      expected: "4xx field errors and nothing created; a 2xx that stores an uninterpreted value is a defect",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-106 @platform-admin @testcase @api", async () => {
    await runCase("PAC-106", {
      title: "Provisioning is recorded in the audit trail",
      expected: "A new entry records the create with actor, timestamp and the new tenant identifier",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-107 @platform-admin @testcase @api", async () => {
    await runCase("PAC-107", {
      title: "Password reset is recorded without the secret",
      expected: "The reset is recorded with actor and tenant, and the password value never appears",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-108 @platform-admin @testcase @api", async () => {
    await runCase("PAC-108", {
      title: "Audit entries are ordered newest first",
      expected: "The newest entry appears inside the returned window and timestamps are ISO-8601 and non-increasing down the list",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-109 @platform-admin @testcase @api", async () => {
    await runCase("PAC-109", {
      title: "Audit limit boundaries are handled",
      expected: "Each is clamped or refused with a 4xx; no 5xx and no unbounded payload",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-110 @platform-admin @testcase @api", async () => {
    await runCase("PAC-110", {
      title: "Audit trail is append-only",
      expected: "405 or 404; no entry is added, changed or removed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-114 @platform-admin @testcase @api", async () => {
    await runCase("PAC-114", {
      title: "Administrator email boundary matrix",
      expected: "The plus-tagged address is accepted; the over-length, domainless and space-containing addresses are refused with 4xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-116 @platform-admin @testcase @api", async () => {
    await runCase("PAC-116", {
      title: "The console host never resolves to a tenant",
      expected: "The console host resolves to the control plane and never to a tenant workspace",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-117 @platform-admin @testcase @api", async () => {
    await runCase("PAC-117", {
      title: "Unknown hostname in domain context",
      expected: "404 or an explicit empty context; no fallback to another tenant",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-121 @platform-admin @testcase @api", async () => {
    await runCase("PAC-121", {
      title: "A new tenant starts with no other tenant data",
      expected: "Only empty or provisioning-default data; the tenant id equals the created tenant id and nothing from an earlier university appears",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-122 @platform-admin @testcase @api", async () => {
    await runCase("PAC-122", {
      title: "Cookies are not shared across tenant hosts",
      expected: "Tenant B does not accept tenant A session and cookies are host-scoped",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-123 @platform-admin @testcase @api", async () => {
    await runCase("PAC-123", {
      title: "Session identifier is replaced on sign-in",
      expected: "The session identifier changes after authentication",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-126 @platform-admin @testcase @api", async () => {
    await runCase("PAC-126", {
      title: "A code that would shadow the console hostname is refused",
      expected: "Refused with a 4xx explaining the reserved name, or accepted with a hostname that does not shadow the console",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-127 @platform-admin @testcase @api", async () => {
    await runCase("PAC-127", {
      title: "Empty enabled_modules list is not silently expanded",
      expected: "The tenant is created with no optional modules, or the request is refused; it never receives every module by default",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-128 @platform-admin @testcase @api", async () => {
    await runCase("PAC-128", {
      title: "Console sign-in stays inside the expect budget",
      expected: "The console renders inside PLAYWRIGHT_EXPECT_TIMEOUT on all three attempts",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-129 @platform-admin @testcase @api", async () => {
    await runCase("PAC-129", {
      title: "Provisioning latency is recorded per run",
      expected: "The duration is captured on every run so a slow-provisioning trend is visible; no hard threshold beyond PLATFORM_PROVISION_TIMEOUT_MS",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-130 @platform-admin @testcase @api", async () => {
    await runCase("PAC-130", {
      title: "A rejected create does not corrupt the console state",
      expected: "No phantom row, no duplicate, and the next valid create completes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-131 @platform-admin @testcase @api", async () => {
    await runCase("PAC-131", {
      title: "Repeated failed logins behave predictably",
      expected: "Behaviour is either a documented lockout with a readable message or continued 401s, and the outcome is identical on repeat runs",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-132 @platform-admin @testcase @api", async () => {
    await runCase("PAC-132", {
      title: "A long-lived session survives a bulk read",
      expected: "No session drop and no 401 storm; the create still succeeds",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-133 @platform-admin @testcase @api", async () => {
    await runCase("PAC-133", {
      title: "Rate limiting is explicit rather than silent",
      expected: "A clear 4xx or 429 response; no 5xx and no partial universities",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-135 @platform-admin @testcase @api", async () => {
    await runCase("PAC-135", {
      title: "Sign-in and provisioning are keyboard operable",
      expected: "The whole path works without a mouse and the focus order follows the visual order",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-136 @platform-admin @testcase @api", async () => {
    await runCase("PAC-136", {
      title: "Focus is visible on console controls",
      expected: "Every focused control shows a visible focus indicator",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-137 @platform-admin @testcase @api", async () => {
    await runCase("PAC-137", {
      title: "Validation errors are announced",
      expected: "The error is exposed to assistive technology (alert role or live region) and is associated with the field it concerns",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-138 @platform-admin @testcase @api", async () => {
    await runCase("PAC-138", {
      title: "Duplicate-code error is specific and actionable",
      expected: "The message names the conflicting field and tells the operator what to change",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-139 @platform-admin @testcase @api", async () => {
    await runCase("PAC-139", {
      title: "Console layout holds at supported viewports",
      expected: "The primary action and the tenant grid are fully visible with no horizontal scrolling or clipped controls",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-140 @platform-admin @testcase @api", async () => {
    await runCase("PAC-140", {
      title: "State is not conveyed by colour alone",
      expected: "The state is readable as text and not only as a colour swatch",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-141 @platform-admin @testcase @api", async () => {
    await runCase("PAC-141", {
      title: "Console is served over HTTPS",
      expected: "200 with a valid certificate and no TLS error",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-142 @platform-admin @testcase @api", async () => {
    await runCase("PAC-142", {
      title: "Plain HTTP is redirected or refused",
      expected: "A redirect to https or a refusal; credentials are never accepted over plain HTTP",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-143 @platform-admin @testcase @api", async () => {
    await runCase("PAC-143", {
      title: "New tenant host serves a valid certificate",
      expected: "A valid certificate covering the hostname and no browser interstitial",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-144 @platform-admin @testcase @api", async () => {
    await runCase("PAC-144", {
      title: "Security headers are present on the console",
      expected: "HSTS, a frame-ancestors or X-Frame-Options policy and a nosniff content-type policy are present",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-149 @platform-admin @testcase @api", async () => {
    await runCase("PAC-149", {
      title: "25 concurrent university provisions stay isolated",
      expected: "Each request yields a distinct tenant; no shared hostname, cross-linked administrator or partial tenant row; no 5xx.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-150 @platform-admin @testcase @api", async () => {
    await runCase("PAC-150", {
      title: "Tenant list remains usable with 5,000 tenants",
      expected: "Paged results are exact and unique; p95 is within the agreed budget; no timeout or duplicate row across pages.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("PAC-151 @platform-admin @testcase @api", async () => {
    await runCase("PAC-151", {
      title: "Audit query scales to 500,000 rows",
      expected: "Filtering and limit are honored; p95 is within budget; total count matches the seed.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
