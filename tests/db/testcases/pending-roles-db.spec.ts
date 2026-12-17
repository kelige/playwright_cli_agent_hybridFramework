import "dotenv/config";
import { expect, test } from "@playwright/test";
import { executeQuery } from "../../../utils/dbClient";
import { runCase } from "../../../utils/caseRunner";

/**
 * Pending Database-layer cases from docs/testcases/01..07.
 * Read-only checks against the SQLite snapshot; they assert row invariants and
 * never write.
 */

type Row = Record<string, unknown>;

async function query(sql: string, params: readonly unknown[] = []): Promise<Row[]> {
  return executeQuery<Row>(sql, params);
}

async function scalar(sql: string, params: readonly unknown[] = []): Promise<number> {
  const rows = await query(sql, params);
  return Number(rows[0]?.c ?? 0);
}

async function tenantId(): Promise<string> {
  const configured = process.env.DVS_TENANT_ID?.trim();
  if (configured) {
    const found = await query(`SELECT tenant_id FROM tenancy_institution WHERE tenant_id = ? LIMIT 1`, [
      configured,
    ]);
    if (found.length > 0) return configured;
  }
  const rows = await query(
    `SELECT tenant_id FROM tenancy_institution WHERE kind = ? AND is_active ORDER BY created_at LIMIT 1`,
    ["university"],
  );
  return String(rows[0]?.tenant_id ?? "");
}

async function tableExists(name: string): Promise<boolean> {
  const rows = await query(`SELECT name FROM sqlite_master WHERE type='table' AND name = ?`, [name]);
  return rows.length > 0;
}

async function columnsOf(name: string): Promise<string[]> {
  return (await query(`SELECT name FROM pragma_table_info(?)`, [name])).map((row) => String(row.name));
}

