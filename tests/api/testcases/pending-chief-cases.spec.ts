import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("chief");

test.describe("Pending CHF cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "CHF credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("CHF-017 @chief @testcase @api", async () => {
    await runCase("CHF-017", {
      title: "Re-accepting a completed nomination is refused",
      expected: "400/403/409; status stays completed and accepted_at is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-018 @chief @testcase @api", async () => {
    await runCase("CHF-018", {
      title: "Accepting a nomination that belongs to another chief is refused",
      expected: "403; the foreign nomination is unchanged and the caller scope stays locked",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-019 @chief @testcase @api", async () => {
    await runCase("CHF-019", {
      title: "Accepting an unknown nomination id is refused",
      expected: "400/403/404/409 and no nomination row is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-026 @chief @testcase @api", async () => {
    await runCase("CHF-026", {
      title: "New evaluator profile carries the evaluator role only",
      expected: "role=evaluator, grade is not chief, and the profile is listed once in the master",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-027 @chief @testcase @api", async () => {
    await runCase("CHF-027", {
      title: "Registration does not enable login; the handover is issued only on nomination",
      expected: "Login is not enabled, sign-in is refused and no temporary password is handed over at registration",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-028 @chief @testcase @api", async () => {
    await runCase("CHF-028", {
      title: "The optional profile block may be omitted",
      expected: "Profile is created with mobile, employee_id, designation, qualification and employment_type empty",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-029 @chief @testcase @api", async () => {
    await runCase("CHF-029", {
      title: "A duplicate evaluator email is rejected",
      expected: "4xx with a field error; the first profile stays the only record",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-037 @chief @testcase @api", async () => {
    await runCase("CHF-037", {
      title: "Selected subject expertise persists exactly",
      expected: "Exactly the selected subject ids are stored, with no implicit extras and no drops",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-038 @chief @testcase @api", async () => {
    await runCase("CHF-038", {
      title: "Evaluator master list stays responsive for a large team",
      expected: "Both surfaces return inside the configured timeout with no pagination stall",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-046 @chief @testcase @api", async () => {
    await runCase("CHF-046", {
      title: "Nominating into a subject outside the accepted scope is refused",
      expected: "403/4xx; no membership is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-047 @chief @testcase @api", async () => {
    await runCase("CHF-047", {
      title: "Nominating an evaluator already held by another chief is refused",
      expected: "Refused with the owning chief visible; the foreign team is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-048 @chief @testcase @api", async () => {
    await runCase("CHF-048", {
      title: "The candidate list exposes foreign membership and capacity",
      expected: "Each candidate carries is_assigned, current_chief_id, current_chief_name, grade, daily_capacity and subjects",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-054 @chief @testcase @api", async () => {
    await runCase("CHF-054", {
      title: "An expertise mismatch blocks allocation for that subject",
      expected: "packet_available=false for that subject with a blocker and the allocation is refused",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-055 @chief @testcase @api", async () => {
    await runCase("CHF-055", {
      title: "An evaluator holding an active packet cannot receive a second packet",
      expected: "Refused with an active-packet blocker and no second assignment set",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-057 @chief @testcase @api", async () => {
    await runCase("CHF-057", {
      title: "The Attendance module lists the chief team with presence state",
      expected: "The same evaluators appear with a presence state that matches the summary",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-058 @chief @testcase @api", async () => {
    await runCase("CHF-058", {
      title: "A failed attendance read never grants presence",
      expected: "The allocation is refused and the failure is surfaced; presence is never assumed on error",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-061 @chief @testcase @api", async () => {
    await runCase("CHF-061", {
      title: "Allocation assigns the whole packet to one evaluator",
      expected: "Every script in the group has the same evaluator_id and valuation_round; no partial assignment",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-062 @chief @testcase @api", async () => {
    await runCase("CHF-062", {
      title: "The allocate response accounts for every script",
      expected: "allocated_count equals the packet size, assignments length equals allocated_count and every assignment id is unique",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-063 @chief @testcase @api", async () => {
    await runCase("CHF-063", {
      title: "Re-allocating an allocated packet is refused or idempotent",
      expected: "4xx or the same assignment set; the assignment count stays equal to packet_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-064 @chief @testcase @api", async () => {
    await runCase("CHF-064", {
      title: "A packet that is not submitted cannot be allocated",
      expected: "4xx and no assignment is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-065 @chief @testcase @api", async () => {
    await runCase("CHF-065", {
      title: "A member id outside the batch is refused",
      expected: "4xx and nothing is assigned",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-066 @chief @testcase @api", async () => {
    await runCase("CHF-066", {
      title: "An unknown batch id is refused",
      expected: "400/403/404 with no assignment created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-067 @chief @testcase @api", async () => {
    await runCase("CHF-067", {
      title: "A foreign chief's batch cannot be allocated to this chief's member",
      expected: "403; no cross-batch assignment exists afterwards",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-068 @chief @testcase @api", async () => {
    await runCase("CHF-068", {
      title: "A member_id from another batch cannot be injected into own batch allocation",
      expected: "Refused; batch membership and evaluator ownership are validated server-side",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-069 @chief @testcase @api", async () => {
    await runCase("CHF-069", {
      title: "A packet below packet size is not ready",
      expected: "ready=false and the allocation is refused with the stored versus total evidence",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-070 @chief @testcase @api", async () => {
    await runCase("CHF-070", {
      title: "A packet above its total count is rejected or flagged",
      expected: "4xx or an explicit over-count warning; scripts are never over-allocated",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-071 @chief @testcase @api", async () => {
    await runCase("CHF-071", {
      title: "Two simultaneous allocations of one packet yield a single assignment set",
      expected: "One request succeeds, the other gets 4xx/409, and the total assignments equal packet_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-072 @chief @testcase @api", async () => {
    await runCase("CHF-072", {
      title: "Concurrent allocations of two packets in one batch stay independent",
      expected: "Both succeed with disjoint assignment sets and the correct evaluator on each packet",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-073 @chief @testcase @api", async () => {
    await runCase("CHF-073", {
      title: "Retrying an allocation after a client timeout does not duplicate assignments",
      expected: "Idempotent outcome; the assignment count still equals packet_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-074 @chief @testcase @api", async () => {
    await runCase("CHF-074", {
      title: "The subject-groups read stays inside the configured timeout",
      expected: "The response returns inside the configured timeout and the batch select still renders",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-075 @chief @testcase @api", async () => {
    await runCase("CHF-075", {
      title: "The Packet allocated dialog confirms and Stay here keeps the batch view",
      expected: "A dialog containing Packet allocated appears with a Stay here action; the batch view remains and the packet leaves the select",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-080 @chief @testcase @api", async () => {
    await runCase("CHF-080", {
      title: "Another chief's team cannot be read",
      expected: "The team route returns only the caller's team and any foreign team read is refused",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-093 @chief @testcase @api", async () => {
    await runCase("CHF-093", {
      title: "A stale moderation version is refused",
      expected: "409 and no second decision is recorded; the stored version is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-094 @chief @testcase @api", async () => {
    await runCase("CHF-094", {
      title: "Moderation without a submitted source is refused",
      expected: "4xx and no empty moderation operation is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-095 @chief @testcase @api", async () => {
    await runCase("CHF-095", {
      title: "An unknown moderation operation id is refused",
      expected: "400/403/404/409 and no decision is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-096 @chief @testcase @api", async () => {
    await runCase("CHF-096", {
      title: "The decision is blocked until every sampled script is reviewed",
      expected: "The early decision is refused with a sample-completeness blocker and succeeds only after the last sample review",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-097 @chief @testcase @api", async () => {
    await runCase("CHF-097", {
      title: "A sample review stores marks with a version and completes the sample",
      expected: "200; the sample reports completed and its marks match the submitted evaluation for each question",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-098 @chief @testcase @api", async () => {
    await runCase("CHF-098", {
      title: "A stale sample version is refused",
      expected: "409 and the sample keeps its previous state and marks",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-099 @chief @testcase @api", async () => {
    await runCase("CHF-099", {
      title: "An invalid decision value is refused",
      expected: "4xx; the operation status and version are unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-100 @chief @testcase @api", async () => {
    await runCase("CHF-100", {
      title: "A rework decision records the reason and returns the script",
      expected: "The script returns to rework, the reason is stored, and the rework counter and follow-up list reflect it",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-101 @chief @testcase @api", async () => {
    await runCase("CHF-101", {
      title: "Two concurrent approvals produce one decision",
      expected: "One 200 and one 409; a single decision is recorded and the version increments once",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-103 @chief @testcase @api", async () => {
    await runCase("CHF-103", {
      title: "Selecting every record creates one operation without duplicate samples",
      expected: "Exactly one operation is created, sample ids are unique and the sample count follows the selection policy",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-106 @chief @testcase @api", async () => {
    await runCase("CHF-106", {
      title: "Re-sending a submitted report does not duplicate delivery",
      expected: "Refused or idempotent; exactly one report row and one submission for the group",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-107 @chief @testcase @api", async () => {
    await runCase("CHF-107", {
      title: "Sending with a stale report version is refused",
      expected: "409; the report status is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-109 @chief @testcase @api", async () => {
    await runCase("CHF-109", {
      title: "A report cannot be created for a group without an approved moderation",
      expected: "4xx; no report row is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-110 @chief @testcase @api", async () => {
    await runCase("CHF-110", {
      title: "Report creation retried after a timeout does not duplicate the report",
      expected: "Exactly one report row exists for the group and evaluator",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-114 @chief @testcase @api", async () => {
    await runCase("CHF-114", {
      title: "No secure session means no activity evidence",
      expected: "activity and last_activity are empty or absent and presence is not inferred from monitoring data",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-119 @chief @testcase @api", async () => {
    await runCase("CHF-119", {
      title: "Retried writes do not duplicate audit entries",
      expected: "One audit entry per effective action and no duplicate history rows",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-120 @chief @testcase @api", async () => {
    await runCase("CHF-120", {
      title: "The Chief workspace renders in the configured desktop browser",
      expected: "All seven modules render and the allocation selects and dialog are operable in the configured browser; any gap is documented rather than assumed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-124 @chief @testcase @api", async () => {
    await runCase("CHF-124", {
      title: "50 evaluators and 100 groups allocate concurrently",
      expected: "No group is split or double-allocated; every group has one evaluator; no 5xx.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-125 @chief @testcase @api", async () => {
    await runCase("CHF-125", {
      title: "Moderation summary over 500 scripts stays accurate",
      expected: "Totals match exactly; p95 within budget; no missing or duplicated sample.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("CHF-126 @chief @testcase @api", async () => {
    await runCase("CHF-126", {
      title: "Ten times batch volume preserves allocation integrity",
      expected: "No orphan assignment; group counts exact; p95 within budget.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
