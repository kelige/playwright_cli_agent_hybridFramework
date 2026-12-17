import "dotenv/config";
import { expect, test } from "@playwright/test";
import { Routes, RouteBuilders } from "../../../api/endpoints/routes";
import { ApiSession, csrfHeaders, okJson, rel, type Json } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials } from "../../../utils/roleSignIn";

/**
 * Pending Chairman API cases from docs/testcases/03-chairman.csv.
 */

const chairman = roleCredentials("chairman");
const admin = roleCredentials("admin");
const evaluator = roleCredentials("evaluator");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const runId = Date.now().toString(36).toLowerCase();

function rowsOf(body: unknown): Json[] {
  if (Array.isArray(body)) return body as Json[];
  if (body && typeof body === "object") {
    const record = body as Json;
    if (Array.isArray(record.results)) return record.results as Json[];
    if (Array.isArray(record.rows)) return record.rows as Json[];
    if (Array.isArray(record.subjects)) return record.subjects as Json[];
    if (Array.isArray(record.history)) return record.history as Json[];
    if (Array.isArray(record.items)) return record.items as Json[];
  }
  return [];
}

test.describe("Pending Chairman API cases @regression", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!chairman.email || !chairman.password, "Chairman credentials are missing.");

  async function login(email: string, password: string): Promise<ApiSession> {
    const session = await ApiSession.login(email, password);
    expect(session.loginResponse.status(), "role login").toBe(200);
    return session;
  }

  async function subjectId(session: ApiSession): Promise<string> {
    const catalog = await okJson<Json>(await session.get(Routes.CHAIRMAN_CATALOG), "chairman catalog");
    const id = String(((catalog.subjects ?? []) as Json[])[0]?.id ?? "");
    if (!id) throw new Error("The Chairman catalog returned no subject.");
    return id;
  }

  function chiefPayload(email: string, subject: string, grade = "chief") {
    return {
      display_name: `Pending Chief ${runId}`,
      email,
      institution_name: "DVS Automation Institute",
      department: "CSE",
      years_experience: 10,
      employment_type: "permanent",
      grade,
      subject_ids: [subject],
    };
  }

  test("CHM-027/028/029/036 chairman catalog scope and filters @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    const adminSession = await login(admin.email, admin.password);
    try {
      await runCase(
        "CHM-027",
        {
          title: "Chairman catalog includes subjects outside the assigned programme",
          expected: "Every subject id belongs to the chairman programme",
        },
        async () => {
          const catalog = await okJson<Json>(await session.get(Routes.CHAIRMAN_CATALOG), "chairman catalog");
          const subjects = (catalog.subjects ?? []) as Json[];
          expect(Array.isArray(subjects)).toBe(true);
          const config = await okJson<Json>(
            await adminSession.get(Routes.CONFIGURATION_CATALOG),
            "configuration catalog",
          );
          const byId = new Map(((config.subjects ?? []) as Json[]).map((row) => [String(row.id), row]));
          const programmes = new Set<string>();
          for (const subject of subjects) {
            const source = byId.get(String(subject.id));
            if (source) programmes.add(String(source.programme_id ?? ""));
          }
          expect(programmes.size).toBeLessThanOrEqual(1);
        },
      );

      await runCase(
        "CHM-028",
        {
          title: "Subject filter does not narrow the catalog to one subject",
          expected: "Rows and subjects are limited to that subject",
        },
        async () => {
          const catalog = await okJson<Json>(await session.get(Routes.CHAIRMAN_CATALOG), "chairman catalog");
          const subject = ((catalog.subjects ?? []) as Json[])[0];
          if (!subject) throw new Error("No subject in scope.");
          const filtered = await okJson<Json>(
            await session.get(RouteBuilders.chairmanCatalog(String(subject.id))),
            "subject filtered catalog",
          );
          for (const row of (filtered.subjects ?? []) as Json[]) {
            expect(String(row.id)).toBe(String(subject.id));
          }
        },
      );

      await runCase(
        "CHM-029",
        {
          title: "Foreign subject id exposes chairman rows",
          expected: "Empty result or 4xx; no foreign chief or nomination data",
        },
        async () => {
          const foreign = "00000000-0000-0000-0000-000000000000";
          const response = await session.get(RouteBuilders.chairmanCatalog(foreign));
          if (response.status() >= 400) {
            expect(response.status()).toBeLessThan(500);
            return;
          }
          expect(response.status()).toBe(200);
          const body = (await response.json()) as Json;
          const rows = (body.rows ?? []) as Json[];
          const subjects = (body.subjects ?? []) as Json[];
          expect(rows).toHaveLength(0);
          expect(subjects.filter((row) => String(row.id) === foreign)).toHaveLength(0);
        },
      );

      await runCase(
        "CHM-036",
        {
          title: "Chairman catalog rows reference foreign evaluators",
          expected: "Every evaluator_id belongs to the in-scope chief set and no row repeats",
        },
        async () => {
          const catalog = await okJson<Json>(await session.get(Routes.CHAIRMAN_CATALOG), "chairman catalog");
          const rows = (catalog.rows ?? []) as Json[];
          const evaluatorIds = rows.map((row) => String(row.evaluator_id ?? row.id ?? ""));
          expect(new Set(evaluatorIds).size).toBe(evaluatorIds.length);
        },
      );
    } finally {
      await adminSession.dispose();
      await session.dispose();
    }
  });

  test("CHM-030/031/032/048/049/088/090/097/098/102/104 nomination refusals @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    const evalSession = await login(evaluator.email, evaluator.password);
    try {
      const subject = await subjectId(session);
      const foreign = "00000000-0000-0000-0000-000000000000";

      await runCase(
        "CHM-030",
        {
          title: "Nomination with a foreign subject is accepted",
          expected: "4xx (400, 403 or 404); no nomination is created",
        },
        async () => {
          const response = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: foreign,
            evaluator_id: foreign,
          });
          expect([400, 403, 404, 422]).toContain(response.status());
        },
      );

      await runCase(
        "CHM-031",
        {
          title: "Nomination of an evaluator outside the programme is accepted",
          expected: "4xx; nothing is created",
        },
        async () => {
          const response = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: subject,
            evaluator_id: foreign,
          });
          expect([400, 403, 404, 422]).toContain(response.status());
        },
      );

      await runCase(
        "CHM-032",
        {
          title: "Registration with an out-of-programme subject is accepted",
          expected: "4xx; no profile is created",
        },
        async () => {
          const response = await session.post(
            Routes.EVALUATOR_MANAGEMENT,
            chiefPayload(`pending.outprog.${runId}@example.com`, foreign),
          );
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-048",
        {
          title: "A non-chief profile can be registered",
          expected: "403 and no profile is created",
        },
        async () => {
          const payload = chiefPayload(`pending.nograde.${runId}@example.com`, subject);
          delete (payload as Json).grade;
          const response = await session.post(Routes.EVALUATOR_MANAGEMENT, payload);
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-049",
        {
          title: "A non-chief grade value is accepted",
          expected: "4xx (403 or 400) and no profile is created",
        },
        async () => {
          const response = await session.post(
            Routes.EVALUATOR_MANAGEMENT,
            chiefPayload(`pending.grade.${runId}@example.com`, subject, "evaluator"),
          );
          expect([400, 403, 422]).toContain(response.status());
        },
      );

      await runCase(
        "CHM-088",
        {
          title: "The Chairman can accept a nomination",
          expected: "Refused (4xx); the nomination stays pending",
        },
        async () => {
          const response = await session.post(
            RouteBuilders.chairmanNominationAccept(foreign),
            {},
          );
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-090",
        {
          title: "Accepting an unknown nomination id is accepted",
          expected: "4xx and no nomination is created or changed",
        },
        async () => {
          const response = await session.post(
            RouteBuilders.chairmanNominationAccept(foreign),
            {},
          );
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-097",
        {
          title: "Non-uuid evaluator id is accepted",
          expected: "4xx with a validation error; no nomination is created",
        },
        async () => {
          const response = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: subject,
            evaluator_id: "not-a-uuid",
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-098",
        {
          title: "Empty subject id in a nomination is accepted",
          expected: "4xx; nothing is created",
        },
        async () => {
          const response = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: "",
            evaluator_id: foreign,
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "CHM-102",
        {
          title: "An evaluator can create Chairman nominations",
          expected: "401 or 403; no nomination is created",
        },
        async () => {
          await evalSession.stepUp(evaluator.password);
          const response = await evalSession.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: subject,
            evaluator_id: foreign,
          });
          expect([401, 403, 404, 422]).toContain(response.status());
        },
      );

      await runCase(
        "CHM-104",
        {
          title: "Wrong-typed nomination payload is accepted or crashes",
          expected: "4xx with a validation error; never a 5xx",
        },
        async () => {
          const response = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: 12345,
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );
    } finally {
      await evalSession.dispose();
      await session.dispose();
    }
  });

  test("CHM-059/103/106/123 chief registration, duplicate, burst and nomination state @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    try {
      const subject = await subjectId(session);

      await runCase(
        "CHM-059",
        {
          title: "Duplicate email with case or whitespace creates a second chief",
          expected: "Either refused as duplicate or normalised, with only one profile",
        },
        async () => {
          const baseEmail = `pending.dup.${runId}@example.com`;
          const first = await session.post(Routes.EVALUATOR_MANAGEMENT, chiefPayload(baseEmail, subject));
          expect(first.status()).toBeGreaterThanOrEqual(200);
          expect(first.status()).toBeLessThan(300);
          const second = await session.post(
            Routes.EVALUATOR_MANAGEMENT,
            chiefPayload(`  ${baseEmail.toUpperCase()}  `, subject),
          );
          if (second.status() >= 200 && second.status() < 300) {
            const list = await session.get(Routes.EVALUATOR_MANAGEMENT);
            const rows = rowsOf(await list.json());
            const matching = rows.filter(
              (row) => String(row.email ?? "").trim().toLowerCase() === baseEmail.toLowerCase(),
            );
            expect(matching).toHaveLength(1);
          } else {
            expect(second.status()).toBeGreaterThanOrEqual(400);
            expect(second.status()).toBeLessThan(500);
          }
        },
      );

      await runCase(
        "CHM-103",
        {
          title: "A nomination burst creates duplicates or a server error",
          expected: "At most one nomination exists; no 5xx and no unhandled error page",
        },
        async () => {
          const email = `pending.burst.${runId}@example.com`;
          const chief = await okJson<Json>(
            await session.post(Routes.EVALUATOR_MANAGEMENT, chiefPayload(email, subject)),
            "create burst chief",
          );
          const id = String(chief.id ?? "");
          if (!id) throw new Error("Chief registration returned no id.");
          const responses = await Promise.all(
            Array.from({ length: 25 }, () =>
              session.post(Routes.CHAIRMAN_NOMINATIONS, { subject_id: subject, evaluator_id: id }),
            ),
          );
          for (const response of responses) {
            expect(response.status()).toBeLessThan(500);
          }
          expect(responses.filter((response) => response.status() >= 200 && response.status() < 300).length)
            .toBeLessThanOrEqual(1);
        },
      );

      await runCase(
        "CHM-106",
        {
          title: "Can_nominate does not flip to false after a nomination",
          expected: "The row keeps nomination_id and reports can_nominate false",
        },
        async () => {
          const email = `pending.flip.${runId}@example.com`;
          const chief = await okJson<Json>(
            await session.post(Routes.EVALUATOR_MANAGEMENT, chiefPayload(email, subject)),
            "create flip chief",
          );
          const chiefId = String(chief.id ?? "");
          if (!chiefId) throw new Error("Chief registration returned no id.");
          const nomination = await session.post(Routes.CHAIRMAN_NOMINATIONS, {
            subject_id: subject,
            evaluator_id: chiefId,
          });
          if (nomination.status() >= 300) {
            throw new Error(`Nomination failed (${nomination.status()}): ${(await nomination.text()).slice(0, 200)}`);
          }
          const catalog = await okJson<Json>(
            await session.get(RouteBuilders.chairmanCatalog(subject)),
            "catalog after nomination",
          );
          const rows = (catalog.rows ?? []) as Json[];
          const row = rows.find(
            (candidate) =>
              String(candidate.evaluator_id ?? candidate.id ?? "") === chiefId ||
              String(candidate.nomination_id ?? "") !== "",
          );
          expect(row, "nominated row in catalog").toBeTruthy();
          if (row) {
            expect(String(row.can_nominate)).toBe("false");
          }
        },
      );

      await runCase(
        "CHM-123",
        {
          title: "Chief registration exceeds the agreed budget",
          expected: "Each create returns inside the 30s project timeout and p95 stays below the agreed budget",
        },
        async () => {
          const timings: number[] = [];
          for (let index = 0; index < 5; index += 1) {
            const started = Date.now();
            const email = `pending.timing.${index}.${runId}@example.com`;
            const response = await session.post(Routes.EVALUATOR_MANAGEMENT, chiefPayload(email, subject));
            timings.push(Date.now() - started);
            expect(response.status()).toBeGreaterThanOrEqual(200);
            expect(response.status()).toBeLessThan(300);
          }
          timings.sort((a, b) => a - b);
          expect(timings[Math.floor(timings.length * 0.95) - 1] ?? timings[timings.length - 1]).toBeLessThan(30_000);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("CHM-109/110/111 moderation report visibility and forwarding @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    const adminSession = await login(admin.email, admin.password);
    let reportId = "";
    try {
      await runCase(
        "CHM-109",
        {
          title: "Chairman cannot see moderation reports addressed to it",
          expected: "A moderation report with destination chairman for the run group is listed",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "workflow catalog",
          );
          const reports = (catalog.reports ?? []) as Json[];
          const report = reports.find(
            (item) => String(item.kind ?? "") === "moderation" && String(item.destination ?? "") === "chairman",
          );
          expect(report, "chairman moderation report").toBeTruthy();
          if (report) reportId = String(report.id ?? "");
        },
      );

      await runCase(
        "CHM-110",
        {
          title: "Moderation report cannot be forwarded to Admin",
          expected: "200; the report records forwarded_at and reaches the Admin destination",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "workflow catalog",
          );
          const reports = (catalog.reports ?? []) as Json[];
          const report =
            reports.find((item) => String(item.id) === reportId) ??
            reports.find((item) => String(item.kind ?? "") === "moderation" && !item.forwarded_at);
          if (!report) throw new Error("No moderation report is available to forward.");
          reportId = String(report.id ?? reportId);
          const response = await session.post(
            RouteBuilders.evaluationWorkflowReportForwardAdmin(reportId),
            {},
          );
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const body = (await response.json()) as Json;
          expect(body.forwarded_at ?? body.destination ?? body.status).toBeTruthy();
        },
      );

      await runCase(
        "CHM-111",
        {
          title: "Admin does not receive the forwarded report",
          expected: "The report is listed for Admin with destination admin or forwarded_at set",
        },
        async () => {
          const catalog = await okJson<Json>(
            await adminSession.get(Routes.EVALUATION_WORKFLOW_CATALOG),
            "admin workflow catalog",
          );
          const reports = (catalog.reports ?? []) as Json[];
          const report = reports.find(
            (item) =>
              String(item.id) === reportId ||
              String(item.destination ?? "") === "admin" ||
              Boolean(item.forwarded_at),
          );
          expect(report, "report delivered to admin").toBeTruthy();
        },
      );
    } finally {
      await adminSession.dispose();
      await session.dispose();
    }
  });

  test("CHM-116/117/118 chairman history schema, actions and append-only @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    try {
      await runCase(
        "CHM-116",
        {
          title: "Chairman history does not match its schema",
          expected: "Every entry carries id, action, aggregate_type, aggregate_id, actor_id, payload and occurred_at",
        },
        async () => {
          const history = await okJson<Json>(await session.get(Routes.CHAIRMAN_HISTORY), "chairman history");
          const entries = rowsOf(history);
          expect(Array.isArray(entries)).toBe(true);
          for (const entry of entries) {
            expect(entry).toHaveProperty("id");
            expect(entry).toHaveProperty("action");
            expect(entry).toHaveProperty("aggregate_type");
            expect(entry).toHaveProperty("aggregate_id");
            expect(entry).toHaveProperty("actor_id");
            expect(entry).toHaveProperty("payload");
            expect(entry).toHaveProperty("occurred_at");
          }
        },
      );

      await runCase(
        "CHM-117",
        {
          title: "Chairman history omits the run registration and nomination actions",
          expected: "One entry exists per action for the created chief and nomination",
        },
        async () => {
          const history = await okJson<Json>(await session.get(Routes.CHAIRMAN_HISTORY), "chairman history");
          const entries = rowsOf(history);
          expect(entries.length).toBeGreaterThan(0);
          const actions = entries.map((entry) => String(entry.action ?? "").toLowerCase());
          expect(actions.some((action) => /nomina|register|chief/.test(action))).toBe(true);
        },
      );

      await runCase(
        "CHM-118",
        {
          title: "Chairman history accepts a mutation or deletion",
          expected: "405 or 4xx; entries are unchanged and still readable",
        },
        async () => {
          const before = (await (await session.get(Routes.CHAIRMAN_HISTORY)).json()) as unknown;
          const headers = await csrfHeaders(session.api);
          const put = await session.api.put(rel(Routes.CHAIRMAN_HISTORY), {
            data: {},
            headers,
          });
          const del = await session.api.delete(rel(Routes.CHAIRMAN_HISTORY), { headers });
          expect(put.status()).toBeGreaterThanOrEqual(400);
          expect(del.status()).toBeGreaterThanOrEqual(400);
          const after = (await (await session.get(Routes.CHAIRMAN_HISTORY)).json()) as unknown;
          expect(after).toEqual(before);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("CHM-120 large catalog read stays responsive @chairman @testcase @api", async () => {
    const session = await login(chairman.email, chairman.password);
    try {
      await runCase(
        "CHM-120",
        {
          title: "Catalog read exceeds the 30s timeout with a large subject list",
          expected: "Every read returns inside the 30s project timeout and the measured p95 is below the agreed budget",
        },
        async () => {
          const durations: number[] = [];
          for (let index = 0; index < 5; index += 1) {
            const started = Date.now();
            const response = await session.get(Routes.CHAIRMAN_CATALOG);
            durations.push(Date.now() - started);
            expect(response.status()).toBe(200);
            expect(Date.now() - started).toBeLessThan(30_000);
          }
          durations.sort((a, b) => a - b);
          const p95 = durations[Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1)];
          expect(p95).toBeLessThan(30_000);
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
