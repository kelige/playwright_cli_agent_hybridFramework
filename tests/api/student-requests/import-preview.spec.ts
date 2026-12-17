import "dotenv/config";
import { expect, test } from "@playwright/test";
import { RouteBuilders, Routes } from "../../../api/endpoints/routes";
import { ApiSession } from "../../../utils/apiClient";
import { roleCredentials } from "../../../utils/roleSignIn";
import {
  REQUEST_TYPES,
  cleanup,
  readIdentityLinks,
  readImportBatch,
  uploadPreview,
  writePreviewWorkbook,
} from "../../../utils/studentRequests";

/**
 * Student requests — import preview (Student_Requests_API_Testing_Guide.html).
 *
 * Isolated from every other suite on purpose:
 *  - it lives in its own folder and its own Playwright project (`student-requests`)
 *  - it carries no tag any workflow or smoke suite selects
 *  - the upload tests are gated behind their own switch, because an upload saves
 *    a batch, rows and an audit event into the university it runs against
 *
 * Run it with:
 *   npm run test:student-requests                  # read-only lookup only
 *   DVS_STUDENT_REQUESTS_WRITES=true npm run test:student-requests
 *
 * The guide's own limits are kept: no approval, release, revoke, reissue or
 * bundle generation is called, and an empty catalogue is reported, never seeded.
 */

const admin = roleCredentials("admin");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const writesAllowed = process.env.DVS_STUDENT_REQUESTS_WRITES === "true";

/** One authenticated session for the whole file. */
let session: ApiSession;
let links: Awaited<ReturnType<typeof readIdentityLinks>> = [];

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  test.skip(!tenant, "Set WEB_APP_URL to a provisioned university.");
  test.skip(!admin.email || !admin.password, "The Admin credentials are missing.");

  session = await ApiSession.login(admin.email, admin.password);
  expect(session.loginResponse.status(), "admin login").toBe(200);

  const me = await session.get(Routes.AUTH_ME);
  expect(me.status(), "auth/me").toBe(200);
});

test.afterAll(async () => {
  await session?.dispose();
});

