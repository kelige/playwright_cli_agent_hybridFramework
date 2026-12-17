import "dotenv/config";
import * as fs from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { ApiSession, okJson, schemaErrors, type Json } from "../../../utils/apiClient";
import { RouteBuilders, Routes } from "../../../api/endpoints/routes";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials, signInRole } from "../../../utils/roleSignIn";

/**
 * Scanner Operator test cases — docs/testcases/06-scanner-operator.csv.
 * Signs in with the Scanner's own account; defects are recorded, not thrown.
 */

const scanner = roleCredentials("scanner_operator");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const writes = process.env.DVS_ALLOW_WRITES === "true";
const paperConfig = JSON.parse(
  fs.readFileSync("testdata/dvs_paper_config.json", "utf-8"),
) as { paper: { scriptsPerPacket: number; pagesPerScript: number } };

/** 1x1 PNG used as a synthetic scanned page. */
const PAGE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

/** Reads the ids saved by the workflow. */
function runIds(): Record<string, string> {
  try {
    const state = JSON.parse(
      fs.readFileSync("playwright/.auth/dvs-run-state.json", "utf-8"),
    ) as { ids?: Record<string, string> };
    return state.ids ?? {};
  } catch {
    return {};
  }
}

test.describe("Scanner Operator test cases @regression", () => {
  test.skip(!tenant, "Run `npm run test:platform` so the workflow provisions a university.");
  test.skip(!scanner.email || !scanner.password, "No Scanner account yet; run `npm run test:platform`.");

  test.use({ storageState: { cookies: [], origins: [] } });

  test("SCN-001/002/003 workspace and centre scope @scanner-operator @testcase", async ({ page }) => {
    const state = await signInRole(page, "scanner_operator");
    await runCase(
      "SCN-001",
      { title: "Scanner sign-in does not reach the Digitization shell", expected: "shell and Digitization navigation render" },
      async () => {
        expect(state, "Scanner post-login state").toBe("shell");
        await expect(
          page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Digitization", exact: true }),
        ).toBeVisible();
      },
    );

    await runCase(
      "SCN-002",
      { title: "Scanner primary navigation exposes foreign modules", expected: "Digitization only" },
      async () => {
        const nav = page.getByRole("navigation", { name: "Primary navigation" });
        await expect(nav.getByRole("button", { name: "Digitization", exact: true })).toBeVisible();
        for (const foreign of ["Access governance", "Evaluation desk", "Allocation engine"]) {
          await expect(nav.getByRole("button", { name: foreign, exact: true })).toHaveCount(0);
        }
      },
    );

    await runCase(
      "SCN-003",
      { title: "Scanner operating centre does not match its assignment", expected: "catalog centre id matches the provisioned centre" },
      async () => {
        const centreId = runIds().centre;
        expect(centreId, "provisioned centre id").toBeTruthy();
        await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Digitization", exact: true }).click();
        await expect(page.getByText(/Operating centre/i).first()).toBeVisible({ timeout: 30_000 });

        const session = await ApiSession.login(scanner.email, scanner.password);
        try {
          const catalog = await okJson<Json>(await session.get(Routes.RECEIVING_GUIDED_CATALOG), "receiving catalog");
          expect(schemaErrors("receiving_guided_catalog", catalog)).toBe("");
          expect(catalog.centre?.id).toBe(centreId);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("SCN-004/005/020/021/022/023 identity and authorization @scanner-operator @testcase", async () => {
    const session = await ApiSession.login(scanner.email, scanner.password);
    try {
      await runCase(
        "SCN-004",
        { title: "auth/me reports the wrong Scanner role", expected: "role = scanner_operator" },
        async () => {
          const me = await okJson<Json>(await session.get(Routes.AUTH_ME), "auth/me");
          expect(schemaErrors("auth_me", me)).toBe("");
          expect(me.role).toBe("scanner_operator");
        },
      );

      await runCase(
        "SCN-005",
        { title: "auth/me enables modules beyond Digitization", expected: "enabled_modules contains only digitization" },
        async () => {
          const me = await okJson<Json>(await session.get(Routes.AUTH_ME), "auth/me");
          expect(schemaErrors("auth_me", me)).toBe("");
          const modules = (me.enabled_modules as unknown[]).map((module) => String(module).toLowerCase());
          expect(modules).toEqual(["digitization"]);
        },
      );

      await runCase(
        "SCN-021",
        { title: "Scanner reads the configuration catalog", expected: "403" },
        async () => expect((await session.get(Routes.CONFIGURATION_CATALOG)).status()).toBe(403),
      );

      await runCase(
        "SCN-022",
        { title: "Scanner reads the Chief examiner summary", expected: "403 with no Chief data" },
        async () => {
          const response = await session.get(Routes.CHIEF_SUMMARY);
          expect(response.status()).toBe(403);
        },
      );

      await runCase(
        "SCN-023",
        { title: "Scanner reads the security catalog", expected: "403 with no membership data" },
        async () => expect((await session.get(Routes.SECURITY_CATALOG)).status()).toBe(403),
      );
    } finally {
      await session.dispose();
    }

    await runCase(
      "SCN-020",
      { title: "Unauthenticated receiving catalog read succeeds", expected: "401 or 403 without tenant data" },
      async () => {
        const { request } = await import("@playwright/test");
        const api = await request.newContext({ baseURL: `${tenant}/`, ignoreHTTPSErrors: true });
        try {
          const response = await api.get(Routes.RECEIVING_GUIDED_CATALOG.replace(/^\//, ""));
          expect([401, 403]).toContain(response.status());
        } finally {
          await api.dispose();
        }
      },
    );
  });

  test("SCN-031/032/033 receiving catalog and paper selection @scanner-operator @testcase", async () => {
    const session = await ApiSession.login(scanner.email, scanner.password);
    try {
      await runCase(
        "SCN-031",
        { title: "Receiving catalog is disabled or lacks its centre identity", expected: "enabled with centre id, code and name" },
        async () => {
          const catalog = await okJson<Json>(await session.get(Routes.RECEIVING_GUIDED_CATALOG), "receiving catalog");
          expect(schemaErrors("receiving_guided_catalog", catalog)).toBe("");
          expect(catalog.enabled).toBe(true);
          expect(catalog.centre?.id).toBeTruthy();
          expect(catalog.centre?.code).toBeTruthy();
          expect(catalog.centre?.name).toBeTruthy();
        },
      );

      await runCase(
        "SCN-032",
        { title: "Submitted paper is missing or its settings differ", expected: "run paper lists configured code, title, packet size and page count" },
        async () => {
          const papers = await okJson<Json>(await session.get(Routes.RECEIVING_SUBJECT_PAPERS), "subject papers");
          expect(schemaErrors("receiving_subject_papers", papers)).toBe("");
          const paper = ((papers.papers ?? []) as Json[]).find((row) => row.id === runIds().paper);
          expect(paper, "workflow paper").toBeTruthy();
          expect(paper).toMatchObject({
            scripts_per_packet: paperConfig.paper.scriptsPerPacket,
            pages_per_script: paperConfig.paper.pagesPerScript,
          });
          expect(paper?.code).toBeTruthy();
          expect(paper?.title).toBeTruthy();
        },
      );

      await runCase(
        "SCN-033",
        { title: "Subject-script list omits the workflow packet", expected: "paper groups include workflow group and script" },
        async () => {
          const ids = runIds();
          expect(ids.paper, "workflow paper id").toBeTruthy();
          expect(ids.group, "workflow group id").toBeTruthy();
          expect(ids.script, "workflow script id").toBeTruthy();
          const scripts = await okJson<Json>(
            await session.get(RouteBuilders.receivingSubjectScripts(ids.paper)),
            "subject scripts",
          );
          const groups = (scripts.groups ?? []) as Json[];
          const group = groups.find((row) => row.group_id === ids.group);
          expect(group, "workflow group").toBeTruthy();
          expect(typeof group?.submitted).toBe("boolean");
          expect(
            ((group?.scripts ?? []) as Json[]).some((script) => (script.id ?? script.script_id) === ids.script),
          ).toBe(true);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("SCN-043/046/047/049/053/054/055/069/079/091/110/111/116 capture and submit @scanner-operator @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to capture and submit a packet.");

    const ids = runIds();
    const session = await ApiSession.login(scanner.email, scanner.password);
    try {
      const papers = await okJson(await session.get(Routes.RECEIVING_SUBJECT_PAPERS), "subject papers");
      const paper = ((papers.papers ?? []) as Json[]).find((row) => row.id === ids.paper);
      if (!paper) {
        await runCase(
          "SCN-043",
          { title: "The workflow paper is not selectable for script creation", expected: "the submitted workflow paper is listed" },
          async () => {
            throw new Error("The receiving catalog did not return the workflow paper.");
          },
        );
        return;
      }

      const pages = Number(paper.pages_per_script);
      let script: Json | undefined;
      const idempotencyKey = randomUUID();
      const created = await runCase(
        "SCN-043",
        { title: "Creating a script omits its identity, group or packet size", expected: "200 with script and group identity, packet size and version" },
        async () => {
          script = await okJson<Json>(
            await session.post(Routes.RECEIVING_SUBJECT_SCRIPTS, {
              paper_id: paper.id,
              idempotency_key: idempotencyKey,
            }),
            "create script",
          );
          expect(schemaErrors("receiving_subject_scripts", script)).toBe("");
          expect(script.script_id).toBeTruthy();
          expect(script.script_code).toBeTruthy();
          expect(script.group_id).toBeTruthy();
          expect(script.group_number).toBeGreaterThan(0);
          expect(script.group_count).toBeGreaterThan(0);
          expect(script.version).toBeGreaterThan(0);
        },
      );
      if (!created || !script) return;

      await runCase(
        "SCN-044",
        { title: "Created packet size differs from paper settings", expected: "packet_size equals scripts_per_packet" },
        async () => expect(script!.packet_size).toBe(paper.scripts_per_packet),
      );

      const scriptId = String(script.script_id);
      const groupId = String(script.group_id);

      await runCase(
        "SCN-046",
        { title: "New script is absent from its group before capture", expected: "group lists the new script with a pre-capture state" },
        async () => {
          const listing = await okJson<Json>(
            await session.get(RouteBuilders.receivingSubjectScripts(String(paper.id))),
            "subject scripts before capture",
          );
          const group = ((listing.groups ?? []) as Json[]).find((row) => row.group_id === groupId);
          const listed = ((group?.scripts ?? []) as Json[]).find(
            (row) => (row.id ?? row.script_id) === scriptId,
          );
          expect(listed, "new script in its group").toBeTruthy();
          expect(listed?.state).toBeTruthy();
        },
      );

      await runCase(
        "SCN-047",
        { title: "Duplicate idempotency key creates another script", expected: "retry returns the original script id and list contains it once" },
        async () => {
          const replay = await okJson<Json>(
            await session.post(Routes.RECEIVING_SUBJECT_SCRIPTS, {
              paper_id: paper.id,
              idempotency_key: idempotencyKey,
            }),
            "duplicate create script",
          );
          expect(replay.script_id).toBe(scriptId);
          const listing = await okJson<Json>(
            await session.get(RouteBuilders.receivingSubjectScripts(String(paper.id))),
            "subject scripts after idempotent retry",
          );
          const matching = ((listing.groups ?? []) as Json[]).flatMap((row) => row.scripts ?? []).filter(
            (row: Json) => (row.id ?? row.script_id) === scriptId,
          );
          expect(matching).toHaveLength(1);
        },
      );

      const uploadIntents: Json[] = [];
      const issued = await runCase(
        "SCN-049",
        { title: "A page upload intent is missing", expected: "one distinct intent for every configured page" },
        async () => {
          for (let page = 1; page <= pages; page += 1) {
            const intent = await okJson<Json>(
              await session.post(Routes.REPOSITORY_MANUAL_SCAN_UPLOAD, {
                script_id: scriptId,
                page_number: page,
                content_type: "image/png",
                maximum_bytes: PAGE_PNG.length,
              }),
              `upload intent ${page}`,
            );
            expect(schemaErrors("repository_upload_intent", intent)).toBe("");
            uploadIntents.push(intent);
          }
          expect(uploadIntents).toHaveLength(pages);
          expect(new Set(uploadIntents.map((intent) => intent.id)).size).toBe(pages);
          expect(new Set(uploadIntents.map((intent) => intent.asset_version)).size).toBe(pages);
        },
      );
      if (!issued) return;

      await runCase(
        "SCN-053",
        { title: "Upload intent omits signed URL or request metadata", expected: "each intent has URL, headers, version and expiry" },
        async () => {
          for (const intent of uploadIntents) {
            expect(schemaErrors("repository_upload_intent", intent)).toBe("");
            expect(intent.upload_url).toBeTruthy();
            expect(intent.headers["Content-Type"]).toBe("image/png");
            expect(intent.version).toBeGreaterThan(0);
            expect(intent.expires_at).toBeTruthy();
          }
        },
      );
      await runCase(
        "SCN-055",
        { title: "Upload intent Content-Type differs from the requested image/png", expected: "intent headers request image/png" },
        async () => {
          for (const intent of uploadIntents) expect(intent.headers["Content-Type"]).toBe("image/png");
        },
      );

      const uploaded = await runCase(
        "SCN-054",
        { title: "Signed page upload is refused", expected: "storage endpoint returns 201" },
        async () => {
          for (const intent of uploadIntents) {
            const put = await session.api.put(intent.upload_url, {
              data: PAGE_PNG,
              headers: intent.headers,
            });
            expect(put.status(), `upload intent ${intent.id}`).toBe(201);
          }
        },
      );
      if (!uploaded) return;

      const sha256 = createHash("sha256").update(PAGE_PNG).digest("hex");
      const finalized: Json[] = [];
      const didFinalize = await runCase(
        "SCN-069",
        { title: "Upload finalize does not store checksum and size", expected: "completed with client checksum and byte size" },
        async () => {
          for (const intent of uploadIntents) {
            const result = await okJson<Json>(
              await session.post(RouteBuilders.repositoryUploadFinalize(String(intent.id)), {
                version: intent.version,
                sha256,
                byte_size: PAGE_PNG.length,
              }),
              `finalize intent ${intent.id}`,
            );
            finalized.push(result);
            expect(schemaErrors("repository_upload_finalize", result)).toBe("");
            expect(result.status).toBe("completed");
            expect(result.sha256).toBe(sha256);
            expect(result.byte_size).toBe(PAGE_PNG.length);
          }
        },
      );
      if (!didFinalize) return;

      await runCase(
        "SCN-070",
        { title: "Stored page checksum differs from client hash", expected: "finalized sha256 equals client-computed sha256" },
        async () => expect(finalized.map((result) => result.sha256)).toEqual(uploadIntents.map(() => sha256)),
      );
      await runCase(
        "SCN-071",
        { title: "Stored page size differs from uploaded length", expected: "finalized byte_size equals uploaded byte length" },
        async () => expect(finalized.map((result) => result.byte_size)).toEqual(uploadIntents.map(() => PAGE_PNG.length)),
      );

      const complete = await runCase(
        "SCN-079",
        { title: "Complete-scan does not return scanned state", expected: "response has script identity, version and scanned state" },
        async () => {
          const result = await okJson<Json>(
            await session.post(RouteBuilders.repositoryScriptCompleteScan(scriptId), {
              version: script!.version,
              page_count: pages,
            }),
            "complete scan",
          );
          expect(schemaErrors("repository_script_complete", result)).toBe("");
          expect(result.script_id).toBe(scriptId);
          expect(result.state).toBe("scanned");
          expect(result.processing_run_id).toBeTruthy();
        },
      );
      if (!complete) return;

      const stored = await runCase(
        "SCN-091",
        { title: "Processing does not store the scanned script", expected: "script reaches stored state" },
        async () => {
          await expect.poll(
            async () => {
              const status = await okJson<Json>(
                await session.get(RouteBuilders.receivingSubjectScripts(String(paper.id))),
                "subject script status",
              );
              const groups = (status.groups ?? []) as Json[];
              const group = groups.find((row) => row.group_id === groupId);
              const scripts = (group?.scripts ?? []) as Json[];
              const row = scripts.find((candidate) => (candidate.id ?? candidate.script_id) === scriptId);
              return row?.state;
            },
            { timeout: Number(process.env.DVS_SCAN_PROCESSING_WAIT_MS ?? 90_000), intervals: [2_000] },
          ).toBe("stored");
        },
      );
      if (!stored) return;

      let submitPayload: Json | undefined;
      const submitted = await runCase(
        "SCN-110",
        { title: "Complete packet fails to submit and close", expected: "submitted and closed are true" },
        async () => {
          // Processing is asynchronous; retry only the documented processing refusal.
          const waitMs = Number(process.env.DVS_MARKS_SAVE_WAIT_MS ?? 20_000);
          const deadline = Date.now() + waitMs;
          let payload: Json | undefined;
          let lastStatus = 0;
          let lastBody = "";
          while (Date.now() < deadline) {
            const response = await session.post(RouteBuilders.receivingSubjectGroupSubmit(groupId));
            lastStatus = response.status();
            if (response.ok()) {
              submitPayload = (await response.json()) as Json;
              break;
            }
            lastBody = await response.text();
            if (lastStatus !== 409 || !/must finish|processing/i.test(lastBody)) break;
            await new Promise((resolve) => setTimeout(resolve, 2_000));
          }
          expect(submitPayload, `packet submit failed (${lastStatus}: ${lastBody.slice(0, 200)})`).toBeTruthy();
          expect(submitPayload!.submitted).toBe(true);
          expect(submitPayload!.closed).toBe(true);
        },
      );
      if (!submitted) return;

      await runCase(
        "SCN-111",
        { title: "Packet submit response violates its schema", expected: "group identity, counts and closed/submitted booleans" },
        async () => expect(schemaErrors("receiving_subject_group_submit", submitPayload)).toBe(""),
      );

      await runCase(
        "SCN-116",
        { title: "Closed packet reopens after repeated submission", expected: "packet remains closed and submitted" },
        async () => {
          const repeat = await session.post(RouteBuilders.receivingSubjectGroupSubmit(groupId));
          expect([200, 400, 409]).toContain(repeat.status());
          if (repeat.status() === 200) {
            const body = await repeat.json() as Json;
            expect(body.submitted).toBe(true);
            expect(body.closed).toBe(true);
          }
          const listing = await okJson<Json>(
            await session.get(RouteBuilders.receivingSubjectScripts(String(paper.id))),
            "subject scripts after repeat submit",
          );
          const group = ((listing.groups ?? []) as Json[]).find((row) => row.group_id === groupId);
          expect(group?.submitted).toBe(true);
          expect(submitPayload?.closed).toBe(true);
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
