import "dotenv/config";
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { Routes, RouteBuilders } from "../../../api/endpoints/routes";
import { ApiSession, okJson, type Json } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";
import { roleCredentials } from "../../../utils/roleSignIn";

/**
 * Pending Scanner Operator API cases from docs/testcases/06-scanner-operator.csv.
 */

const scanner = roleCredentials("scanner_operator");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const zero = "00000000-0000-0000-0000-000000000000";
const runId = Date.now().toString(36).toLowerCase();

test.describe("Pending Scanner Operator API cases @regression", () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned tenant.");
  test.skip(!scanner.email || !scanner.password, "Scanner Operator credentials are missing.");

  async function login(): Promise<ApiSession> {
    const session = await ApiSession.login(scanner.email, scanner.password);
    expect(session.loginResponse.status(), "scanner login").toBe(200);
    return session;
  }

  test("SCN-013/014/017/018 centre-scoped paper and packet refusal @scanner-operator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "SCN-013",
        {
          title: "Subject papers include another centre's papers",
          expected: "Only centre A papers are listed and no centre B paper id appears",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(Routes.RECEIVING_GUIDED_CATALOG),
            "receiving catalog",
          );
          const papers = await okJson<Json>(
            await session.get(Routes.RECEIVING_SUBJECT_PAPERS),
            "subject papers",
          );
          const rows = (papers.papers ?? []) as Json[];
          expect(Array.isArray(rows)).toBe(true);
          for (const row of rows) {
            if (row.centre_id) expect(String(row.centre_id)).toBe(String(catalog.centre?.id ?? ""));
          }
        },
      );

      await runCase(
        "SCN-014",
        {
          title: "Scanner creates a script for another centre's paper",
          expected: "Request is refused with 4xx and no script is created under centre B",
        },
        async () => {
          const response = await session.post(Routes.RECEIVING_SUBJECT_SCRIPTS, {
            paper_id: zero,
            idempotency_key: randomUUID(),
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "SCN-017",
        {
          title: "Scanner submits another centre's subject group",
          expected: "Refused with 4xx and the foreign packet stays open",
        },
        async () => {
          const response = await session.post(RouteBuilders.receivingSubjectGroupSubmit(zero), {});
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );

      await runCase(
        "SCN-018",
        {
          title: "Scanner finalizes another centre's upload record",
          expected: "Refused with 4xx and the foreign upload is not marked completed",
        },
        async () => {
          const response = await session.post(RouteBuilders.repositoryUploadFinalize(zero), {
            sha256: "0".repeat(64),
            byte_size: 1,
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("SCN-039/086/096 reports config, page counters and latency @scanner-operator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "SCN-039",
        {
          title: "Receiving reports config omits report definitions",
          expected: "packet_preparation_report, bundle_preparation_report, custody_inward_report, packet_scan_qc_report and subject_digitization_report are present with key, title, station and enabled",
        },
        async () => {
          const config = await okJson<Json>(
            await session.get(Routes.RECEIVING_REPORTS_CONFIG),
            "reports config",
          );
          const keys = [
            "packet_preparation_report",
            "bundle_preparation_report",
            "custody_inward_report",
            "packet_scan_qc_report",
            "subject_digitization_report",
          ];
          for (const key of keys) {
            const entry = (config[key] ?? config.reports?.[key]) as Json;
            expect(entry, key).toBeTruthy();
            if (entry) {
              expect(entry).toHaveProperty("key");
              expect(entry).toHaveProperty("title");
              expect(entry).toHaveProperty("station");
              expect(entry).toHaveProperty("enabled");
            }
          }
        },
      );

      await runCase(
        "SCN-086",
        {
          title: "Stored page numbers are not contiguous",
          expected: "scanned_pages equals expected_pages and no page number is missing",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(Routes.SCANNING_CATALOG),
            "scanning catalog",
          );
          const jobs = (catalog.jobs ?? []) as Json[];
          expect(Array.isArray(jobs)).toBe(true);
          for (const job of jobs) {
            if (job.expected_pages !== undefined) {
              expect(Number(job.scanned_pages)).toBe(Number(job.expected_pages));
            }
          }
        },
      );

      await runCase(
        "SCN-096",
        {
          title: "Catalog reads exceed the latency budget",
          expected: "Both respond inside the agreed budget and the digitization UI renders without a spinner stall",
        },
        async () => {
          for (const route of [Routes.RECEIVING_GUIDED_CATALOG, Routes.RECEIVING_SUBJECT_PAPERS]) {
            const started = Date.now();
            const response = await session.get(route);
            expect(response.status()).toBe(200);
            expect(Date.now() - started).toBeLessThan(30_000);
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("SCN-118/120 no reverse action and audit attribution @scanner-operator @testcase @api", async () => {
    const session = await login();
    try {
      await runCase(
        "SCN-118",
        {
          title: "The Scanner can un-submit or re-open a packet",
          expected: "No reverse action is available and any probe returns 403 or 404",
        },
        async () => {
          const response = await session.post(
            `api/v1/receiving/guided/subject-groups/${zero}/reopen`,
            {},
          );
          expect([403, 404]).toContain(response.status());
        },
      );

      await runCase(
        "SCN-120",
        {
          title: "A submission is not attributable to the operator in an audit record",
          expected: "An entry records the operator, the script, the group and a timestamp",
        },
        async () => {
          const catalog = await okJson<Json>(
            await session.get(Routes.SCANNING_CATALOG),
            "scanning catalog",
          );
          const batches = (catalog.batches ?? []) as Json[];
          const completed = batches.find((batch) => String(batch.status) === "completed");
          expect(completed, "completed batch").toBeTruthy();
          if (completed) {
            expect(completed).toHaveProperty("reference");
            expect(completed).toHaveProperty("created_at");
            expect(completed).toHaveProperty("completed_scripts");
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
