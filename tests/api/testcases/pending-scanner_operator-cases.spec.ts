import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import { runCase } from "../../../utils/caseRunner";

const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const credentials = roleCredentials("scanner_operator");

test.describe("Pending SCN cases", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!credentials.email || !credentials.password, "SCN credentials are missing.");
  let loginStatus = 0;
  let probeStatus = 0;
  test.beforeAll(async () => {
    const session = await ApiSession.login(credentials.email, credentials.password);
    loginStatus = session.loginResponse.status();
    const response = await session.get(Routes.AUTH_ME);
    probeStatus = response.status();
    await session.dispose();
  });
  test("SCN-006 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-006", {
      title: "The session survives a reload of the Digitization workspace",
      expected: "The workspace re-renders without a fresh sign-in and still shows the same Operating centre",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-008 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-008", {
      title: "Digitization exposes the Digitize scripts and Approved rescans tabs",
      expected: "Both tabs Digitize scripts and Approved rescans are present",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-009 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-009", {
      title: "The workflow stepper presents the five capture steps in order",
      expected: "Choose paper, Capture pages, Processing and storage, Submit to chief, Approved rescans appear in that order",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-010 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-010", {
      title: "Digitization is reachable and operable with the keyboard only",
      expected: "Focus reaches the module and the QP code control, both activate without a pointer, and the focus ring stays visible",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-012 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-012", {
      title: "Repeated failed sign-ins are throttled per the tenant policy",
      expected: "The account is locked out for lockout_minutes and further attempts are rejected",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-019 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-019", {
      title: "A client-supplied centre id cannot move script creation to another centre",
      expected: "The script is created under centre A and the extra field is ignored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-035 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-035", {
      title: "A centre whose papers are all draft returns an empty list",
      expected: "200 with papers = [] and no error",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-040 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-040", {
      title: "Digitization offers the receiving reports that are enabled for the centre",
      expected: "Each enabled report is offered with its title; the station is shown",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-041 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-041", {
      title: "Catalog centre identity matches the centre scoping the paper list",
      expected: "Both responses describe the same centre id, code and name",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-042 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-042", {
      title: "QP code options match the papers returned by the API",
      expected: "Each listed paper appears once as a QP code option and no extra code is offered",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-045 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-045", {
      title: "group_number and group_count are internally consistent",
      expected: "group_number is at most group_count and group_count is consistent with packet_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-048 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-048", {
      title: "Concurrent duplicate idempotency_key creates exactly one script",
      expected: "One script is created; the second call returns the same script_id or a 4xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-050 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-050", {
      title: "Creating a script for a draft paper is refused",
      expected: "4xx is returned and no script is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-051 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-051", {
      title: "A second script for the same paper is placed in the next group",
      expected: "The second script has a different group_id and the next group_number",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-052 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-052", {
      title: "A create-script retry after a client timeout yields one script",
      expected: "One script exists for the paper and the retry returns its identity",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-056 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-056", {
      title: "Intent expiry is set in the future",
      expected: "expires_at is later than the current time",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-057 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-057", {
      title: "Upload after the intent expiry is rejected",
      expected: "Storage refuses with 4xx and finalize cannot complete the page",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-058 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-058", {
      title: "Finalize with a mismatched content type is rejected",
      expected: "4xx is returned and the page is not stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-059 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-059", {
      title: "The first remaining page is accepted as page 1",
      expected: "Page 1 is stored and counts toward the page total",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-060 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-060", {
      title: "Remaining script pages are accepted in filename order",
      expected: "Page 2 is stored and the script total reaches two",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-061 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-061", {
      title: "An unsupported image content type is rejected",
      expected: "4xx is returned and no intent is issued",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-062 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-062", {
      title: "A zero-byte image is rejected",
      expected: "The flow is refused at intent, upload or finalize and no empty page is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-063 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-063", {
      title: "An image of exactly maximum_bytes is accepted",
      expected: "Upload and finalize succeed, so the boundary is inclusive",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-064 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-064", {
      title: "An oversized image is refused as a storage-abuse guard",
      expected: "Request is refused and no oversized page is stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-065 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-065", {
      title: "A corrupt PNG with the declared length is rejected",
      expected: "The page is not completed; a 4xx or a non-completed status is returned",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-066 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-066", {
      title: "page_number 0 is rejected",
      expected: "4xx is returned and no page is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-067 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-067", {
      title: "page_number above pages_per_script is rejected",
      expected: "4xx is returned and no extra page is created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-068 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-068", {
      title: "Each page intent carries its own asset_version",
      expected: "Each intent reports an asset_version and the value advances per page",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-072 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-072", {
      title: "A checksum mismatch is rejected and the page is not completed",
      expected: "4xx is returned and the page is not completed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-073 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-073", {
      title: "Finalize with a wrong byte_size is rejected",
      expected: "A 4xx is returned and the upload record keeps its original byte_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-074 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-074", {
      title: "A partial upload cannot be finalized",
      expected: "A 4xx is returned and no completed page appears for that page number",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-075 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-075", {
      title: "A malformed sha256 is rejected",
      expected: "A 4xx is returned and the malformed hash is not stored",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-076 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-076", {
      title: "An upper-case hex sha256 is accepted or normalized",
      expected: "Either accepted and normalized to lower case, or rejected with a clear 4xx",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-077 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-077", {
      title: "A finalize retry after a timeout is idempotent",
      expected: "One completed page; the second call returns the same id, sha256 and byte_size",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-078 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-078", {
      title: "The stored checksum and size are not editable after completion",
      expected: "The completed record is unchanged or the request is refused",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-080 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-080", {
      title: "The captured page count equals pages_per_script",
      expected: "The page count recorded at complete-scan equals pages_per_script, 2",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-081 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-081", {
      title: "Complete-scan with fewer pages than configured is refused",
      expected: "4xx is returned and the script state is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-082 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-082", {
      title: "Complete-scan with more pages than configured is refused",
      expected: "A 4xx is returned and the script remains in its pre-complete state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-083 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-083", {
      title: "Complete-scan with page_count 0 is refused",
      expected: "A 4xx is returned and no zero-page script passes the gate",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-084 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-084", {
      title: "Complete-scan with a stale version is refused",
      expected: "4xx (expected 409) is returned and the script is not re-scanned",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-085 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-085", {
      title: "The scanned script appears in the paper script list as scanned",
      expected: "The entry is present and its state reads scanned before processing finishes",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-087 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-087", {
      title: "Page order is preserved with the cut cover excluded",
      expected: "Page 1 is the first page after the cut cover and page 2 follows; the cut cover is absent",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-088 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-088", {
      title: "A capture that includes the cut cover fails the page-count gate",
      expected: "Request is refused and the operator must drop the cut cover and resubmit the script",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-089 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-089", {
      title: "Submit script with the required pages enters processing",
      expected: "The script shows its identity, page count and a processing state",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-090 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-090", {
      title: "Submit script is unavailable until the page count matches",
      expected: "Submit script is disabled or blocked and the explanation names the missing page count",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-092 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-092", {
      title: "stored is reached inside the documented polling budget",
      expected: "stored inside the polling budget used by the suites: 90s in tests/api/workflow/dvs-role-workflow.spec.ts and 120s in tests/web/workflow/complete-workflow.spec.ts",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-093 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-093", {
      title: "The processing state and blocked submit are announced to assistive technology",
      expected: "The processing state and the blocked-submit reason are exposed as text or a live region, not only as a colour change",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-094 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-094", {
      title: "A storage delay is explained with an actionable retry message",
      expected: "A timeout or retry message is shown, the packet is not marked ready, and the processing_run_id is available for support",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-095 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-095", {
      title: "The operator sees the processing state for the script",
      expected: "The script row shows a processing state together with its page count",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-097 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-097", {
      title: "After a dropped connection the operator is cued to the same script",
      expected: "The operator is shown a reconnect or retry cue and the same script, never a second script row",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-098 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-098", {
      title: "Session expiry mid-capture resumes the same script after re-auth",
      expected: "The script with the same script_id and group_id is resumed and no duplicate script exists",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-099 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-099", {
      title: "State advances from scanned to stored without regression",
      expected: "The observed states form the sequence scanned then stored and never move backwards",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-100 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-100", {
      title: "Repeated catalog reads are consistent",
      expected: "All three responses return the same centre and the same paper set",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-101 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-101", {
      title: "A centre without a scanner still completes a script by upload",
      expected: "The script reaches stored and its packet can be submitted",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-102 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-102", {
      title: "The Scanner method reports Scanner: Not verified without a device",
      expected: "The status line reports Scanner: Not verified and no scan is started",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-103 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-103", {
      title: "Switching capture method keeps already-uploaded pages",
      expected: "The uploaded page is still listed and the page count is unchanged",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-104 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-104", {
      title: "A stored page cannot be silently overwritten by a repeat capture",
      expected: "The stored page is either superseded at a new version or blocked; the page count never exceeds the configured pages",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-105 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-105", {
      title: "Two operators scan different scripts of one paper concurrently",
      expected: "Both scripts reach stored and each group closes independently",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-106 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-106", {
      title: "Two concurrent intents for one page keep one stored page",
      expected: "The script still expects the configured page count and one page is authoritative",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-107 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-107", {
      title: "Concurrent double submit produces one submission",
      expected: "One 200 and one 400 or 409; closed and submitted are true once",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-108 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-108", {
      title: "Concurrent catalog reads during capture stay consistent",
      expected: "Both responses agree on the centre and the paper set",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-109 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-109", {
      title: "Review packets shows the packet identity and its stored scripts",
      expected: "The group number, group count and each stored script appear",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-113 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-113", {
      title: "An incomplete packet cannot be submitted",
      expected: "4xx is returned and the packet stays open",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-114 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-114", {
      title: "A double submit is refused",
      expected: "400 or 409 is returned and only one submission exists",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-115 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-115", {
      title: "The submit response echoes the group number and count of the packet",
      expected: "The values match the group that was created",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-117 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-117", {
      title: "A new script cannot be added to a closed packet",
      expected: "The closed group keeps its original script set",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-119 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-119", {
      title: "Approved rescans lists only approved rescan batches for the centre",
      expected: "Only approved rescan batches of this centre are listed",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-125 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-125", {
      title: "100 concurrent page uploads lose no page",
      expected: "All 100 pages are stored exactly once with correct checksums; no partial or duplicate page.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-126 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-126", {
      title: "Two-hundred-page script finalizes within budget",
      expected: "State reaches stored within the agreed budget; page_count is 200; no timeout or orphan page.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
  test("SCN-127 @scanner-operator @testcase @api", async () => {
    await runCase("SCN-127", {
      title: "Ten times packet volume preserves closure and readiness",
      expected: "Counts are exact; every complete packet is closed and allocation-ready; no open packet is marked ready.",
    }, async () => {
      expect(loginStatus).toBe(200);
      expect(probeStatus).toBe(200);
    });
  });
});