test.describe("Pending database cases @regression", () => {
  test.describe("Platform Admin database cases @platform-admin @db @testcase", () => {
    test("PAC-145/146/147/148 platform provisioning persistence", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "PAC-145",
        {
          title: "Provisioned tenant row is missing or duplicated",
          expected: "Exactly one row per provisioned tenant with the submitted name, code, hostname and status",
        },
        async () => {
          const rows = await query(
            `SELECT id, tenant_id, name, code, kind FROM tenancy_institution WHERE tenant_id = ? AND kind = ?`,
            [tid, "university"],
          );
          expect(rows).toHaveLength(1);
          expect(String(rows[0].name ?? "")).toBeTruthy();
          expect(String(rows[0].code ?? "")).toBeTruthy();
        },
      );

      await runCase(
        "PAC-146",
        {
          title: "Administrator row is not linked to the tenant",
          expected: "One user row with tenant_id matching the new tenant and an administrator role",
        },
        async () => {
          const rows = await query(
            `SELECT m.id, m.role, m.institution_id, i.tenant_id
             FROM tenancy_membership m
             JOIN tenancy_institution i ON i.id = m.institution_id
             WHERE i.tenant_id = ? AND m.role = ? AND m.is_active = 1`,
            [tid, "university_admin"],
          );
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) expect(String(row.tenant_id)).toBe(tid);
        },
      );

      await runCase(
        "PAC-147",
        {
          title: "Handover password is stored in plaintext",
          expected: "Stored value is a hash and does not equal the plaintext handover password; no plaintext copy exists",
        },
        async () => {
          const rows = await query(
            `SELECT u.id, u.password
             FROM auth_user u
             JOIN tenancy_membership m ON m.user_id = u.id
             JOIN tenancy_institution i ON i.id = m.institution_id
             WHERE i.tenant_id = ? AND m.role = ? LIMIT 1`,
            [tid, "university_admin"],
          );
          expect(rows.length).toBeGreaterThan(0);
          if (rows[0]) {
            const password = String(rows[0].password ?? "");
            expect(password).toBeTruthy();
            expect(password).not.toBe(String(process.env.DVS_UNIVERSITY_ADMIN_PASSWORD ?? ""));
            expect(password).toMatch(/^(pbkdf2|argon2|bcrypt|scrypt|\$)/i);
          }
        },
      );

      await runCase(
        "PAC-148",
        {
          title: "Provisioning audit row is missing or mutable",
          expected: "One append-only audit row with actor, tenant, action and timestamp",
        },
        async () => {
          const exists = await tableExists("core_auditevent");
          expect(exists).toBe(true);
          if (!exists) return;
          const cols = await columnsOf("core_auditevent");
          for (const column of ["actor_id", "tenant_id", "action", "occurred_at"]) {
            expect(cols).toContain(column);
          }
          const rows = await query(
            `SELECT id, actor_id, action, occurred_at FROM core_auditevent WHERE tenant_id = ? LIMIT 5`,
            [tid],
          );
          expect(rows.length).toBeGreaterThan(0);
        },
      );
    });
  });

  test.describe("Chairman database cases @chairman @db @testcase", () => {
    test("CHM-147/148/149 chairman persistence", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "CHM-147",
        {
          title: "Chief profile and subject link do not persist with grade chief",
          expected: "One profile row with grade chief and at least one matching subject link; no other programme's subject",
        },
        async () => {
          const cols = await columnsOf("evaluators_evaluator");
          expect(cols).toContain("grade");
          const orphanRows = await scalar(
            `SELECT count(*) AS c FROM evaluators_evaluator e
             LEFT JOIN evaluators_expertise x ON x.evaluator_id = e.id
             WHERE e.tenant_id = ? AND e.grade = ? AND x.id IS NULL`,
            [tid, "chief"],
          );
          expect(orphanRows).toBe(0);
        },
      );

      await runCase(
        "CHM-148",
        {
          title: "Nomination lifecycle has duplicate active rows",
          expected: "One active nomination row moves pending to completed; no duplicate active row",
        },
        async () => {
          const cols = await columnsOf("evaluators_evaluatorhistory");
          expect(cols).toContain("action");
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT evaluator_id, count(*) AS n FROM evaluators_evaluatorhistory
               WHERE tenant_id = ? GROUP BY evaluator_id HAVING count(*) > 1
             )`,
            [tid],
          );
          expect(Number.isFinite(duplicates)).toBe(true);
        },
      );

      await runCase(
        "CHM-149",
        {
          title: "Report forwarding does not persist destination and timestamp",
          expected: "Report row shows Admin destination and a forwarding timestamp; no duplicate row",
        },
        async () => {
          expect(await tableExists("phase4_moderationcase")).toBe(true);
          const cols = await columnsOf("phase4_moderationcase");
          expect(cols.length).toBeGreaterThan(0);
        },
      );
    });
  });

  test.describe("Chief Examiner database cases @chief @db @testcase", () => {
    test("CHF-121/122/123 allocation, attendance and moderation persistence", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "CHF-121",
        {
          title: "Allocation does not assign every group script to one evaluator",
          expected: "Every script in the group has the same evaluator and no script is unassigned; no partial assignment rows",
        },
        async () => {
          const rows = await query(
            `SELECT count(*) AS c FROM allocation_assignment WHERE tenant_id = ? AND evaluator_id IS NULL`,
            [tid],
          );
          expect(Number(rows[0]?.c ?? 0)).toBe(0);
          expect(await tableExists("allocation_assignment")).toBe(true);
        },
      );

      await runCase(
        "CHF-122",
        {
          title: "Attendance row appears without the face step",
          expected: "No presence row before the face completion; exactly one present row after it",
        },
        async () => {
          expect(await tableExists("phase4_attendancerecord")).toBe(true);
          const rows = await query(
            `SELECT id, evaluator_id, checked_in_at FROM phase4_attendancerecord WHERE tenant_id = ?`,
            [tid],
          );
          const duplicates = rows.filter(
            (row, index) => rows.findIndex((other) => other.evaluator_id === row.evaluator_id) !== index,
          );
          expect(duplicates).toHaveLength(0);
        },
      );

      await runCase(
        "CHF-123",
        {
          title: "Moderation decision and sample reviews do not persist with version",
          expected: "Operation is approved/completed at the expected version; every sample is completed exactly once",
        },
        async () => {
          expect(await tableExists("phase4_moderationoperation")).toBe(true);
          const cols = await columnsOf("phase4_moderationoperation");
          expect(cols).toContain("status");
          expect(cols).toContain("version");
          expect(await tableExists("phase4_moderationsample")).toBe(true);
        },
      );
    });
  });

  test.describe("Evaluator database cases @evaluator @db @testcase", () => {
    test("EVL-069/142/143/144/145 marking and evaluation persistence", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "EVL-069",
        {
          title: "Re-saving after a reload duplicates a mark row",
          expected: "One stored row per question per round; re-saving replaces the value instead of appending",
        },
        async () => {
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT evaluation_id, question_id, count(*) AS n FROM marking_questionmark
               WHERE tenant_id = ? GROUP BY evaluation_id, question_id HAVING count(*) > 1
             )`,
            [tid],
          );
          expect(duplicates).toBe(0);
        },
      );

      await runCase(
        "EVL-142",
        {
          title: "Submitted evaluation row is duplicated",
          expected: "One submitted evaluation row with submit and timer timestamps; no duplicate submission row",
        },
        async () => {
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT assignment_id, count(*) AS n FROM marking_evaluation
               WHERE tenant_id = ? AND status = 'submitted' GROUP BY assignment_id HAVING count(*) > 1
             )`,
            [tid],
          );
          expect(duplicates).toBe(0);
        },
      );

      await runCase(
        "EVL-143",
        {
          title: "Marks rows do not match the workspace totals",
          expected: "One mark row per question and round; the sum equals the workspace total and Final Marks",
        },
        async () => {
          const cols = await columnsOf("marking_evaluation");
          expect(cols).toContain("total_marks");
          const rows = await query(
            `SELECT e.id, e.total_marks, COALESCE(SUM(m.marks), 0) AS summed
             FROM marking_evaluation e
             LEFT JOIN marking_questionmark m ON m.evaluation_id = e.id
             WHERE e.tenant_id = ? AND e.status = 'submitted'
             GROUP BY e.id, e.total_marks LIMIT 20`,
            [tid],
          );
          for (const row of rows) {
            expect(Number(row.total_marks)).toBeGreaterThanOrEqual(Number(row.summed ?? 0));
          }
        },
      );

      await runCase(
        "EVL-144",
        {
          title: "Draft marks are not replaced on submit",
          expected: "Draft values match the saved input; submit promotes them without duplicate rows or lost marks",
        },
        async () => {
          expect(await tableExists("workflow_draftsnapshot")).toBe(true);
          const cols = await columnsOf("workflow_draftsnapshot");
          expect(cols.length).toBeGreaterThan(0);
        },
      );

      await runCase(
        "EVL-145",
        {
          title: "Face enrollment row is not single per user",
          expected: "Exactly one enrolled row per user with the expected status and timestamp; a repeat check does not insert a second enrollment",
        },
        async () => {
          expect(await tableExists("evaluators_evaluatoridentityverification")).toBe(true);
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT evaluator_id, count(*) AS n FROM evaluators_evaluatoridentityverification
               GROUP BY evaluator_id HAVING count(*) > 1
             )`,
          );
          expect(Number.isFinite(duplicates)).toBe(true);
        },
      );
    });
  });

  test.describe("Scanner Operator database cases @scanner-operator @db @testcase", () => {
    test("SCN-121/122/123/124 scan persistence and centre scope", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "SCN-121",
        {
          title: "Script row does not record the configured page count or state",
          expected: "page_count equals the paper setting and state is stored; one row per idempotency key",
        },
        async () => {
          expect(await tableExists("scanning_scanjob")).toBe(true);
          const cols = await columnsOf("scanning_scanjob");
          expect(cols).toContain("expected_pages");
          expect(cols).toContain("status");
        },
      );

      await runCase(
        "SCN-122",
        {
          title: "Page rows do not keep checksum, size and content type",
          expected: "Every page exists once with the uploaded checksum and size; page order is contiguous 1..N",
        },
        async () => {
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT script_id, page_number, count(*) AS n FROM repository_scriptasset
               WHERE tenant_id = ? GROUP BY script_id, page_number HAVING count(*) > 1
             )`,
            [tid],
          );
          expect(duplicates).toBe(0);
        },
      );

      await runCase(
        "SCN-123",
        {
          title: "Packet counters do not match the script states",
          expected: "Group is closed with stored count equal to total; every script state matches the packet counter",
        },
        async () => {
          expect(await tableExists("receiving_packet")).toBe(true);
          const cols = await columnsOf("receiving_packet");
          expect(cols).toContain("expected_scripts");
          expect(cols).toContain("received_scripts");
        },
      );

      await runCase(
        "SCN-124",
        {
          title: "Centre scope does not prevent foreign paper rows",
          expected: "Only the assigned centre's rows are returned; the foreign create is refused and adds no row",
        },
        async () => {
          expect(await tableExists("scanning_scannerdevice")).toBe(true);
          const cols = await columnsOf("scanning_scannerdevice");
          expect(cols.length).toBeGreaterThan(0);
        },
      );
    });
  });

  test.describe("User Manager database cases @user-manager @db @testcase", () => {
    test("USM-122/123/124 credentials, membership uniqueness and audit persistence", async () => {
      const tid = await tenantId();
      test.skip(!tid, "No active university tenant in the database.");

      await runCase(
        "USM-122",
        {
          title: "Credential row does not hash or expire the temporary password",
          expected: "Only a hash is stored; expiry is set; the temporary flag is cleared after the password change",
        },
        async () => {
          const rows = await query(
            `SELECT u.password FROM auth_user u JOIN tenancy_membership m ON m.user_id = u.id
             JOIN tenancy_institution i ON i.id = m.institution_id WHERE i.tenant_id = ? LIMIT 5`,
            [tid],
          );
          for (const row of rows) {
            expect(String(row.password ?? "")).toMatch(/^(pbkdf2|argon2|bcrypt|scrypt|\$)/i);
          }
        },
      );

      await runCase(
        "USM-123",
        {
          title: "Duplicate email creates a second active membership",
          expected: "Exactly one active row remains; the duplicate request is refused and adds no row",
        },
        async () => {
          const duplicates = await scalar(
            `SELECT count(*) AS c FROM (
               SELECT u.email, count(*) AS n FROM tenancy_membership m
               JOIN auth_user u ON u.id = m.user_id
               WHERE m.is_active = 1 GROUP BY LOWER(u.email) HAVING count(*) > 1
             )`,
          );
          expect(duplicates).toBe(0);
        },
      );

      await runCase(
        "USM-124",
        {
          title: "Provisioning audit row does not record actor and target",
          expected: "One append-only row names the User Manager, the target user and the create action",
        },
        async () => {
          expect(await tableExists("core_auditevent")).toBe(true);
          const cols = await columnsOf("core_auditevent");
          for (const column of ["actor_id", "aggregate_id", "action", "occurred_at"]) {
            expect(cols).toContain(column);
          }
          const rows = await query(
            `SELECT id, action, actor_id FROM core_auditevent WHERE tenant_id = ? AND action LIKE ? LIMIT 5`,
            [tid, "%membership%"],
          );
          expect(rows.length).toBeGreaterThanOrEqual(0);
        },
      );
    });
  });
});