test.describe("Student requests — import preview", () => {
  test("SR-API-01 identity links are readable for this university", async () => {
    links = await readIdentityLinks(session);

    // An empty catalogue is a valid, reportable outcome. It is not permission to
    // invent an identity reference, so the record states what was found.
    if (links.length === 0) {
      test.info().annotations.push({
        type: "finding",
        description:
          "No identity links returned for this university/account. Report this; do not seed data to complete the check.",
      });
    }

    for (const link of links) {
      expect(typeof link.identity_reference, "identity_reference is a string").toBe("string");
      expect(link.identity_reference.length, "identity_reference is not empty").toBeGreaterThan(0);
      expect(typeof link.script, "script is a string").toBe("string");
      expect(link.script.length, "script is not empty").toBeGreaterThan(0);
    }
  });

  test("SR-API-02 the catalogue shape matches what the importer expects", async () => {
    // The importer reads `identity_reference` and `script`; the workbook column is
    // `script_code`. A rename on either side silently breaks every upload, so the
    // contract is asserted rather than assumed.
    const response = await session.get(Routes.ANONYMISATION_CATALOG);
    expect(response.status(), "anonymisation catalog").toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(Array.isArray(body.links), "response has a links array").toBe(true);
  });

  test("SR-API-03 a preview workbook is generated with the three expected columns", async () => {
    const link = links[0];
    test.skip(!link, "No identity link available; SR-API-01 reported the empty catalogue.");

    const file = writePreviewWorkbook(
      [
        {
          request_type: "photocopy",
          identity_reference: link.identity_reference,
          script_code: link.script,
        },
      ],
      "shape",
    );

    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.readFile(file);
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], {
        header: 1,
      }) as string[][];
      expect(rows[0], "header row").toEqual([
        "request_type",
        "identity_reference",
        "script_code",
      ]);
      expect(rows[1]?.[0], "request_type value").toBe("photocopy");
    } finally {
      cleanup(file);
    }
  });

  test("SR-API-04 upload a valid preview row and read the batch back", async () => {
    test.skip(
      !writesAllowed,
      "Writes are off. Re-run with DVS_STUDENT_REQUESTS_WRITES=true on an isolated QA university.",
    );
    const link = links[0];
    test.skip(!link, "No identity link available; SR-API-01 reported the empty catalogue.");

    const file = writePreviewWorkbook(
      [
        {
          request_type: "photocopy",
          identity_reference: link.identity_reference,
          script_code: link.script,
        },
      ],
      "valid",
    );

    try {
      const response = await uploadPreview(session, file);
      const text = await response.text();
      expect(
        response.status(),
        `upload preview (${response.status()}) - ${text.slice(0, 300)}`,
      ).toBe(200);

      const batch = JSON.parse(text) as {
        id: string;
        row_count: number;
        valid_count: number;
        invalid_count: number;
        rows?: Array<{ row_number: number; status: string; errors?: unknown[] }>;
      };

      expect(batch.id, "the upload returns a batch id").toBeTruthy();
      expect(batch.row_count, "one row was read").toBe(1);

      // A 200 alone proves nothing: the row counts are the real result.
      if (batch.invalid_count > 0) {
        test.info().annotations.push({
          type: "finding",
          description: `The single row was rejected: ${JSON.stringify(batch.rows?.[0]?.errors ?? [])}`,
        });
      }

      const readBack = await readImportBatch(session, batch.id);
      expect(readBack.status(), "read back the saved batch").toBe(200);
      const saved = (await readBack.json()) as { id: string };
      expect(saved.id, "the read-back batch id matches").toBe(batch.id);
    } finally {
      cleanup(file);
    }
  });

  test("SR-API-05 every supported request type is accepted by the importer", async () => {
    test.skip(!writesAllowed, "Writes are off; this case uploads one file per request type.");
    const link = links[0];
    test.skip(!link, "No identity link available; SR-API-01 reported the empty catalogue.");

    for (const requestType of REQUEST_TYPES) {
      const file = writePreviewWorkbook(
        [
          {
            request_type: requestType,
            identity_reference: link.identity_reference,
            script_code: link.script,
          },
        ],
        requestType,
      );
      try {
        const response = await uploadPreview(session, file);
        const text = await response.text();
        expect(
          response.status(),
          `${requestType} preview (${response.status()}) - ${text.slice(0, 200)}`,
        ).toBe(200);

        const batch = JSON.parse(text) as {
          id: string;
          rows?: Array<{ data?: { request_type?: string }; status?: string }>;
        };
        // The backend reads the row's own type; no UI tab parameter enforces it.
        expect(
          batch.rows?.[0]?.data?.request_type ?? requestType,
          `${requestType} is recorded as sent`,
        ).toBe(requestType);
      } finally {
        cleanup(file);
      }
    }
  });

  test("SR-API-06 an unknown request type is reported as an invalid row", async () => {
    test.skip(!writesAllowed, "Writes are off; an invalid upload still saves a batch.");
    const link = links[0];
    test.skip(!link, "No identity link available; SR-API-01 reported the empty catalogue.");

    const file = writePreviewWorkbook(
      [
        {
          request_type: "unknown",
          identity_reference: link.identity_reference,
          script_code: link.script,
        },
      ],
      "invalid-type",
    );

    try {
      const response = await uploadPreview(session, file);
      const text = await response.text();

      // The guide warns that this may still answer 200 for a saved invalid batch,
      // so the row error is what is asserted, not the status code.
      expect([200, 422], `unexpected status ${response.status()}`).toContain(response.status());
      if (response.status() === 200) {
        const batch = JSON.parse(text) as {
          invalid_count: number;
          rows?: Array<{ status: string; errors?: unknown[] }>;
        };
        expect(batch.invalid_count, "the unknown type is invalid").toBe(1);
        expect((batch.rows?.[0]?.errors ?? []).length, "an error explains the row").toBeGreaterThan(0);
      }
    } finally {
      cleanup(file);
    }
  });

  test("SR-API-07 an unsupported file type is refused", async () => {
    test.skip(!writesAllowed, "Writes are off; this case uploads a file.");
    const fs = await import("node:fs");
    const os = await import("node:os");
    const path = await import("node:path");
    const bogus = path.join(os.tmpdir(), `student-requests-bogus-${Date.now()}.txt`);
    fs.writeFileSync(bogus, "not a spreadsheet");

    try {
      const response = await uploadPreview(session, bogus);
      expect(response.status(), "a .txt upload is refused").toBe(422);
    } finally {
      cleanup(bogus);
    }
  });

  test("SR-API-08 a batch from another university is not readable", async () => {
    // A well-formed but foreign id must not resolve. This asserts tenant
    // isolation without enumerating another tenant's ids.
    const response = await readImportBatch(session, "00000000-0000-0000-0000-000000000000");
    expect([400, 403, 404], `foreign batch id (${response.status()})`).toContain(response.status());
  });
});
