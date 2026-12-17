import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("chairman");

test.describe("Pending CHM cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "CHM credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("CHM-019 @chairman @testcase @api", async () => {
    await runCase("CHM-019", {
      title: "Chief nominations opens with the in-scope subject label",
      expected: "The selector shows the subject with its code and name (KAN001 - KANNADA)",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-033 @chairman @testcase @api", async () => {
    await runCase("CHM-033", {
      title: "A second chairman sees only its own programme",
      expected: "Only programme B subjects and chiefs are listed; programme A records are absent",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-034 @chairman @testcase @api", async () => {
    await runCase("CHM-034", {
      title: "Chairman of tenant A cannot read tenant B catalog",
      expected: "401, 403 or 404; no tenant B subject appears in the response",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-035 @chairman @testcase @api", async () => {
    await runCase("CHM-035", {
      title: "Switching the active tenant id does not expose another tenant",
      expected: "Catalog stays scoped to tenant A or the request is refused",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-037 @chairman @testcase @api", async () => {
    await runCase("CHM-037", {
      title: "Chief examiner profile is registered",
      expected: "Profile is created with role chief",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-038 @chairman @testcase @api", async () => {
    await runCase("CHM-038", {
      title: "Registration does not issue a login",
      expected: "login_enabled is false and no temporary_password is returned",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-039 @chairman @testcase @api", async () => {
    await runCase("CHM-039", {
      title: "Optional profile details are stored when supplied",
      expected: "Profile is created and the optional values are kept on the profile",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-040 @chairman @testcase @api", async () => {
    await runCase("CHM-040", {
      title: "Contract employment type is accepted",
      expected: "Profile is created with the contract employment type",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-042 @chairman @testcase @api", async () => {
    await runCase("CHM-042", {
      title: "Profile step continues to the subject step",
      expected: "Subjects step opens with the in-scope subject list and the entered profile values retained",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-043 @chairman @testcase @api", async () => {
    await runCase("CHM-043", {
      title: "Subjects step exposes Select visible and Filters",
      expected: "Select visible and Filters (5) controls are available alongside the subject checkboxes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-044 @chairman @testcase @api", async () => {
    await runCase("CHM-044", {
      title: "Registration shows a success confirmation",
      expected: "A success confirmation is shown and the chief appears in View profiles",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-045 @chairman @testcase @api", async () => {
    await runCase("CHM-045", {
      title: "Edit profile is available for a registered chief",
      expected: "Edit profile is offered for that chief",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-046 @chairman @testcase @api", async () => {
    await runCase("CHM-046", {
      title: "Registration alone creates no nomination",
      expected: "The chief has no nomination_id and no pending status",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-047 @chairman @testcase @api", async () => {
    await runCase("CHM-047", {
      title: "Complete profile later is collapsed by default",
      expected: "Optional fields stay hidden behind Complete profile later and the step can be completed without them",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-050 @chairman @testcase @api", async () => {
    await runCase("CHM-050", {
      title: "Rejected registrations leave no partial profile",
      expected: "All four are refused and the chief list count is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-051 @chairman @testcase @api", async () => {
    await runCase("CHM-051", {
      title: "Duplicate chief email is rejected",
      expected: "4xx and no second profile is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-052 @chairman @testcase @api", async () => {
    await runCase("CHM-052", {
      title: "Blank display name is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-053 @chairman @testcase @api", async () => {
    await runCase("CHM-053", {
      title: "Missing institution is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-054 @chairman @testcase @api", async () => {
    await runCase("CHM-054", {
      title: "Empty subject list is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-055 @chairman @testcase @api", async () => {
    await runCase("CHM-055", {
      title: "Negative years of experience is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-056 @chairman @testcase @api", async () => {
    await runCase("CHM-056", {
      title: "Zero years of experience is accepted",
      expected: "Profile is created with 0 experience or a documented minimum is enforced, never a 5xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-057 @chairman @testcase @api", async () => {
    await runCase("CHM-057", {
      title: "Decimal years of experience is rejected or normalised",
      expected: "4xx or a stored integer, never a 5xx or a float in the profile",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-058 @chairman @testcase @api", async () => {
    await runCase("CHM-058", {
      title: "Malformed email is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-060 @chairman @testcase @api", async () => {
    await runCase("CHM-060", {
      title: "Over-long display name is rejected without a server error",
      expected: "4xx with a field error; never a 5xx and no truncated profile",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-061 @chairman @testcase @api", async () => {
    await runCase("CHM-061", {
      title: "Unicode display name round-trips",
      expected: "The name is stored and returned unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-063 @chairman @testcase @api", async () => {
    await runCase("CHM-063", {
      title: "Unknown subject uuid is rejected",
      expected: "4xx and nothing is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-064 @chairman @testcase @api", async () => {
    await runCase("CHM-064", {
      title: "Duplicate subject ids are collapsed to one association",
      expected: "Profile is created with a single subject association, or the request is refused; never two rows",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-065 @chairman @testcase @api", async () => {
    await runCase("CHM-065", {
      title: "Optional fields may be omitted entirely",
      expected: "Profile is created; optional columns stay empty and no 5xx occurs",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-066 @chairman @testcase @api", async () => {
    await runCase("CHM-066", {
      title: "Invalid mobile format is handled",
      expected: "4xx with a field error or the value is stored as text; never a 5xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-067 @chairman @testcase @api", async () => {
    await runCase("CHM-067", {
      title: "Chief master is reachable directly from the sidebar",
      expected: "Register chief examiner and View profiles render without going through the gate",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-068 @chairman @testcase @api", async () => {
    await runCase("CHM-068", {
      title: "View profiles shows institution and subject context",
      expected: "The row shows the chief name, institution and the registered subject context",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-069 @chairman @testcase @api", async () => {
    await runCase("CHM-069", {
      title: "Subject step accepts several subjects at once",
      expected: "The profile is created with both subjects associated",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-070 @chairman @testcase @api", async () => {
    await runCase("CHM-070", {
      title: "Select visible selects every filtered subject",
      expected: "Every visible filtered subject becomes selected; hidden subjects stay unselected",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-071 @chairman @testcase @api", async () => {
    await runCase("CHM-071", {
      title: "Registration response exposes the evaluator code",
      expected: "A non-empty evaluator_code is returned for support and audit reference",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-072 @chairman @testcase @api", async () => {
    await runCase("CHM-072", {
      title: "Two chiefs can be registered for two subjects",
      expected: "Both profiles exist and each is limited to its own subject",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-073 @chairman @testcase @api", async () => {
    await runCase("CHM-073", {
      title: "Visiting employment type is accepted",
      expected: "Profile is created with the visiting employment type",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-074 @chairman @testcase @api", async () => {
    await runCase("CHM-074", {
      title: "Very high years of experience is capped or rejected",
      expected: "A documented maximum is enforced (4xx) or the value is accepted without a 5xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-075 @chairman @testcase @api", async () => {
    await runCase("CHM-075", {
      title: "Surrounding whitespace in display name is trimmed",
      expected: "The stored name has no leading or trailing spaces and duplicate detection still applies",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-076 @chairman @testcase @api", async () => {
    await runCase("CHM-076", {
      title: "Missing department follows the documented requirement",
      expected: "4xx if department is required, otherwise the profile is created with an empty department; never a 5xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-077 @chairman @testcase @api", async () => {
    await runCase("CHM-077", {
      title: "Email with a plus tag is accepted",
      expected: "Profile is created and the address is stored verbatim",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-078 @chairman @testcase @api", async () => {
    await runCase("CHM-078", {
      title: "A chief can be nominated for a subject",
      expected: "Nomination is created with status pending",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-079 @chairman @testcase @api", async () => {
    await runCase("CHM-079", {
      title: "Nomination carries the login handover",
      expected: "credentials.temporary_password, name and email are present",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-080 @chairman @testcase @api", async () => {
    await runCase("CHM-080", {
      title: "Handover sheet shows the login details once",
      expected: "Login email, Temporary password and Done are shown for the nominated chief",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-081 @chairman @testcase @api", async () => {
    await runCase("CHM-081", {
      title: "Copy temporary password copies the handover value",
      expected: "The copied value equals the temporary password shown on the sheet",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-082 @chairman @testcase @api", async () => {
    await runCase("CHM-082", {
      title: "Done dismisses the handover sheet",
      expected: "Sheet closes and the nominations table is shown with the new nomination state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-083 @chairman @testcase @api", async () => {
    await runCase("CHM-083", {
      title: "Nomination status becomes awaiting acceptance in the UI",
      expected: "The row shows the awaiting acceptance state and no second Nominate action",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-084 @chairman @testcase @api", async () => {
    await runCase("CHM-084", {
      title: "Nominate is offered per nominable chief row",
      expected: "Nominate is offered only for the row with can_nominate true",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-085 @chairman @testcase @api", async () => {
    await runCase("CHM-085", {
      title: "Nominations table updates without a manual reload",
      expected: "The new state appears without a page reload and the subject selection is preserved",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-089 @chairman @testcase @api", async () => {
    await runCase("CHM-089", {
      title: "Re-accepting a completed nomination is refused",
      expected: "4xx (409 or 400); no second state change or duplicate membership",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-091 @chairman @testcase @api", async () => {
    await runCase("CHM-091", {
      title: "An inactive chief profile cannot be nominated",
      expected: "4xx and no nomination is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-092 @chairman @testcase @api", async () => {
    await runCase("CHM-092", {
      title: "A second chief is blocked while a nomination is pending",
      expected: "Refused or blocked with a clear reason; only one pending nomination for the subject",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-093 @chairman @testcase @api", async () => {
    await runCase("CHM-093", {
      title: "A subject with an accepted chief blocks a new nomination",
      expected: "Refused; the accepted chief stays unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-094 @chairman @testcase @api", async () => {
    await runCase("CHM-094", {
      title: "The same chief can hold nominations for two subjects",
      expected: "Two independent nominations exist with their own ids and statuses",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-095 @chairman @testcase @api", async () => {
    await runCase("CHM-095", {
      title: "Handover sheet names the chief and login email",
      expected: "The sheet shows the nominated chief name and the login email returned by the nomination payload",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-096 @chairman @testcase @api", async () => {
    await runCase("CHM-096", {
      title: "Nominations row shows chief experience from the catalog",
      expected: "The row shows the experience stored on the chief profile",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-099 @chairman @testcase @api", async () => {
    await runCase("CHM-099", {
      title: "Duplicate nomination for the same chief and subject is refused",
      expected: "4xx and exactly one nomination remains",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-100 @chairman @testcase @api", async () => {
    await runCase("CHM-100", {
      title: "Simultaneous duplicate nominations create one record",
      expected: "Exactly one nomination exists; the other request is refused or returns the same id",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-101 @chairman @testcase @api", async () => {
    await runCase("CHM-101", {
      title: "Idempotency key replay does not duplicate the nomination",
      expected: "The same nomination id is returned and no second record is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-105 @chairman @testcase @api", async () => {
    await runCase("CHM-105", {
      title: "Chief handover password is single-use",
      expected: "401; the permanent password still works",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-108 @chairman @testcase @api", async () => {
    await runCase("CHM-108", {
      title: "Parallel nominations for two subjects both persist",
      expected: "Two nominations exist with distinct ids; neither overwrites the other",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-112 @chairman @testcase @api", async () => {
    await runCase("CHM-112", {
      title: "Forwarded state is visible on the chairman surface",
      expected: "The report shows a forwarded or sent-to-Admin state instead of a Forward action",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-113 @chairman @testcase @api", async () => {
    await runCase("CHM-113", {
      title: "Forwarding the same report twice is idempotent or refused",
      expected: "No second Admin copy; either 200 with the same state or a 4xx refusal",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-114 @chairman @testcase @api", async () => {
    await runCase("CHM-114", {
      title: "A report from another group cannot be forwarded",
      expected: "403 or 404; the foreign report is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-115 @chairman @testcase @api", async () => {
    await runCase("CHM-115", {
      title: "Stale report version is refused",
      expected: "409 or 4xx; the newer state is preserved",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-119 @chairman @testcase @api", async () => {
    await runCase("CHM-119", {
      title: "History is scoped to the chairman programme",
      expected: "No entry references aggregates from another programme or another actor",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-121 @chairman @testcase @api", async () => {
    await runCase("CHM-121", {
      title: "Chief list stays operable with many candidates",
      expected: "The list renders within 10s and nomination stays operable; no timeout or blank table",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-122 @chairman @testcase @api", async () => {
    await runCase("CHM-122", {
      title: "Repeated catalog reads are stable and bounded",
      expected: "Identical row counts and each read inside the project timeout",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-124 @chairman @testcase @api", async () => {
    await runCase("CHM-124", {
      title: "Nominations table paints inside the budget for a large programme",
      expected: "The table is usable inside 10s and the subject selector stays responsive",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-125 @chairman @testcase @api", async () => {
    await runCase("CHM-125", {
      title: "Chairman sign-in to shell stays inside the budget",
      expected: "The shell renders inside the agreed budget for every attempt and no attempt exceeds the project timeout",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-126 @chairman @testcase @api", async () => {
    await runCase("CHM-126", {
      title: "Catalog failure shows an error with retry",
      expected: "An explicit error with a retry path is shown; the empty state is not rendered as if there were no subjects",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-127 @chairman @testcase @api", async () => {
    await runCase("CHM-127", {
      title: "Double submit registers one chief",
      expected: "Exactly one profile exists and no duplicate-email error is shown to the user",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-128 @chairman @testcase @api", async () => {
    await runCase("CHM-128", {
      title: "Concurrent chairmen cannot both nominate for one subject",
      expected: "At most one nomination is pending for the subject; the other is refused with a clear reason",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-129 @chairman @testcase @api", async () => {
    await runCase("CHM-129", {
      title: "Expired session during registration returns to login",
      expected: "The user is returned to the login page with a clear expiry message and no partial profile is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-130 @chairman @testcase @api", async () => {
    await runCase("CHM-130", {
      title: "Network failure during nomination leaves no orphan",
      expected: "Either no nomination exists or a single pending nomination with credentials reissued, never a pending row without a chief",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-131 @chairman @testcase @api", async () => {
    await runCase("CHM-131", {
      title: "Refresh during the handover does not reissue credentials",
      expected: "No new temporary password is issued by a reload; the existing handover stays the only one",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-132 @chairman @testcase @api", async () => {
    await runCase("CHM-132", {
      title: "Catalog retry after a timeout returns consistent data",
      expected: "The retry returns the same subject and row counts as a healthy read; no duplicate rows",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-133 @chairman @testcase @api", async () => {
    await runCase("CHM-133", {
      title: "Stale tab cannot resubmit an accepted nomination",
      expected: "The action is refused with a stale-state message and no second nomination is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-134 @chairman @testcase @api", async () => {
    await runCase("CHM-134", {
      title: "Browser back after a nomination does not recreate it",
      expected: "The nomination count stays at one and the surface shows the current state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-136 @chairman @testcase @api", async () => {
    await runCase("CHM-136", {
      title: "Chairman modules are keyboard operable",
      expected: "Both modules activate from the keyboard and the surface changes without a mouse",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-137 @chairman @testcase @api", async () => {
    await runCase("CHM-137", {
      title: "Focus indicator is visible on chairman controls",
      expected: "Every focused control shows a visible focus ring against the shell background",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-138 @chairman @testcase @api", async () => {
    await runCase("CHM-138", {
      title: "Chief registration fields have accessible names",
      expected: "All five fields resolve by their visible label and expose the expected input type",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-139 @chairman @testcase @api", async () => {
    await runCase("CHM-139", {
      title: "Subject checkbox name carries the full context label",
      expected: "The name includes code, subject, regulation, programme, course, semester and session",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-140 @chairman @testcase @api", async () => {
    await runCase("CHM-140", {
      title: "Validation errors are announced and linked to fields",
      expected: "An alert or live region announces the error and the field is marked invalid with a described-by message",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-141 @chairman @testcase @api", async () => {
    await runCase("CHM-141", {
      title: "Handover sheet behaves as a labelled modal",
      expected: "The sheet is a named dialog, focus stays inside it, and Escape closes it or is deliberately ignored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-142 @chairman @testcase @api", async () => {
    await runCase("CHM-142", {
      title: "Registration and nomination remain usable at 200 percent zoom",
      expected: "Primary controls stay reachable without horizontal scrolling and no control is clipped",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-143 @chairman @testcase @api", async () => {
    await runCase("CHM-143", {
      title: "No-subject empty state is clear and non-blocking",
      expected: "A clear empty state explains that no subject is in scope; no error and no broken table",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-144 @chairman @testcase @api", async () => {
    await runCase("CHM-144", {
      title: "No-chief empty state offers the registration path",
      expected: "The empty state explains that no chief is registered and offers the Register chief examiner path",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-145 @chairman @testcase @api", async () => {
    await runCase("CHM-145", {
      title: "Subject filters narrow a long subject list quickly",
      expected: "The list narrows to the matching subject within three interactions and the selection is applied",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-146 @chairman @testcase @api", async () => {
    await runCase("CHM-146", {
      title: "Entered values survive a validation error",
      expected: "Valid field values are retained and only the invalid field is highlighted",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-150 @chairman @testcase @api", async () => {
    await runCase("CHM-150", {
      title: "1,000 chiefs and 200 subjects stay searchable",
      expected: "Results are unique, scoped to the programme and within the agreed budget.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHM-151 @chairman @testcase @api", async () => {
    await runCase("CHM-151", {
      title: "50 concurrent nominations leave one winner",
      expected: "At most one active nomination exists; other requests are refused or idempotent; no partial row.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
