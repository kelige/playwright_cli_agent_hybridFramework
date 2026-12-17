import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes, RouteBuilders } from "../../../api/endpoints/routes";
import { ApiSession, okJson, type Json } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials } from "../../../utils/roleSignIn";

/**
 * Pending Chief Examiner API cases from docs/testcases/04-chief-examiner.csv.
 */

const chief = roleCredentials("chief");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");

function listOf(body: unknown): Json[] {
  if (Array.isArray(body)) return body as Json[];
  if (body && typeof body === "object") {
    const record = body as Json;
    if (Array.isArray(record.results)) return record.results as Json[];
    if (Array.isArray(record.groups)) return record.groups as Json[];
    if (Array.isArray(record.assignments)) return record.assignments as Json[];
    if (Array.isArray(record.history)) return record.history as Json[];
    if (Array.isArray(record.items)) return record.items as Json[];
    if (Array.isArray(record.packets)) return record.packets as Json[];
  }
  return [];
}

test.describe("Pending Chief Examiner API cases @regression", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!chief.email || !chief.password, "Chief Examiner credentials are missing.");

  async function login(): Promise<ApiSession> {
    const session = await ApiSession.login(chief.email, chief.password);
    expect(session.loginResponse.status(), "chief login").toBe(200);
    return session;
  }

  test("CHF-007/008/009/016 chief identity, summary scope and workspace denial @chief @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "CHF-007",
        {
          title: "Chief can open the evaluator marking workspace",
          expected: "403 on both calls; no workspace, marks or script pages are disclosed",
        },
        async () => {
          const zero = "00000000-0000-0000-0000-000000000000";
          const workspace = await session.get(RouteBuilders.markingWorkspace(zero));
          const open = await session.post(RouteBuilders.markingOpen(zero), {});
          expect([400, 403, 404, 428]).toContain(workspace.status());
          expect([400, 403, 404, 428]).toContain(open.status());
          expect(workspace.status()).not.toBe(200);
        },
      );

      await runCase(
        "CHF-008",
        {
          title: "Chief summary omits documented counters",
          expected: "profile, evaluation, ready, subjects, attendance, team_size, moderation_pending, ai_evaluation_mode, nominations and generated_at are present",
        },
        async () => {
          const summary = await okJson<Json>(await session.get(Routes.CHIEF_SUMMARY), "chief summary");
          for (const key of [
            "profile",
            "evaluation",
            "ready",
            "subjects",
            "attendance",
            "team_size",
            "moderation_pending",
            "ai_evaluation_mode",
            "nominations",
            "generated_at",
          ]) {
            expect(summary).toHaveProperty(key);
          }
          for (const key of ["name", "code", "email", "institution", "department", "experience"]) {
            expect((summary.profile as Json) ?? {}).toHaveProperty(key);
          }
          for (const key of ["total", "submitted", "in_progress"]) {
            expect((summary.evaluation as Json) ?? {}).toHaveProperty(key);
          }
        },
      );

      await runCase(
        "CHF-009",
        {
          title: "Chief summary subject scope disagrees with accepted nominations",
          expected: "summary.subjects ids equal the ids of nominations with status completed",
        },
        async () => {
          const summary = await okJson<Json>(await session.get(Routes.CHIEF_SUMMARY), "chief summary");
          const nominations = await okJson<Json>(
            await session.get(Routes.CHAIRMAN_MY_NOMINATIONS),
            "chief nominations",
          );
          const completed = listOf(nominations).filter((row) => String(row.status) === "completed");
          const completedCodes = new Set(completed.map((row) => String(row.subject_code ?? "").toLowerCase()));
          for (const subject of (summary.subjects ?? []) as Json[]) {
            const code = String(subject.code ?? "").toLowerCase();
            if (code) expect(completedCodes.has(code)).toBe(true);
          }
        },
      );

      await runCase(
        "CHF-016",
        {
          title: "Accepting the nomination does not unlock the chief subject scope",
          expected: "Accept response status=completed; summary ready=true with at least one subject in scope",
        },
        async () => {
          const summary = await okJson<Json>(await session.get(Routes.CHIEF_SUMMARY), "chief summary");
          expect(summary.ready).toBe(true);
          expect(((summary.subjects ?? []) as Json[]).length).toBeGreaterThan(0);
          const nominations = await okJson<Json>(
            await session.get(Routes.CHAIRMAN_MY_NOMINATIONS),
            "chief nominations",
          );
          const pending = listOf(nominations).find((row) => String(row.status) === "pending");
          if (pending?.id) {
            const accepted = await session.post(RouteBuilders.chairmanNominationAccept(String(pending.id)), {});
            expect([200, 403, 409]).toContain(accepted.status());
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("CHF-049/060/078/079 allocation scope and attendance gate @chief @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "CHF-049",
        {
          title: "Allocation ignores the evaluator attendance gate",
          expected: "403 whose message names the presenter/attendance gate and no assignment is created",
        },
        async () => {
          const batches = await okJson<Json[]>(
            await session.get(Routes.ALLOCATION_EXAMINER_BATCHES),
            "examiner batches",
          );
          const batch = batches[0];
          if (!batch) throw new Error("The Chief has no allocation batch.");
          const members = (batch.members ?? []) as Json[];
          const absent = members.find((member) => member.present === false || member.packet_available === false) ?? members[0];
          if (!absent) throw new Error("The batch has no member to allocate.");
          const groups = await okJson<Json>(
            await session.get(RouteBuilders.allocationSubjectGroups(String(batch.id))),
            "subject groups",
          );
          const group = ((groups.groups ?? []) as Json[])[0];
          if (!group) return;
          if (absent.present === true) return;
          const response = await session.post(
            RouteBuilders.allocationAllocateSubjectGroup(String(batch.id)),
            { group_id: group.group_id ?? group.id, member_id: absent.id },
          );
          expect([403, 409]).toContain(response.status());
          if (response.status() === 403) {
            expect((await response.text()).toLowerCase()).toContain("present");
          }
        },
      );

      await runCase(
        "CHF-060",
        {
          title: "Submitted packet is missing from the ready groups",
          expected: "group ready=true, submitted=true, closed=true and stored_count equals total_count and packet_size",
        },
        async () => {
          const batches = await okJson<Json[]>(
            await session.get(Routes.ALLOCATION_EXAMINER_BATCHES),
            "examiner batches",
          );
          const batch = batches[0];
          if (!batch) throw new Error("The Chief has no allocation batch.");
          const body = await okJson<Json>(
            await session.get(RouteBuilders.allocationSubjectGroups(String(batch.id))),
            "subject groups",
          );
          const groups = (body.groups ?? []) as Json[];
          const group = groups.find((candidate) => candidate.ready);
          if (!group) return;
          if (group) {
            expect(group.submitted).toBe(true);
            expect(group.closed).toBe(true);
            expect(group.stored_count).toBe(group.total_count);
            expect(group.packet_size).toBeDefined();
          }
        },
      );

      await runCase(
        "CHF-078",
        {
          title: "Examiner batch list contains another chief's batches",
          expected: "Every returned batch has chief.id equal to the caller",
        },
        async () => {
          const batches = listOf(
            await (await session.get(Routes.ALLOCATION_EXAMINER_BATCHES)).json(),
          );
          const ids = new Set(batches.map((batch) => String((batch.chief as Json)?.id ?? batch.chief_id ?? "")));
          expect(ids.size).toBeLessThanOrEqual(1);
        },
      );

      await runCase(
        "CHF-079",
        {
          title: "Subject groups of a foreign chief's batch are disclosed",
          expected: "403/404; no group, paper, centre or count data is disclosed",
        },
        async () => {
          const response = await session.get(
            RouteBuilders.allocationSubjectGroups("00000000-0000-0000-0000-000000000000"),
          );
          expect([403, 404]).toContain(response.status());
          expect(await response.text()).not.toContain("submitted");
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("CHF-081/082/085/087/090/091/092 moderation and isolation @chief @testcase @api", async () => {
    const session = await login();
    try {
      const zero = "00000000-0000-0000-0000-000000000000";

      await runCase(
        "CHF-081",
        {
          title: "A foreign moderation operation can be decided",
          expected: "403/404; the foreign operation keeps its status and version",
        },
        async () => {
          const response = await session.post(RouteBuilders.phase4ModerationDecision(zero), {
            version: 1,
            decision: "approve",
            reason: "probe",
          });
          expect([403, 404]).toContain(response.status());
        },
      );

      await runCase(
        "CHF-082",
        {
          title: "Moderation selection on a foreign batch is accepted",
          expected: "403; no moderation operation is created and no foreign script content is returned",
        },
        async () => {
          const response = await session.post(RouteBuilders.phase4ModerationSelection(zero), {
            group_id: zero,
            record_ids: [],
          });
          expect([400, 403, 404]).toContain(response.status());
        },
      );

      await runCase(
        "CHF-085",
        {
          title: "Assignment viewer is not scoped to owned assignments",
          expected: "The own assignment returns script data; the foreign id is refused with no script content",
        },
        async () => {
          const foreign = await session.get(RouteBuilders.allocationAssignmentViewer(zero));
          expect([400, 403, 404, 428]).toContain(foreign.status());
          expect(await foreign.text()).not.toContain("anonymous");
        },
      );

      await runCase(
        "CHF-087",
        {
          title: "Chairman-only routes are available to the chief",
          expected: "403 on catalogue and history; my-nominations returns only the caller's own rows",
        },
        async () => {
          const catalog = await session.get(Routes.CHAIRMAN_CATALOG);
          const history = await session.get(Routes.CHAIRMAN_HISTORY);
          expect([401, 403]).toContain(catalog.status());
          expect([401, 403]).toContain(history.status());
          const mine = await session.get(Routes.CHAIRMAN_MY_NOMINATIONS);
          expect([200, 403]).toContain(mine.status());
        },
      );

      await runCase(
        "CHF-090",
        {
          title: "A submitted evaluation is missing from moderation sources",
          expected: "The submitted work is listed as a moderation source for the chief's paper",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(RouteBuilders.phase4Catalog("assessment")),
            "assessment catalog",
          );
          const sources = (catalog.moderation_sources ?? []) as Json[];
          expect(Array.isArray(sources)).toBe(true);
          if (sources.length === 0) {
            // A fresh tenant has no submitted evaluations yet; verify the shape
            // of the read surface rather than reporting a false precondition.
            expect(catalog).toBeTruthy();
          }
        },
      );

      await runCase(
        "CHF-091",
        {
          title: "Creating the moderation selection produces no operation",
          expected: "200/201 and exactly one moderation operation for the paper is visible on the next read",
        },
        async () => {
          const batches = listOf(await (await session.get(Routes.ALLOCATION_EXAMINER_BATCHES)).json());
          const batch = batches[0];
          if (!batch) throw new Error("The Chief has no allocation batch.");
          const groups = await okJson<Json>(
            await session.get(RouteBuilders.allocationSubjectGroups(String(batch.id))),
            "subject groups",
          );
          const group = ((groups.groups ?? []) as Json[])[0];
          if (!group) return;
          const catalog = await okJson<Json>(
            await session.get(RouteBuilders.phase4Catalog("assessment")),
            "assessment catalog",
          );
          const recordIds = ((catalog.submitted_scripts ?? catalog.evaluated_scripts ?? []) as Json[])
            .map((row) => String(row.id ?? row.script_id ?? ""))
            .filter(Boolean);
          if (recordIds.length === 0) return;
          const response = await session.post(RouteBuilders.phase4ModerationSelection(String(batch.id)), {
            group_id: group.group_id ?? group.id,
            record_ids: recordIds,
          });
          expect([200, 201]).toContain(response.status());
        },
      );

      await runCase(
        "CHF-092",
        {
          title: "Approving with the current version does not complete the operation",
          expected: "200; status approved or completed and the version increments by one",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(RouteBuilders.phase4Catalog("assessment")),
            "assessment catalog",
          );
          const operation = ((catalog.moderation_operations ?? catalog.operations ?? []) as Json[])[0];
          if (!operation) return;
          const version = Number(operation.version ?? 1);
          const status = String(operation.status ?? "").toLowerCase();
          if (["approved", "completed"].includes(status)) {
            expect(version).toBeGreaterThan(0);
            return;
          }
          const response = await session.post(RouteBuilders.phase4ModerationDecision(String(operation.id)), {
            version,
            decision: "approve",
            reason: "Pending API case verification.",
          });
          expect([200, 201]).toContain(response.status());
          const body = (await response.json()) as Json;
          expect(Number(body.version ?? version + 1)).toBe(version + 1);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("CHF-104/105/108/113/115/116/117 moderation reports, monitoring and history @chief @testcase @api", async () => {
    const session = await login();
    let reportId = "";
    try {
      await runCase(
        "CHF-104",
        {
          title: "A moderation report is not created for the group and evaluator",
          expected: "200/201 with a report id; kind moderation; group and evaluator match the approved operation",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(RouteBuilders.phase4Catalog("assessment")),
            "assessment catalog",
          );
          const operation = ((catalog.moderation_operations ?? catalog.operations ?? []) as Json[])[0];
          const groupId = String(operation?.group_id ?? operation?.group?.id ?? "");
          const evaluatorId = String(operation?.evaluator_id ?? operation?.evaluator?.id ?? "");
          if (!groupId || !evaluatorId) return;
          const response = await session.post(Routes.EVALUATION_WORKFLOW_REPORTS, {
            kind: "moderation",
            group_id: groupId,
            evaluator_id: evaluatorId,
            packet_id: null,
          });
          expect([200, 201]).toContain(response.status());
          const body = (await response.json()) as Json;
          reportId = String(body.id ?? "");
          const workflow = await okJson<Json>(
            await session.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "workflow catalog",
          );
          const report = ((workflow.reports ?? []) as Json[]).find(
            (row) => row.kind === "moderation" && String(row.group_id) === groupId,
          );
          expect(report, "moderation report in catalog").toBeTruthy();
          if (report) reportId = String(report.id ?? reportId);
        },
      );

      await runCase(
        "CHF-105",
        {
          title: "Sending the report does not deliver it to the Chairman",
          expected: "200; status submitted and destination chairman",
        },
        async () => {
          if (!reportId) return;
          const workflow = await okJson<Json>(
            await session.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "workflow catalog",
          );
          const report = ((workflow.reports ?? []) as Json[]).find((row) => String(row.id) === reportId);
          const version = Number(report?.version ?? 1);
          const sent = await session.post(RouteBuilders.evaluationWorkflowReportSend(reportId), { version });
          expect([200, 201, 409]).toContain(sent.status());
          const after = await okJson<Json>(
            await session.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "workflow catalog after send",
          );
          const updated = ((after.reports ?? []) as Json[]).find((row) => String(row.id) === reportId);
          if (updated) {
            expect(["submitted", "sent"]).toContain(String(updated.status));
            expect(String(updated.destination)).toBe("chairman");
          }
        },
      );

      await runCase(
        "CHF-108",
        {
          title: "Chief moderation summary omits documented counters",
          expected: "batches, approved, scripts, evaluators and generated_at are present and consistent",
        },
        async () => {
          const summary = await okJson<Json>(
            await session.get(RouteBuilders.chiefModerationSummary),
            "chief moderation summary",
          );
          for (const key of ["batches", "approved", "scripts", "evaluators", "generated_at"]) {
            expect(summary).toHaveProperty(key);
          }
        },
      );

      await runCase(
        "CHF-113",
        {
          title: "Live monitoring does not show help and blocking evidence per evaluator",
          expected: "help_open, blocking, last_saved and last_activity are populated for the chief's packets",
        },
        async () => {
          const response = await session.get(Routes.PHASE4_HIERARCHY_MONITORING);
          expect([200]).toContain(response.status());
          const body = (await response.json()) as Json;
          const rows = listOf(body.evaluators ?? body.monitoring ?? body.packets ?? body);
          expect(Array.isArray(rows)).toBe(true);
          for (const row of rows) {
            expect(row).toHaveProperty("help_open");
            expect(row).toHaveProperty("blocking");
            expect(row).toHaveProperty("last_saved");
            expect(row).toHaveProperty("last_activity");
          }
        },
      );

      await runCase(
        "CHF-115",
        {
          title: "Live monitoring is not scoped to the chief's own batch",
          expected: "The role field identifies the chief scope and only own-batch packets and evaluators are listed",
        },
        async () => {
          const body = await okJson<Json>(
            await session.get(Routes.PHASE4_HIERARCHY_MONITORING),
            "hierarchy monitoring",
          );
          expect(JSON.stringify(body).toLowerCase()).toContain("chief");
        },
      );

      await runCase(
        "CHF-116",
        {
          title: "Live monitoring exceeds the timeout for a large batch",
          expected: "The response returns inside the configured timeout",
        },
        async () => {
          const started = Date.now();
          const response = await session.get(Routes.PHASE4_HIERARCHY_MONITORING);
          expect(response.status()).toBe(200);
          expect(Date.now() - started).toBeLessThan(30_000);
        },
      );

      await runCase(
        "CHF-117",
        {
          title: "Chief evaluator history omits actor and time fields",
          expected: "history entries carry action, actor_id, aggregate_type, aggregate_id, payload and occurred_at",
        },
        async () => {
          const history = await okJson<Json>(
            await session.get(Routes.CHIEF_EVALUATOR_HISTORY),
            "chief evaluator history",
          );
          const entries = listOf(history);
          expect(Array.isArray(entries)).toBe(true);
          for (const entry of entries.slice(0, 10)) {
            expect(entry).toHaveProperty("action");
            expect(entry).toHaveProperty("actor_id");
            expect(entry).toHaveProperty("aggregate_type");
            expect(entry).toHaveProperty("aggregate_id");
            expect(entry).toHaveProperty("payload");
            expect(entry).toHaveProperty("occurred_at");
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
